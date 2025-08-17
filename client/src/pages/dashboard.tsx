import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { StatsCards } from "@/components/StatsCards";
import { BotManagement } from "@/components/BotManagement";
import { QuickDeploy } from "@/components/QuickDeploy";
import { SystemStatus } from "@/components/SystemStatus";
import { ResourceUsage } from "@/components/ResourceUsage";
import { RecentActivity } from "@/components/RecentActivity";
import { useWebSocket } from "@/hooks/useWebSocket";

export default function Dashboard() {
  // Connect to WebSocket for real-time updates
  useWebSocket();

  return (
    <div className="min-h-screen bg-gray-50 font-inter">
      <Header />
      
      <div className="flex min-h-screen">
        <Sidebar />
        
        <main className="flex-1 lg:pl-64">
          <div className="p-6 pt-24 lg:pt-6">
            {/* Dashboard Header */}
            <div className="mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900" data-testid="dashboard-title">
                    Dashboard
                  </h1>
                  <p className="mt-1 text-sm text-gray-500">
                    Manage your WhatsApp bot deployments
                  </p>
                </div>
                <div className="mt-4 sm:mt-0 flex space-x-3">
                  <button 
                    className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                    data-testid="button-export"
                  >
                    <i className="fas fa-download mr-2"></i>
                    Export Data
                  </button>
                  <button 
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-blue-700 transition-colors"
                    data-testid="button-deploy-new"
                  >
                    <i className="fas fa-plus mr-2"></i>
                    Deploy New Bot
                  </button>
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <StatsCards />

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <BotManagement />
              </div>
              
              <div className="space-y-6">
                <QuickDeploy />
                <SystemStatus />
                <ResourceUsage />
              </div>
            </div>

            {/* Recent Activity */}
            <div className="mt-8">
              <RecentActivity />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
