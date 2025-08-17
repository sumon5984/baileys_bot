import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BotEditor } from "./BotEditor";

export function BotManagement() {
  const { toast } = useToast();
  const [selectedBotId, setSelectedBotId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  
  const { data: bots, isLoading } = useQuery({
    queryKey: ["/api/bots"],
  });

  const startBotMutation = useMutation({
    mutationFn: (botId: string) => apiRequest("POST", `/api/bots/${botId}/start`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots"] });
      toast({ title: "Bot started successfully" });
    },
    onError: () => {
      toast({ title: "Failed to start bot", variant: "destructive" });
    },
  });

  const stopBotMutation = useMutation({
    mutationFn: (botId: string) => apiRequest("POST", `/api/bots/${botId}/stop`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots"] });
      toast({ title: "Bot stopped successfully" });
    },
    onError: () => {
      toast({ title: "Failed to stop bot", variant: "destructive" });
    },
  });

  const restartBotMutation = useMutation({
    mutationFn: (botId: string) => apiRequest("POST", `/api/bots/${botId}/restart`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots"] });
      toast({ title: "Bot restarted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to restart bot", variant: "destructive" });
    },
  });

  const deleteBotMutation = useMutation({
    mutationFn: (botId: string) => apiRequest("DELETE", `/api/bots/${botId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots"] });
      toast({ title: "Bot deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete bot", variant: "destructive" });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'running':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success bg-opacity-10 text-success">
            <div className="w-1.5 h-1.5 bg-success rounded-full mr-1.5"></div>
            Running
          </span>
        );
      case 'restarting':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-warning bg-opacity-10 text-warning">
            <div className="w-1.5 h-1.5 bg-warning rounded-full mr-1.5"></div>
            Restarting
          </span>
        );
      case 'stopped':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-1.5"></div>
            Stopped
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-error bg-opacity-10 text-error">
            <div className="w-1.5 h-1.5 bg-error rounded-full mr-1.5"></div>
            Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-1.5"></div>
            Unknown
          </span>
        );
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return 'fas fa-robot text-success';
      case 'restarting':
        return 'fas fa-robot text-warning';
      case 'failed':
        return 'fas fa-robot text-error';
      default:
        return 'fas fa-robot text-gray-500';
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Deployments</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg animate-pulse">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
                  <div>
                    <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-48"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Filter bots based on status
  const filteredBots = bots?.filter((bot: any) => {
    if (filterStatus === "all") return true;
    return bot.status === filterStatus;
  }) || [];

  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900" data-testid="section-bot-management">
                Bot Management
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                {filteredBots.length} of {bots?.length || 0} bots
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-36" data-testid="select-status-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="running">Running</SelectItem>
                  <SelectItem value="stopped">Stopped</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="restarting">Restarting</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <div className="p-6">
          {filteredBots.length > 0 ? (
            <div className="space-y-4">
              {filteredBots.map((bot: any) => (
                <div 
                  key={bot.id} 
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  data-testid={`bot-item-${bot.id}`}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 ${bot.status === 'running' ? 'bg-green-100' : bot.status === 'restarting' ? 'bg-yellow-100' : 'bg-gray-100'} rounded-lg flex items-center justify-center`}>
                      <i className={getStatusIcon(bot.status)}></i>
                    </div>
                  <div>
                    <h4 className="font-medium text-gray-900" data-testid={`bot-name-${bot.id}`}>
                      {bot.name}
                    </h4>
                    <p className="text-sm text-gray-500" data-testid={`bot-description-${bot.id}`}>
                      {bot.description || 'No description provided'}
                    </p>
                    <div className="flex items-center mt-1 space-x-4 text-xs text-gray-500">
                      <span data-testid={`bot-version-${bot.id}`}>{bot.version}</span>
                      <span data-testid={`bot-deployed-${bot.id}`}>
                        {bot.updatedAt ? `Updated ${new Date(bot.updatedAt).toLocaleDateString()}` : 'Never deployed'}
                      </span>
                      <span data-testid={`bot-region-${bot.id}`}>{bot.region}</span>
                    </div>
                  </div>
                </div>
                  <div className="flex items-center space-x-3">
                    {getStatusBadge(bot.status)}
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedBotId(bot.id)}
                        data-testid={`button-edit-${bot.id}`}
                      >
                        <i className="fas fa-edit mr-2"></i>
                        Edit
                      </Button>
                      
                      {bot.status === 'stopped' ? (
                        <Button 
                          size="sm"
                          variant="outline"
                          onClick={() => startBotMutation.mutate(bot.id)}
                          disabled={startBotMutation.isPending}
                          data-testid={`button-start-${bot.id}`}
                        >
                          <i className="fas fa-play mr-2"></i>
                          Start
                        </Button>
                      ) : bot.status === 'running' ? (
                        <>
                          <Button 
                            size="sm"
                            variant="outline"
                            onClick={() => stopBotMutation.mutate(bot.id)}
                            disabled={stopBotMutation.isPending}
                            data-testid={`button-stop-${bot.id}`}
                          >
                            <i className="fas fa-stop mr-2"></i>
                            Stop
                          </Button>
                          <Button 
                            size="sm"
                            variant="outline"
                            onClick={() => restartBotMutation.mutate(bot.id)}
                            disabled={restartBotMutation.isPending}
                            data-testid={`button-restart-${bot.id}`}
                          >
                            <i className="fas fa-redo mr-2"></i>
                            Restart
                          </Button>
                        </>
                      ) : (
                        <Button 
                          size="sm"
                          variant="outline"
                          onClick={() => restartBotMutation.mutate(bot.id)}
                          disabled={restartBotMutation.isPending}
                          data-testid={`button-restart-${bot.id}`}
                        >
                          <i className="fas fa-redo mr-2"></i>
                          Restart
                        </Button>
                      )}
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => deleteBotMutation.mutate(bot.id)}
                        disabled={deleteBotMutation.isPending}
                        className="text-red-600 hover:text-red-800 hover:border-red-300"
                        data-testid={`button-delete-${bot.id}`}
                      >
                        <i className="fas fa-trash mr-2"></i>
                        Delete
                      </Button>
                    </div>
                  </div>
              </div>
            ))}
          </div>
          ) : (
            <div className="text-center py-12">
              <i className="fas fa-robot text-5xl text-gray-300 mb-4"></i>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {filterStatus === "all" ? "No bots found" : `No ${filterStatus} bots`}
              </h3>
              <p className="text-gray-500 mb-4">
                {filterStatus === "all" 
                  ? "Get started by deploying your first WhatsApp bot"
                  : `No bots with ${filterStatus} status found. Try changing the filter.`}
              </p>
              {filterStatus === "all" && (
                <Button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                  <i className="fas fa-plus mr-2"></i>
                  Deploy Your First Bot
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* BotEditor Modal */}
      {selectedBotId && (
        <BotEditor 
          botId={selectedBotId} 
          onClose={() => setSelectedBotId(null)}
        />
      )}
    </>
  );
}
