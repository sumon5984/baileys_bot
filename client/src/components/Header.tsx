export function Header() {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <i className="fas fa-robot text-white text-sm"></i>
              </div>
              <h1 className="text-xl font-bold text-gray-900" data-testid="app-title">
                BotDeploy
              </h1>
            </div>
            <div className="hidden md:flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
              <button 
                className="px-3 py-1.5 text-sm font-medium bg-white text-gray-900 rounded-md shadow-sm"
                data-testid="nav-dashboard"
              >
                Dashboard
              </button>
              <button 
                className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                data-testid="nav-deployments"
              >
                Deployments
              </button>
              <button 
                className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                data-testid="nav-analytics"
              >
                Analytics
              </button>
              <button 
                className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                data-testid="nav-settings"
              >
                Settings
              </button>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              className="p-2 text-gray-400 hover:text-gray-600 relative transition-colors"
              data-testid="button-notifications"
            >
              <i className="fas fa-bell text-lg"></i>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-error rounded-full flex items-center justify-center">
                <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
              </span>
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <i className="fas fa-user text-gray-600 text-sm"></i>
              </div>
              <div className="hidden md:block">
                <div className="text-sm font-medium text-gray-900" data-testid="user-name">
                  John Developer
                </div>
                <div className="text-xs text-gray-500" data-testid="user-plan">
                  Pro Plan
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
