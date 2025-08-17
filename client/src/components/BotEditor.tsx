import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface BotEditorProps {
  botId: string;
  onClose: () => void;
}

export function BotEditor({ botId, onClose }: BotEditorProps) {
  const { toast } = useToast();
  const [uploadingFiles, setUploadingFiles] = useState(false);

  const { data: bot, isLoading } = useQuery({
    queryKey: ["/api/bots", botId],
  });

  const { data: plugins } = useQuery({
    queryKey: ["/api/plugins"],
  });

  const fileUploadMutation = useMutation({
    mutationFn: (formData: FormData) => 
      fetch(`/api/bots/${botId}/files`, {
        method: 'POST',
        body: formData,
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots", botId] });
      toast({ title: "Files uploaded successfully" });
      setUploadingFiles(false);
    },
    onError: () => {
      toast({ title: "Failed to upload files", variant: "destructive" });
      setUploadingFiles(false);
    },
  });

  const installPluginMutation = useMutation({
    mutationFn: (pluginId: string) => 
      apiRequest("POST", `/api/bots/${botId}/plugins`, { pluginId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots", botId] });
      toast({ title: "Plugin installed successfully" });
    },
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingFiles(true);
    const formData = new FormData();
    
    Array.from(files).forEach(file => {
      formData.append('files', file);
    });

    fileUploadMutation.mutate(formData);
  };

  const getFileIcon = (fileType: string) => {
    switch (fileType) {
      case 'js':
        return 'fab fa-js-square text-yellow-500';
      case 'ts':
        return 'fas fa-code text-blue-500';
      case 'json':
        return 'fas fa-code text-green-500';
      default:
        return 'fas fa-file text-gray-500';
    }
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-hidden">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-4"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900" data-testid="bot-editor-title">
              {bot?.name}
            </h2>
            <p className="text-gray-500">{bot?.description}</p>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            data-testid="button-close-editor"
          >
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>

        <Tabs defaultValue="files" className="flex-1 overflow-hidden">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="files" data-testid="tab-files">Files</TabsTrigger>
            <TabsTrigger value="plugins" data-testid="tab-plugins">Plugins</TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">Settings</TabsTrigger>
            <TabsTrigger value="logs" data-testid="tab-logs">Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="files" className="mt-6 overflow-y-auto">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    File Manager
                    <div className="flex space-x-2">
                      <input
                        type="file"
                        multiple
                        accept=".js,.ts,.json,.txt,.md"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="file-upload"
                        data-testid="input-file-upload"
                      />
                      <label htmlFor="file-upload">
                        <Button
                          as="div"
                          disabled={uploadingFiles}
                          data-testid="button-upload-files"
                        >
                          {uploadingFiles ? (
                            <>
                              <i className="fas fa-spinner fa-spin mr-2"></i>
                              Uploading...
                            </>
                          ) : (
                            <>
                              <i className="fas fa-upload mr-2"></i>
                              Upload Files
                            </>
                          )}
                        </Button>
                      </label>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {bot?.files && bot.files.length > 0 ? (
                    <div className="space-y-2">
                      {bot.files.map((file: any) => (
                        <div 
                          key={file.id}
                          className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                          data-testid={`file-item-${file.id}`}
                        >
                          <div className="flex items-center space-x-3">
                            <i className={getFileIcon(file.fileType)}></i>
                            <div>
                              <h4 className="font-medium text-gray-900">{file.filename}</h4>
                              <p className="text-sm text-gray-500">
                                {file.fileType.toUpperCase()} • {(file.size / 1024).toFixed(1)} KB
                                {file.isMain && <Badge className="ml-2">Main</Badge>}
                              </p>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <button 
                              className="text-blue-500 hover:text-blue-700"
                              title="Edit"
                              data-testid={`button-edit-${file.id}`}
                            >
                              <i className="fas fa-edit"></i>
                            </button>
                            <button 
                              className="text-red-500 hover:text-red-700"
                              title="Delete"
                              data-testid={`button-delete-${file.id}`}
                            >
                              <i className="fas fa-trash"></i>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <i className="fas fa-file-code text-4xl text-gray-300 mb-4"></i>
                      <p className="text-gray-500">No files uploaded yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="plugins" className="mt-6 overflow-y-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Installed Plugins</CardTitle>
                </CardHeader>
                <CardContent>
                  {bot?.plugins && bot.plugins.length > 0 ? (
                    <div className="space-y-2">
                      {bot.plugins.map((plugin: any) => (
                        <div 
                          key={plugin.id}
                          className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                          data-testid={`installed-plugin-${plugin.id}`}
                        >
                          <div>
                            <h4 className="font-medium">{plugin.displayName}</h4>
                            <p className="text-sm text-gray-500">{plugin.description}</p>
                          </div>
                          <Badge variant={plugin.isEnabled ? "default" : "secondary"}>
                            {plugin.isEnabled ? "Enabled" : "Disabled"}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No plugins installed</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Available Plugins</CardTitle>
                </CardHeader>
                <CardContent>
                  {plugins && plugins.length > 0 ? (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {plugins.map((plugin: any) => (
                        <div 
                          key={plugin.id}
                          className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                          data-testid={`available-plugin-${plugin.id}`}
                        >
                          <div>
                            <h4 className="font-medium">{plugin.displayName}</h4>
                            <p className="text-sm text-gray-500">{plugin.description}</p>
                            <Badge variant="outline">{plugin.category}</Badge>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => installPluginMutation.mutate(plugin.id)}
                            disabled={installPluginMutation.isPending}
                            data-testid={`button-install-${plugin.id}`}
                          >
                            Install
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No plugins available</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="settings" className="mt-6 overflow-y-auto">
            <Card>
              <CardHeader>
                <CardTitle>Bot Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Bot Name</label>
                  <Input value={bot?.name || ""} data-testid="input-bot-name-edit" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <Textarea value={bot?.description || ""} data-testid="textarea-description-edit" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Region</label>
                  <Input value={bot?.region || ""} data-testid="input-region" />
                </div>
                <Button data-testid="button-save-settings">Save Settings</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="logs" className="mt-6 overflow-y-auto">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                {bot?.deployments && bot.deployments.length > 0 ? (
                  <div className="space-y-2">
                    {bot.deployments.map((deployment: any) => (
                      <div 
                        key={deployment.id}
                        className="p-3 border border-gray-200 rounded-lg"
                        data-testid={`deployment-${deployment.id}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">Deployment</span>
                          <Badge variant={deployment.status === 'success' ? "default" : "destructive"}>
                            {deployment.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(deployment.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No recent activity</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}