import { Link, useLocation } from "wouter";

export function Sidebar() {
  const [location] = useLocation();

  const isActive = (path: string) => {
    return location === path || (path === "/" && location === "/");
  };

  return (
    <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:pt-20 bg-white border-r border-gray-200">
      <div className="flex-1 flex flex-col min-h-0 pt-6">
        <nav className="flex-1 px-6 space-y-2">
          <div className="space-y-1">
            <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Overview
            </h3>
            <Link href="/">
              <a 
                className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  isActive("/") 
                    ? "bg-primary text-white" 
                    : "text-gray-700 hover:bg-gray-50"
                }`}
                data-testid="nav-dashboard-sidebar"
              >
                <i className="fas fa-tachometer-alt mr-3"></i>
                Dashboard
              </a>
            </Link>
            <Link href="/bots">
              <a 
                className="text-gray-700 hover:bg-gray-50 group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors"
                data-testid="nav-bots"
              >
                <i className="fas fa-robot mr-3"></i>
                My Bots
              </a>
            </Link>
            <Link href="/deployments">
              <a 
                className="text-gray-700 hover:bg-gray-50 group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors"
                data-testid="nav-deployments-sidebar"
              >
                <i className="fas fa-rocket mr-3"></i>
                Deployments
              </a>
            </Link>
          </div>
          
          <div className="space-y-1 pt-4">
            <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Manage
            </h3>
            <Link href="/create">
              <a 
                className="text-gray-700 hover:bg-gray-50 group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors"
                data-testid="nav-create-bot"
              >
                <i className="fas fa-plus mr-3"></i>
                Create Bot
              </a>
            </Link>
            <Link href="/import">
              <a 
                className="text-gray-700 hover:bg-gray-50 group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors"
                data-testid="nav-import-script"
              >
                <i className="fas fa-upload mr-3"></i>
                Import Script
              </a>
            </Link>
            <Link href="/templates">
              <a 
                className="text-gray-700 hover:bg-gray-50 group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors"
                data-testid="nav-templates"
              >
                <i className="fas fa-code mr-3"></i>
                Templates
              </a>
            </Link>
          </div>
          
          <div className="space-y-1 pt-4">
            <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Monitor
            </h3>
            <Link href="/analytics">
              <a 
                className="text-gray-700 hover:bg-gray-50 group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors"
                data-testid="nav-analytics-sidebar"
              >
                <i className="fas fa-chart-line mr-3"></i>
                Analytics
              </a>
            </Link>
            <Link href="/logs">
              <a 
                className="text-gray-700 hover:bg-gray-50 group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors"
                data-testid="nav-logs"
              >
                <i className="fas fa-history mr-3"></i>
                Logs
              </a>
            </Link>
            <Link href="/alerts">
              <a 
                className="text-gray-700 hover:bg-gray-50 group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors"
                data-testid="nav-alerts"
              >
                <i className="fas fa-exclamation-triangle mr-3"></i>
                Alerts
              </a>
            </Link>
          </div>
        </nav>
        
        <div className="p-6">
          <div className="bg-gradient-to-r from-primary to-blue-600 rounded-lg p-4 text-white">
            <h4 className="font-semibold text-sm">Upgrade to Enterprise</h4>
            <p className="text-xs mt-1 text-blue-100">
              Deploy unlimited bots with advanced features
            </p>
            <button 
              className="mt-3 bg-white text-primary text-xs font-medium px-3 py-1.5 rounded hover:bg-gray-50 transition-colors"
              data-testid="button-upgrade"
            >
              Learn More
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
