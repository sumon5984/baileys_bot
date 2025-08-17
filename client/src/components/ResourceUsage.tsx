import { useQuery } from "@tanstack/react-query";

export function ResourceUsage() {
  const { data: metrics } = useQuery({
    queryKey: ["/api/system/metrics"],
  });

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4" data-testid="resource-usage-title">
        Resource Usage
      </h3>
      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600">CPU Usage</span>
            <span className="font-medium" data-testid="cpu-usage">
              {metrics?.cpuUsage || 34}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-500" 
              style={{ width: `${metrics?.cpuUsage || 34}%` }}
            ></div>
          </div>
        </div>
        
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600">Memory</span>
            <span className="font-medium" data-testid="memory-usage">
              {metrics?.memoryUsage || 67}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-warning h-2 rounded-full transition-all duration-500" 
              style={{ width: `${metrics?.memoryUsage || 67}%` }}
            ></div>
          </div>
        </div>
        
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600">Bot Slots</span>
            <span className="font-medium" data-testid="bot-slots">
              {metrics?.activeBots || 247}/{metrics?.totalBots || 1000}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-success h-2 rounded-full transition-all duration-500" 
              style={{ width: `${((metrics?.activeBots || 247) / (metrics?.totalBots || 1000)) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}
