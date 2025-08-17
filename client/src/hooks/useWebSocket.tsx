import { useEffect, useRef } from 'react';
import { queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export function useWebSocket() {
  const ws = useRef<WebSocket | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    ws.current = new WebSocket(wsUrl);

    ws.current.onopen = () => {
      console.log('Connected to WebSocket');
    };

    ws.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        switch (data.type) {
          case 'bot_status_update':
            // Invalidate bots query to refresh the UI
            queryClient.invalidateQueries({ queryKey: ['/api/bots'] });
            queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
            
            toast({
              title: `Bot ${data.status}`,
              description: `Bot status updated to ${data.status}`,
            });
            break;
            
          case 'deployment_update':
            queryClient.invalidateQueries({ queryKey: ['/api/bots'] });
            queryClient.invalidateQueries({ queryKey: ['/api/activities'] });
            
            if (data.status === 'success') {
              toast({
                title: 'Deployment successful',
                description: 'Bot has been deployed successfully',
              });
            } else if (data.status === 'failed') {
              toast({
                title: 'Deployment failed',
                description: data.error || 'Bot deployment failed',
                variant: 'destructive',
              });
            }
            break;
            
          case 'queue_update':
            // Could update a queue status component if we had one
            console.log('Queue update:', data);
            break;
            
          case 'pong':
            // Handle ping/pong for connection health
            break;
            
          default:
            console.log('Unknown WebSocket message:', data);
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.current.onclose = () => {
      console.log('Disconnected from WebSocket');
      // Attempt to reconnect after 5 seconds
      setTimeout(() => {
        if (ws.current?.readyState === WebSocket.CLOSED) {
          // Reconnect logic could be implemented here
        }
      }, 5000);
    };

    ws.current.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    // Send periodic pings to keep connection alive
    const pingInterval = setInterval(() => {
      if (ws.current?.readyState === WebSocket.OPEN) {
        ws.current.send(JSON.stringify({ type: 'ping' }));
      }
    }, 30000);

    return () => {
      clearInterval(pingInterval);
      if (ws.current) {
        ws.current.close();
      }
    };
  }, [toast]);

  return ws.current;
}
