import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
import { DashboardViewer } from "@/components/dashboard-viewer";
import { LoginPrompt } from "@/components/login-prompt";
import { defaultDashboards, tableauConfig } from "@/lib/dashboard-config";
import type { DashboardConfig } from "@/lib/dashboard-config";

export default function DashboardPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedDashboard, setSelectedDashboard] = useState<DashboardConfig | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Query for dashboards from the backend
  const { data: serverDashboards } = useQuery<DashboardConfig[]>({
    queryKey: ["/api/dashboards"],
    enabled: isLoggedIn,
  });

  // Use server dashboards if available, otherwise fall back to defaults
  const dashboards = (serverDashboards && Array.isArray(serverDashboards) && serverDashboards.length > 0) ? serverDashboards : defaultDashboards;

  const handleLogin = async () => {
    setIsLoading(true);
    
    try {
      // In a real implementation, this would handle Tableau authentication
      // For now, we'll simulate the login process
      const tableauLoginUrl = tableauConfig.loginUrl;
      
      // Redirect to Tableau server for authentication
      // window.location.href = tableauLoginUrl;
      
      // For demo purposes, simulate successful login
      setTimeout(() => {
        setIsLoggedIn(true);
        setSelectedDashboard(dashboards[0]);
        setIsLoading(false);
      }, 2000);
    } catch (error) {
      console.error("Login failed:", error);
      setIsLoading(false);
    }
  };

  const selectDashboard = (dashboard: DashboardConfig) => {
    setSelectedDashboard(dashboard);
    setIsMobileMenuOpen(false);
    setIsLoading(true);
    
    // Simulate dashboard loading
    setTimeout(() => setIsLoading(false), 1000);
  };

  const handleMobileMenuToggle = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleMobileMenuClose = () => {
    setIsMobileMenuOpen(false);
  };

  // Check for authentication state on mount
  useEffect(() => {
    // In a real implementation, check for existing Tableau session
    const checkAuthState = () => {
      const tableauSession = sessionStorage.getItem('tableau-session');
      if (tableauSession) {
        setIsLoggedIn(true);
        setSelectedDashboard(dashboards[0]);
      }
    };

    checkAuthState();
  }, []);

  return (
    <div className="h-screen flex flex-col">
      <Header
        isLoggedIn={isLoggedIn}
        userName={isLoggedIn ? "John Smith" : undefined}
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
            <LoginPrompt onLogin={handleLogin} isLoading={isLoading} />
          ) : (
            <DashboardViewer 
              dashboard={selectedDashboard} 
              isLoading={isLoading}
            />
          )}
        </main>
      </div>
    </div>
  );
}
