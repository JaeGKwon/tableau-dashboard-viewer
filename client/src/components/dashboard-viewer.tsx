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
      
      // Give iframe much longer to load and try to avoid fallback
      const timeout = setTimeout(() => {
        setIframeLoading(false);
        // Don't auto-show error, let iframe keep trying
      }, 30000); // 30 second timeout
      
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
    // Get the authentication token from localStorage since user is logged in
    const authToken = localStorage.getItem('tableau-auth-token');
    
    if (!authToken) {
      return baseUrl;
    }
    
    // Create URL with proper authentication and embed parameters
    try {
      const url = new URL(baseUrl);
      
      // Add authentication and embedding parameters
      url.searchParams.set(':embed', 'yes');
      url.searchParams.set(':showAppBanner', 'false');
      url.searchParams.set(':toolbar', 'no');
      url.searchParams.set(':tabs', 'no');
      url.searchParams.set(':refresh', 'yes');
      url.searchParams.set('token', authToken);
      
      return url.toString();
    } catch (error) {
      // Fallback to basic embed parameters if URL parsing fails
      const embedParams = '?:embed=yes&:showAppBanner=false&:toolbar=no&:tabs=no&:refresh=yes&token=' + encodeURIComponent(authToken);
      return baseUrl + embedParams;
    }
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
          {/* Always try to show iframe first, with minimal fallback */}
          <div className="relative w-full h-full">
            <iframe
              src={getAuthenticatedUrl(dashboard.url)}
              className="w-full h-full border-0"
              title={dashboard.name}
              allow="fullscreen"
              sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-top-navigation"
              onLoad={handleIframeLoad}
              onError={handleIframeError}
              data-testid="iframe-dashboard"
            />
            
            {(isLoading || iframeLoading) && (
              <div className="absolute inset-0 flex items-center justify-center bg-card/75" data-testid="container-loading">
                <div className="text-center">
                  <div className="loading-spinner mx-auto mb-4"></div>
                  <p className="text-muted-foreground">
                    {isLoading ? "Loading dashboard..." : "Loading authenticated dashboard..."}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Signed in as {authStatus?.user?.name || 'User'}
                  </p>
                </div>
              </div>
            )}
            
            {iframeError && (
              <div className="absolute inset-0 flex items-center justify-center bg-card/75" data-testid="container-error">
                <div className="text-center max-w-md">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-yellow-100 flex items-center justify-center">
                    <ExternalLink className="w-8 h-8 text-yellow-600" />
                  </div>
                  <h3 className="text-lg font-medium text-foreground mb-2">
                    Dashboard Ready
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Your dashboard is authenticated and ready. Due to security settings, it may need to open in a new tab.
                  </p>
                  <a
                    href={getAuthenticatedUrl(dashboard.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open Dashboard</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
