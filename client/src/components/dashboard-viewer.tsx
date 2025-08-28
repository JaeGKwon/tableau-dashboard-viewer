import { TrendingUp } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { DashboardConfig } from "@/lib/dashboard-config";

interface DashboardViewerProps {
  dashboard: DashboardConfig | null;
  isLoading: boolean;
}

export function DashboardViewer({ dashboard, isLoading }: DashboardViewerProps) {
  // Get authentication status to include token if available
  const { data: authStatus } = useQuery<{isAuthenticated: boolean; user: any}>({
    queryKey: ["/api/auth/status"],
  });

  // Create authenticated URL for iframe
  const getAuthenticatedUrl = (baseUrl: string) => {
    if (!authStatus?.user?.token) {
      return baseUrl;
    }
    
    // For Tableau Server/Cloud, try adding the token as a parameter
    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}:auth_token=${authStatus.user.token}&:refresh=yes`;
  };

  if (!dashboard) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center" data-testid="container-no-dashboard">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted-foreground/10 flex items-center justify-center">
            <TrendingUp className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium text-foreground mb-2" data-testid="text-select-dashboard-title">
            Select a Dashboard
          </h3>
          <p className="text-muted-foreground" data-testid="text-select-dashboard-description">
            Choose a dashboard from the sidebar to begin
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Dashboard Header */}
      <div className="bg-card border-b border-border px-4 py-4">
        <div>
          <h2 className="text-xl font-semibold text-foreground" data-testid="text-dashboard-title">
            {dashboard.name}
          </h2>
          <p className="text-sm text-muted-foreground" data-testid="text-dashboard-subtitle">
            Tableau Dashboard • {dashboard.description || "Interactive analytics dashboard"}
          </p>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="flex-1 p-4">
        <div className="iframe-container bg-card rounded-lg shadow-sm border border-border overflow-hidden">
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-card" data-testid="container-loading">
              <div className="text-center">
                <div className="loading-spinner mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading dashboard...</p>
              </div>
            </div>
          ) : (
            <iframe
              src={authStatus?.user?.token ? getAuthenticatedUrl(dashboard.url) : dashboard.url}
              className="w-full h-full border-0"
              title={dashboard.name}
              allow="fullscreen"
              data-testid="iframe-dashboard"
            />
          )}
        </div>
      </div>
    </div>
  );
}
