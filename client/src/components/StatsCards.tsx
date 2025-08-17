import { useQuery } from "@tanstack/react-query";

export function StatsCards() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
              <div className="ml-4 flex-1">
                <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-16"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-success bg-opacity-10 rounded-lg flex items-center justify-center">
              <i className="fas fa-robot text-success"></i>
            </div>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Active Bots</p>
            <p className="text-2xl font-bold text-gray-900" data-testid="stat-active-bots">
              {stats?.activeBots || 0}
            </p>
          </div>
        </div>
        <div className="mt-4">
          <div className="flex items-center text-sm">
            <span className="text-success font-medium">+12%</span>
            <span className="text-gray-500 ml-2">from last week</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center">
              <i className="fas fa-paper-plane text-primary"></i>
            </div>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Messages Sent</p>
            <p className="text-2xl font-bold text-gray-900" data-testid="stat-messages-sent">
              {stats?.messagesSent ? `${(stats.messagesSent / 1000).toFixed(1)}K` : '0'}
            </p>
          </div>
        </div>
        <div className="mt-4">
          <div className="flex items-center text-sm">
            <span className="text-success font-medium">+28%</span>
            <span className="text-gray-500 ml-2">from last week</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-warning bg-opacity-10 rounded-lg flex items-center justify-center">
              <i className="fas fa-clock text-warning"></i>
            </div>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Uptime</p>
            <p className="text-2xl font-bold text-gray-900" data-testid="stat-uptime">
              {stats?.uptime ? `${(stats.uptime / 10).toFixed(1)}%` : '99.8%'}
            </p>
          </div>
        </div>
        <div className="mt-4">
          <div className="flex items-center text-sm">
            <span className="text-success font-medium">+0.1%</span>
            <span className="text-gray-500 ml-2">from last week</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-error bg-opacity-10 rounded-lg flex items-center justify-center">
              <i className="fas fa-exclamation-triangle text-error"></i>
            </div>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Failed Deploys</p>
            <p className="text-2xl font-bold text-gray-900" data-testid="stat-failed-deploys">
              {stats?.failedDeploys || 0}
            </p>
          </div>
        </div>
        <div className="mt-4">
          <div className="flex items-center text-sm">
            <span className="text-error font-medium">-67%</span>
            <span className="text-gray-500 ml-2">from last week</span>
          </div>
        </div>
      </div>
    </div>
  );
}
