import { TrendingUp, ExternalLink } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import type { DashboardConfig } from "@/lib/dashboard-config";

interface DashboardViewerProps {
  dashboard: DashboardConfig | null;
  isLoading: boolean;
}

export function DashboardViewer({ dashboard, isLoading }: DashboardViewerProps) {
  const [iframeError, setIframeError] = useState(false);
  const [iframeLoading, setIframeLoading] = useState(true);
  
  // Get authentication status to include token if available
  const { data: authStatus } = useQuery<{isAuthenticated: boolean; user: any}>({
    queryKey: ["/api/auth/status"],
  });

  // Reset iframe state when dashboard changes
  useEffect(() => {
    if (dashboard) {
      setIframeError(false);
      setIframeLoading(true);
      
      // Set a timeout to detect if iframe fails to load
      const timeout = setTimeout(() => {
        setIframeLoading(false);
        setIframeError(true);
      }, 8000); // 8 second timeout
      
      return () => clearTimeout(timeout);
    }
  }, [dashboard]);

  const handleIframeLoad = () => {
    setIframeLoading(false);
    setIframeError(false);
  };

  const handleIframeError = () => {
    setIframeLoading(false);
    setIframeError(true);
  };

  // Create authenticated URL for iframe
  const getAuthenticatedUrl = (baseUrl: string) => {
    return baseUrl; // Use direct URL without token parameters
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
          {isLoading || iframeLoading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-card" data-testid="container-loading">
              <div className="text-center">
                <div className="loading-spinner mx-auto mb-4"></div>
                <p className="text-muted-foreground">
                  {isLoading ? "Loading dashboard..." : "Connecting to Tableau..."}
                </p>
              </div>
            </div>
          ) : iframeError ? (
            <div className="flex flex-col items-center justify-center h-full p-8" data-testid="container-iframe-fallback">
              <div className="text-center max-w-md">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <ExternalLink className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Open {dashboard.name}</h3>
                <p className="text-muted-foreground mb-6">
                  {authStatus?.isAuthenticated 
                    ? `You're logged in as ${authStatus.user?.name}. Click below to view your dashboard in a new tab where your session is already authenticated.`
                    : "To view this dashboard, you'll need to authenticate with Tableau Server."
                  }
                </p>
                <button
                  onClick={() => window.open(dashboard.url, '_blank')}
                  className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors gap-2"
                  data-testid="button-open-external"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open Dashboard
                </button>
                <p className="text-xs text-muted-foreground mt-4">
                  Due to security restrictions, some dashboards can't be embedded directly.
                </p>
              </div>
            </div>
          ) : (
            <iframe
              src={getAuthenticatedUrl(dashboard.url)}
              className="w-full h-full border-0"
              title={dashboard.name}
              allow="fullscreen"
              onLoad={handleIframeLoad}
              onError={handleIframeError}
              data-testid="iframe-dashboard"
            />
          )}
        </div>
      </div>
    </div>
  );
}
