export function SystemStatus() {
  // In a real app, this would fetch from an API
  const systemStatus = {
    database: { status: 'operational', color: 'success' },
    whatsappApi: { status: 'operational', color: 'success' },
    deployQueue: { status: 'busy', details: '12 jobs', color: 'warning' },
    storage: { status: '78% used', color: 'success' },
  };

  const getStatusColor = (color: string) => {
    switch (color) {
      case 'success':
        return 'bg-success';
      case 'warning':
        return 'bg-warning';
      case 'error':
        return 'bg-error';
      default:
        return 'bg-gray-400';
    }
  };

  const getStatusText = (color: string) => {
    switch (color) {
      case 'success':
        return 'text-success';
      case 'warning':
        return 'text-warning';
      case 'error':
        return 'text-error';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4" data-testid="system-status-title">
        System Status
      </h3>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Database</span>
          <div className="flex items-center">
            <div className={`w-2 h-2 ${getStatusColor(systemStatus.database.color)} rounded-full mr-2`}></div>
            <span className={`text-sm font-medium ${getStatusText(systemStatus.database.color)}`} data-testid="status-database">
              Operational
            </span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">WhatsApp API</span>
          <div className="flex items-center">
            <div className={`w-2 h-2 ${getStatusColor(systemStatus.whatsappApi.color)} rounded-full mr-2`}></div>
            <span className={`text-sm font-medium ${getStatusText(systemStatus.whatsappApi.color)}`} data-testid="status-whatsapp">
              Operational
            </span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Deploy Queue</span>
          <div className="flex items-center">
            <div className={`w-2 h-2 ${getStatusColor(systemStatus.deployQueue.color)} rounded-full mr-2`}></div>
            <span className={`text-sm font-medium ${getStatusText(systemStatus.deployQueue.color)}`} data-testid="status-queue">
              Busy (12 jobs)
            </span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Storage</span>
          <div className="flex items-center">
            <div className={`w-2 h-2 ${getStatusColor(systemStatus.storage.color)} rounded-full mr-2`}></div>
            <span className={`text-sm font-medium ${getStatusText(systemStatus.storage.color)}`} data-testid="status-storage">
              78% Used
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
