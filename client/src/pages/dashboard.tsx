import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
import { DashboardViewer } from "@/components/dashboard-viewer";
import { LoginPrompt } from "@/components/login-prompt";
import { defaultDashboards, tableauConfig } from "@/lib/dashboard-config";
import { apiRequest } from "@/lib/queryClient";
import type { DashboardConfig } from "@/lib/dashboard-config";

export default function DashboardPage() {
  const [selectedDashboard, setSelectedDashboard] = useState<DashboardConfig | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Check authentication status
  const { data: authStatus, isLoading: isCheckingAuth, refetch: refetchAuthStatus } = useQuery<{isAuthenticated: boolean; user: any}>({
    queryKey: ["/api/auth/status"],
    refetchInterval: 5 * 60 * 1000, // Check every 5 minutes
  });

  // Query for dashboards from the backend
  const { data: serverDashboards } = useQuery<DashboardConfig[]>({
    queryKey: ["/api/dashboards"],
    enabled: !!authStatus?.isAuthenticated,
  });

  // Use server dashboards if available, otherwise fall back to defaults
  const dashboards = (serverDashboards && Array.isArray(serverDashboards) && serverDashboards.length > 0) ? serverDashboards : defaultDashboards;

  // Login mutation
  const loginMutation = useMutation<{token: string; userId: string; success: boolean}, Error, { username: string; password: string }>(
    {
    mutationFn: async (credentials: { username: string; password: string }) => {
      const response = await fetch("/api/auth/tableau", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials)
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Authentication failed');
      }
      
      return await response.json();
    },
    onSuccess: async (data) => {
      setAuthToken(data.token);
      setLoginError(null);
      localStorage.setItem('tableau-auth-token', data.token);
      localStorage.setItem('tableau-user-id', data.userId);
      
      // Immediately refetch auth status
      await refetchAuthStatus();
      
      // Set first dashboard as selected
      setTimeout(() => setSelectedDashboard(dashboards[0]), 100);
    },
    onError: (error: any) => {
      console.error("Login failed:", error);
      setLoginError(error.message || "Authentication failed. Please check your credentials.");
    }
  });

  const handleLogin = (credentials: { username: string; password: string }) => {
    setLoginError(null);
    loginMutation.mutate(credentials);
  };

  const selectDashboard = (dashboard: DashboardConfig) => {
    setSelectedDashboard(dashboard);
    setIsMobileMenuOpen(false);
  };

  const handleMobileMenuToggle = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleMobileMenuClose = () => {
    setIsMobileMenuOpen(false);
  };

  // Check for existing auth token on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('tableau-auth-token');
    if (savedToken) {
      setAuthToken(savedToken);
      // Immediately check auth status if we have a saved token
      refetchAuthStatus();
    }
  }, [refetchAuthStatus]);

  // Invalidate queries when auth token changes
  useEffect(() => {
    if (authToken) {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/status"] });
    }
  }, [authToken, queryClient]);

  // Set auth token in headers for API requests
  useEffect(() => {
    if (authToken) {
      // Update default headers for subsequent requests
      queryClient.setQueryDefaults(["/api/auth/status"], {
        queryFn: async () => {
          const response = await fetch("/api/auth/status", {
            headers: {
              'X-Tableau-Auth': authToken
            }
          });
          if (!response.ok) {
            throw new Error('Failed to check auth status');
          }
          return response.json();
        }
      });
    }
  }, [authToken, queryClient]);

  const isLoggedIn = authStatus?.isAuthenticated === true;
  const isLoading = loginMutation.isPending || isCheckingAuth;

  return (
    <div className="h-screen flex flex-col">
      <Header
        isLoggedIn={isLoggedIn}
        userName={isLoggedIn && authStatus?.user?.name ? authStatus.user.name : "User"}
        userInitials="JS"
        onMenuToggle={handleMobileMenuToggle}
        isMobileMenuOpen={isMobileMenuOpen}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          isLoggedIn={isLoggedIn}
          dashboards={dashboards}
          selectedDashboard={selectedDashboard}
          onDashboardSelect={selectDashboard}
          isMobileMenuOpen={isMobileMenuOpen}
          onMobileMenuClose={handleMobileMenuClose}
        />

        <main className="flex-1 flex flex-col bg-muted">
          {!isLoggedIn ? (
            <LoginPrompt 
              onLogin={handleLogin} 
              isLoading={isLoading}
              error={loginError || undefined}
            />
          ) : (
            <DashboardViewer 
              dashboard={selectedDashboard} 
              isLoading={false}
            />
          )}
        </main>
      </div>
    </div>
  );
}
