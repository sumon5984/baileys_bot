import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function QuickDeploy() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    template: "customer-support",
    script: "",
  });
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [createdBotId, setCreatedBotId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<'create' | 'upload'>('create');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const deployBotMutation = useMutation({
    mutationFn: (data: typeof formData) => apiRequest("POST", "/api/bots", data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({ title: "Bot created successfully" });
      
      // If files are uploaded, move to upload step
      if (uploadedFiles.length > 0) {
        setCreatedBotId(response.id);
        setCurrentStep('upload');
        uploadFiles(response.id);
      } else {
        resetForm();
      }
    },
    onError: () => {
      toast({ title: "Failed to create bot", variant: "destructive" });
    },
  });

  const fileUploadMutation = useMutation({
    mutationFn: ({ botId, formData }: { botId: string; formData: FormData }) =>
      fetch(`/api/bots/${botId}/files`, {
        method: 'POST',
        body: formData,
      }).then(res => res.json()),
    onSuccess: () => {
      toast({ title: "Files uploaded successfully" });
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to upload files", variant: "destructive" });
    },
  });

  const uploadFiles = (botId: string) => {
    if (uploadedFiles.length === 0) return;

    const formDataUpload = new FormData();
    uploadedFiles.forEach(file => {
      formDataUpload.append('files', file);
    });

    fileUploadMutation.mutate({ botId, formData: formDataUpload });
  };

  const resetForm = () => {
    setFormData({ name: "", description: "", template: "customer-support", script: "" });
    setUploadedFiles([]);
    setCreatedBotId(null);
    setCurrentStep('create');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast({ title: "Please enter a bot name", variant: "destructive" });
      return;
    }
    deployBotMutation.mutate(formData);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newFiles = Array.from(files);
      setUploadedFiles(prev => [...prev, ...newFiles]);
      
      // If a main file is uploaded, update the script
      const mainFile = newFiles.find(file => 
        file.name.toLowerCase() === 'main.js' || 
        file.name.toLowerCase() === 'index.js'
      );
      
      if (mainFile) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const script = event.target?.result as string;
          setFormData(prev => ({ ...prev, script }));
          toast({ title: "Main script loaded from uploaded file" });
        };
        reader.readAsText(mainFile);
      }
      
      toast({ title: `${newFiles.length} file(s) added` });
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getDefaultScript = (template: string) => {
    const scripts = {
      "customer-support": `// Customer Support Bot
context.sock.ev.on('messages.upsert', async (m) => {
  const msg = m.messages[0];
  if (!msg.key.fromMe && m.type === 'notify') {
    const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text;
    
    if (text?.toLowerCase().includes('help')) {
      await context.reply('Hello! How can I help you today? Type "menu" to see available options.');
    } else if (text?.toLowerCase().includes('menu')) {
      await context.reply('📋 Available options:\\n1. Order Status\\n2. Support\\n3. Contact Info\\n\\nType the number or option name.');
    }
  }
});`,
      "order-processing": `// Order Processing Bot
context.sock.ev.on('messages.upsert', async (m) => {
  const msg = m.messages[0];
  if (!msg.key.fromMe && m.type === 'notify') {
    const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text;
    
    if (text?.toLowerCase().includes('order')) {
      await context.reply('🛍️ To track your order, please provide your order number.');
    } else if (text?.match(/\\d{6,}/)) {
      await context.reply('✅ Order found! Your order is being processed and will be shipped within 24 hours.');
    }
  }
});`,
      "faq": `// FAQ Bot
const faqs = {
  'hours': 'We are open Monday-Friday 9AM-6PM EST.',
  'shipping': 'Standard shipping takes 3-5 business days.',
  'returns': 'Returns are accepted within 30 days of purchase.'
};

context.sock.ev.on('messages.upsert', async (m) => {
  const msg = m.messages[0];
  if (!msg.key.fromMe && m.type === 'notify') {
    const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text;
    
    for (const [key, answer] of Object.entries(faqs)) {
      if (text?.toLowerCase().includes(key)) {
        await context.reply(answer);
        return;
      }
    }
    
    await context.reply('I can help with: hours, shipping, returns. What would you like to know?');
  }
});`,
    };
    return scripts[template as keyof typeof scripts] || "";
  };

  const handleTemplateChange = (template: string) => {
    setFormData(prev => ({
      ...prev,
      template,
      script: getDefaultScript(template),
    }));
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4" data-testid="quick-deploy-title">
        Quick Deploy
      </h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Bot Template
          </label>
          <Select value={formData.template} onValueChange={handleTemplateChange}>
            <SelectTrigger data-testid="select-template">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="customer-support">Customer Support</SelectItem>
              <SelectItem value="order-processing">Order Processing</SelectItem>
              <SelectItem value="faq">FAQ Bot</SelectItem>
              <SelectItem value="custom">Custom Script</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Bot Name
          </label>
          <Input
            type="text"
            placeholder="Enter bot name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            data-testid="input-bot-name"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description (Optional)
          </label>
          <Textarea
            placeholder="Describe what this bot does..."
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            data-testid="textarea-description"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload Script
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-md p-4 text-center hover:border-gray-400 transition-colors cursor-pointer">
            <input
              type="file"
              accept=".js,.ts"
              onChange={handleFileUpload}
              className="hidden"
              id="script-upload"
              data-testid="input-file-upload"
            />
            <label htmlFor="script-upload" className="cursor-pointer">
              <i className="fas fa-upload text-gray-400 text-lg mb-2 block"></i>
              <p className="text-sm text-gray-500">Drag & drop or click to upload</p>
              <p className="text-xs text-gray-400 mt-1">.js, .ts files supported</p>
            </label>
          </div>
          {formData.script && (
            <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-600">
              Script loaded ({formData.script.length} characters)
            </div>
          )}
        </div>
        
        <Button
          type="submit"
          className="w-full"
          disabled={deployBotMutation.isPending}
          data-testid="button-deploy-bot"
        >
          {deployBotMutation.isPending ? (
            <>
              <i className="fas fa-spinner fa-spin mr-2"></i>
              Deploying...
            </>
          ) : (
            <>
              <i className="fas fa-rocket mr-2"></i>
              Deploy Bot
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
