import { useAuth, useLogout } from "@/hooks/useAuth";
import { NotificationCenter } from "@/components/notifications/notification-center";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { LogOut, User, Shield, Activity, Heart } from "lucide-react";

export function NavigationHeader() {
  const { user } = useAuth();
  const { toast } = useToast();
  const logoutMutation = useLogout();

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      toast({
        title: "Success",
        description: "You have been logged out successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to logout",
        variant: "destructive",
      });
    }
  };

  const getRoleIcon = () => {
    switch (user?.role) {
      case 'admin':
        return <Shield className="h-5 w-5 text-red-500" />;
      case 'surgeon':
        return <Activity className="h-5 w-5 text-blue-500" />;
      case 'patient':
        return <Heart className="h-5 w-5 text-pink-500" />;
      default:
        return <User className="h-5 w-5 text-gray-500" />;
    }
  };

  const getRoleColor = () => {
    switch (user?.role) {
      case 'admin':
        return 'destructive';
      case 'surgeon':
        return 'default';
      case 'patient':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getSystemTitle = () => {
    switch (user?.role) {
      case 'admin':
        return 'System Administration';
      case 'patient':
        return 'Patient Portal';
      default:
        return 'Surgical Management';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${
              user?.role === 'admin' ? 'bg-red-600' :
              user?.role === 'patient' ? 'bg-pink-600' : 'bg-blue-600'
            }`}>
              <Activity className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                SurgeryDB AI
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                {getSystemTitle()}
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* User Info */}
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {user?.name}
              </p>
              <div className="flex items-center space-x-1">
                {getRoleIcon()}
                <Badge variant={getRoleColor()} className="text-xs">
                  {user?.role}
                </Badge>
              </div>
            </div>
          </div>

          {/* Notifications */}
          {user?.role !== 'patient' && <NotificationCenter />}
          
          {/* Logout */}
          <Button 
            onClick={handleLogout} 
            variant="outline" 
            disabled={logoutMutation.isPending}
            data-testid="button-logout"
          >
            <LogOut className="h-4 w-4 mr-2" />
            {logoutMutation.isPending ? "Logging out..." : "Logout"}
          </Button>
        </div>
      </div>
    </div>
  );
}