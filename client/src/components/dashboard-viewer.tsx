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
    
    // For Tableau Cloud, we need to use a different approach
    // Create a proxy URL through our backend that handles authentication
    return `/api/dashboard-proxy?url=${encodeURIComponent(baseUrl)}&token=${authStatus.user.token}`;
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
            <div className="flex flex-col items-center justify-center h-full p-8">
              <div className="text-center max-w-md">
                <h3 className="text-xl font-semibold mb-4">Ready to view your dashboard</h3>
                <p className="text-muted-foreground mb-6">
                  Since you're authenticated as {authStatus?.user?.name || 'User'}, 
                  click below to open your {dashboard.name} in a new tab.
                </p>
                <button
                  onClick={() => window.open(dashboard.url, '_blank')}
                  className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors"
                  data-testid="button-open-dashboard"
                >
                  Open {dashboard.name}
                </button>
                <p className="text-sm text-muted-foreground mt-4">
                  The dashboard will open in Tableau with your authenticated session.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
