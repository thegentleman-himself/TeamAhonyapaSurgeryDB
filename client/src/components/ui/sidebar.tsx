import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Calendar, 
  Hospital, 
  Users, 
  BarChart3, 
  Shield,
  Activity,
  User
} from "lucide-react";

interface SidebarProps {
  className?: string;
}

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Schedule Case", href: "/schedule-case", icon: Calendar },
  { name: "OR Status", href: "/or-status", icon: Hospital },
  { name: "Team Management", href: "/team-management", icon: Users },
  { name: "Reports", href: "/reports", icon: BarChart3 },
  { name: "Audit Trail", href: "/audit-trail", icon: Shield },
];

export function Sidebar({ className }: SidebarProps) {
  const [location] = useLocation();

  return (
    <div className={cn("w-64 bg-surface shadow-lg border-r border-gray-200 flex flex-col", className)}>
      {/* Logo Section */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-medical-blue rounded-lg flex items-center justify-center">
            <Activity className="text-white h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900" data-testid="sidebar-logo-title">
              SurgeryDB AI
            </h1>
            <p className="text-sm text-gray-500" data-testid="sidebar-logo-subtitle">
              Surgical Scheduling
            </p>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
            <User className="h-5 w-5 text-gray-600" />
          </div>
          <div>
            <p className="font-medium text-gray-900" data-testid="user-name">
              Dr. Sarah Chen
            </p>
            <p className="text-sm text-gray-500" data-testid="user-role">
              Chief of Surgery
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((item) => {
          const isActive = location === item.href || (location === "/" && item.href === "/dashboard");
          const Icon = item.icon;
          
          return (
            <Link key={item.name} href={item.href}>
              <a
                className={cn(
                  "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors",
                  isActive
                    ? "bg-medical-blue text-white"
                    : "text-gray-700 hover:bg-gray-100"
                )}
                data-testid={`nav-link-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.name}</span>
              </a>
            </Link>
          );
        })}
      </nav>

      {/* AI Status Indicator */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-2 text-sm">
          <div className="w-2 h-2 bg-success-green rounded-full animate-pulse"></div>
          <span className="text-gray-600" data-testid="ai-status">AI Scheduler Online</span>
        </div>
      </div>
    </div>
  );
}
