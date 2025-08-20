import { Sidebar } from "@/components/ui/sidebar";
import { MetricsCards } from "@/components/surgical/metrics-cards";
import { ORStatusPanel } from "@/components/surgical/or-status-panel";
import { QuickActions } from "@/components/surgical/quick-actions";
import { PriorityCases } from "@/components/surgical/priority-cases";
import { ActivityFeed } from "@/components/surgical/activity-feed";
import { Bell, Search, AlertTriangle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { ScheduleCaseModal } from "@/components/surgical/schedule-case-modal";

export default function Dashboard() {
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const currentDate = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  const handleEmergencyAlert = () => {
    alert('Emergency alert system activated. All available staff will be notified.');
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-surface shadow-sm border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h2 className="text-2xl font-bold text-gray-900">Surgical Dashboard</h2>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <i className="fas fa-calendar-alt"></i>
                <span data-testid="current-date">{currentDate}</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {/* Search Bar */}
              <div className="relative">
                <Input
                  type="search"
                  placeholder="Search cases, patients..."
                  className="w-80 pl-10"
                  data-testid="search-input"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              </div>
              
              {/* Notifications */}
              <div className="relative">
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => setShowNotifications(!showNotifications)}
                  data-testid="notifications-button"
                  className="relative"
                >
                  <Bell className="h-5 w-5" />
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-critical-red rounded-full"></span>
                </Button>
              </div>

              {/* Emergency Alert Button */}
              <Button 
                onClick={handleEmergencyAlert}
                className="bg-critical-red hover:bg-red-700 text-white"
                data-testid="emergency-button"
              >
                <AlertTriangle className="mr-2 h-4 w-4" />
                Emergency
              </Button>
            </div>
          </div>
        </header>

        {/* Main Dashboard Content */}
        <main className="flex-1 overflow-auto p-6">
          {/* Key Metrics Row */}
          <div className="mb-8">
            <MetricsCards />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* OR Status Panel */}
            <div className="lg:col-span-2">
              <ORStatusPanel />
            </div>

            {/* Quick Actions & Today's Schedule */}
            <div className="space-y-6">
              <QuickActions onScheduleEmergency={() => setShowScheduleModal(true)} />
              <PriorityCases />
            </div>
          </div>

          {/* Recent Activity & Audit Trail */}
          <div className="mt-8">
            <ActivityFeed />
          </div>
        </main>
      </div>

      {/* Schedule Case Modal */}
      <ScheduleCaseModal 
        isOpen={showScheduleModal} 
        onClose={() => setShowScheduleModal(false)} 
      />
    </div>
  );
}
