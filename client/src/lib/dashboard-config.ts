export interface DashboardConfig {
  id: string;
  name: string;
  url: string;
  icon: string;
  description?: string;
}

export const defaultDashboards: DashboardConfig[] = [
  {
    id: "executive-dashboard",
    name: "Executive Dashboard",
    url: "https://prod-useast-b.online.tableau.com/views/TF_Executive/ExecutiveDashboard?:embed=yes&:showAppBanner=false&:display_count=no&:showVizHome=no&:toolbar=no",
    icon: "",
    description: "Executive level insights and key performance indicators"
  },
  {
    id: "production-metrics",
    name: "Production Metrics",
    url: import.meta.env.VITE_TABLEAU_PRODUCTION_URL || "https://public.tableau.com/views/ProductionMetrics/Dashboard",
    icon: "",
    description: "Monitor production efficiency and output"
  },
  {
    id: "financial-overview",
    name: "Financial Overview",
    url: import.meta.env.VITE_TABLEAU_FINANCIAL_URL || "https://public.tableau.com/views/FinancialOverview/Dashboard",
    icon: "",
    description: "View financial performance and trends"
  },
  {
    id: "quality-control",
    name: "Quality Control",
    url: import.meta.env.VITE_TABLEAU_QUALITY_URL || "https://public.tableau.com/views/QualityControl/Dashboard",
    icon: "",
    description: "Quality metrics and compliance tracking"
  },
  {
    id: "supply-chain",
    name: "Supply Chain",
    url: import.meta.env.VITE_TABLEAU_SUPPLY_URL || "https://public.tableau.com/views/SupplyChain/Dashboard",
    icon: "",
    description: "Supply chain and logistics overview"
  }
];

export const tableauConfig = {
  serverUrl: import.meta.env.VITE_TABLEAU_SERVER_URL || "https://tableau.tysonfoods.com",
  loginUrl: import.meta.env.VITE_TABLEAU_LOGIN_URL || "https://tableau.tysonfoods.com/auth",
};
