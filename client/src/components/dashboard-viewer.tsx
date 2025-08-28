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
      
      // Set a reasonable timeout to detect iframe connection issues
      const timeout = setTimeout(() => {
        setIframeLoading(false);
        setIframeError(true);
      }, 5000); // 5 second timeout - if it doesn't load, show fallback
      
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

  // Create authenticated URL for iframe with embed parameters
  const getAuthenticatedUrl = (baseUrl: string) => {
    // Use the URL as-is since it's already formatted for embedding
    return baseUrl;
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
          {/* Always try to show iframe first, with loading overlay */}
          <div className="relative w-full h-full">
            <iframe
              src={getAuthenticatedUrl(dashboard.url)}
              className="w-full h-full border-0"
              title={dashboard.name}
              allow="fullscreen"
              onLoad={handleIframeLoad}
              onError={handleIframeError}
              data-testid="iframe-dashboard"
            />
            
            {(isLoading || iframeLoading) && (
              <div className="absolute inset-0 flex items-center justify-center bg-card/90" data-testid="container-loading">
                <div className="text-center">
                  <div className="loading-spinner mx-auto mb-4"></div>
                  <p className="text-muted-foreground">
                    {isLoading ? "Loading dashboard..." : "Connecting to Tableau..."}
                  </p>
                </div>
              </div>
            )}
            
            {iframeError && (
              <div className="absolute inset-0 flex items-center justify-center bg-card/95" data-testid="container-iframe-fallback">
                <div className="text-center max-w-lg p-8">
                  <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <ExternalLink className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-4">Open {dashboard.name}</h3>
                  <p className="text-muted-foreground mb-6">
                    You're authenticated as <span className="font-medium">{authStatus?.user?.name || 'User'}</span>. 
                    Due to Tableau's security settings, this dashboard needs to open in a new tab where 
                    your session will work seamlessly.
                  </p>
                  <button
                    onClick={() => window.open(dashboard.url, '_blank')}
                    className="inline-flex items-center px-8 py-4 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors gap-3 text-lg"
                    data-testid="button-open-external"
                  >
                    <ExternalLink className="w-5 h-5" />
                    View Dashboard
                  </button>
                  <p className="text-xs text-muted-foreground mt-6">
                    Your authentication token will automatically work in the new tab.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
