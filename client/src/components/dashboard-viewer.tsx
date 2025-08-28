import { TrendingUp } from "lucide-react";
import type { DashboardConfig } from "@/lib/dashboard-config";

interface DashboardViewerProps {
  dashboard: DashboardConfig | null;
  isLoading: boolean;
}

export function DashboardViewer({ dashboard, isLoading }: DashboardViewerProps) {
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
      <div className="bg-card border-b border-border p-4">
        <div className="flex items-center space-x-3">
          <span className="text-2xl">{dashboard.icon}</span>
          <div>
            <h2 className="text-xl font-semibold text-foreground" data-testid="text-dashboard-title">
              {dashboard.name}
            </h2>
            <p className="text-sm text-muted-foreground" data-testid="text-dashboard-subtitle">
              Tableau Dashboard • {dashboard.description || "Interactive analytics dashboard"}
            </p>
          </div>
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
              src={dashboard.url}
              className="w-full h-full border-0"
              title={dashboard.name}
              allow="fullscreen"
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
              data-testid="iframe-dashboard"
            />
          )}
        </div>
      </div>
    </div>
  );
}
