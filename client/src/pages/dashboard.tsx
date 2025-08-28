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
      // Update token immediately
      setAuthToken(data.token);
      setLoginError(null);
      localStorage.setItem('tableau-auth-token', data.token);
      localStorage.setItem('tableau-user-id', data.userId);
      console.log('Login successful, token saved');
      
      // Clear all queries to force fresh requests with new token
      queryClient.clear();
      
      // Force immediate refetch with new token
      setTimeout(async () => {
        await refetchAuthStatus();
        setSelectedDashboard(dashboards[0]);
      }, 50);
    },
    onError: (error: any) => {
      console.error("Login failed:", error);
      setLoginError(error.message || "Authentication failed. Please check your credentials.");
    }
  });

  const handleLogin = (credentials: { username: string; password: string }) => {
    console.log('Manual login attempted with username:', credentials.username);
    setLoginError(null);
    loginMutation.mutate(credentials);
  };

  const handleLogout = async () => {
    try {
      const authToken = localStorage.getItem('tableau-auth-token');
      if (authToken) {
        // Call logout API endpoint
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'X-Tableau-Auth': authToken,
            'Content-Type': 'application/json'
          }
        });
      }
    } catch (error) {
      console.warn('Logout API call failed, proceeding with local cleanup:', error);
    } finally {
      // Clear local state and storage regardless of API call result
      setAuthToken(null);
      setSelectedDashboard(null);
      setLoginError(null);
      localStorage.removeItem('tableau-auth-token');
      localStorage.removeItem('tableau-user-id');
      queryClient.clear();
      console.log('User logged out successfully');
    }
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

  // Clear any existing tokens on mount to force fresh login
  useEffect(() => {
    // Clear existing auth tokens to prevent auto-authentication
    localStorage.removeItem('tableau-auth-token');
    localStorage.removeItem('tableau-user-id');
    setAuthToken(null);
  }, []);

  // Invalidate queries when auth token changes
  useEffect(() => {
    if (authToken) {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/status"] });
    }
  }, [authToken, queryClient]);

  // Update query client when auth token changes
  useEffect(() => {
    if (authToken) {
      // Clear existing auth status cache when token changes
      queryClient.removeQueries({ queryKey: ["/api/auth/status"] });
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
        onLogout={handleLogout}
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
