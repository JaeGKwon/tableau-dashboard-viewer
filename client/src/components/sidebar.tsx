import { Lock } from "lucide-react";
import type { DashboardConfig } from "@/lib/dashboard-config";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  isLoggedIn: boolean;
  dashboards: DashboardConfig[];
  selectedDashboard: DashboardConfig | null;
  onDashboardSelect: (dashboard: DashboardConfig) => void;
  isMobileMenuOpen: boolean;
  onMobileMenuClose: () => void;
}

export function Sidebar({
  isLoggedIn,
  dashboards,
  selectedDashboard,
  onDashboardSelect,
  isMobileMenuOpen,
  onMobileMenuClose
}: SidebarProps) {
  return (
    <>
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="mobile-overlay md:hidden"
          onClick={onMobileMenuClose}
          data-testid="overlay-mobile-menu"
        />
      )}

      <aside className={`sidebar-dark text-white w-72 flex-shrink-0 ${
        isMobileMenuOpen ? 'fixed inset-y-0 left-0 z-50' : 'mobile-hidden'
      } md:relative md:flex md:flex-col`}>
        <div className="p-6 border-b border-white/10">
          <h2 className="text-lg font-semibold" data-testid="text-sidebar-title">
            Tableau Dashboards
          </h2>
          <p className="text-sm text-white/70 mt-1" data-testid="text-sidebar-subtitle">
            Select a dashboard to view
          </p>
        </div>
        
        {isLoggedIn ? (
          <nav className="flex-1 p-4 space-y-2" data-testid="nav-dashboards">
            {dashboards.map(dashboard => (
              <Button
                key={dashboard.id}
                variant="ghost"
                className={`w-full justify-start text-left p-4 h-auto transition-all duration-200 hover:bg-white/10 ${
                  selectedDashboard?.id === dashboard.id 
                    ? 'bg-accent text-accent-foreground font-medium' 
                    : 'text-white hover:text-white'
                }`}
                onClick={() => {
                  onDashboardSelect(dashboard);
                  onMobileMenuClose();
                }}
                data-testid={`button-dashboard-${dashboard.id}`}
              >
                <div className="flex items-center space-x-3 w-full">
                  <span className="text-xl">{dashboard.icon}</span>
                  <span className="flex-1">{dashboard.name}</span>
                  {selectedDashboard?.id === dashboard.id && (
                    <span className="text-sm">▶</span>
                  )}
                </div>
              </Button>
            ))}
          </nav>
        ) : (
          <div className="flex-1 p-6 flex items-center justify-center" data-testid="container-login-required">
            <div className="text-center text-white/70">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/10 flex items-center justify-center">
                <Lock className="w-8 h-8" />
              </div>
              <p className="text-sm">Please log in to access dashboards</p>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
