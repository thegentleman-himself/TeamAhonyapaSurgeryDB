import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity, Clock, User, Calendar, AlertTriangle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ActivityItem {
  id: string;
  type: 'case_created' | 'case_updated' | 'or_status_changed' | 'user_login' | 'emergency';
  title: string;
  description: string;
  user: string;
  timestamp: Date;
  severity: 'low' | 'medium' | 'high';
}

export function ActivityFeed() {
  // Mock activity data - in real app, this would come from API with real-time updates
  const mockActivities: ActivityItem[] = [
    {
      id: "1",
      type: "emergency",
      title: "Emergency Surgery Scheduled",
      description: "Cardiac emergency assigned to OR-2",
      user: "Dr. Martinez",
      timestamp: new Date(Date.now() - 2 * 60 * 1000),
      severity: "high"
    },
    {
      id: "2",
      type: "case_updated",
      title: "Surgery Status Updated",
      description: "Orthopedic procedure marked as in progress",
      user: "Nurse Johnson",
      timestamp: new Date(Date.now() - 15 * 60 * 1000),
      severity: "medium"
    },
    {
      id: "3",
      type: "or_status_changed",
      title: "OR-3 Available",
      description: "Operating room status changed to available",
      user: "System",
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
      severity: "low"
    },
    {
      id: "4",
      type: "case_created",
      title: "New Surgery Scheduled",
      description: "Neurosurgery procedure scheduled for tomorrow",
      user: "Dr. Chen",
      timestamp: new Date(Date.now() - 45 * 60 * 1000),
      severity: "medium"
    },
    {
      id: "5",
      type: "user_login",
      title: "Staff Login",
      description: "Dr. Williams logged into the system",
      user: "Dr. Williams",
      timestamp: new Date(Date.now() - 60 * 60 * 1000),
      severity: "low"
    }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'emergency':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'case_created':
      case 'case_updated':
        return <Calendar className="h-4 w-4 text-blue-500" />;
      case 'or_status_changed':
        return <Activity className="h-4 w-4 text-green-500" />;
      case 'user_login':
        return <User className="h-4 w-4 text-gray-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'default';
      default:
        return 'secondary';
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center space-x-2">
          <Activity className="h-4 w-4" />
          <span>Recent Activity</span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-0">
        <ScrollArea className="h-80">
          <div className="space-y-3 p-4">
            {mockActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start space-x-3 p-3 rounded-lg border bg-card hover:bg-accent transition-colors"
                data-testid={`activity-${activity.id}`}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {getActivityIcon(activity.type)}
                </div>
                
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium text-card-foreground">
                      {activity.title}
                    </h4>
                    <Badge variant={getSeverityColor(activity.severity)} className="text-xs">
                      {activity.severity}
                    </Badge>
                  </div>
                  
                  <p className="text-xs text-muted-foreground">
                    {activity.description}
                  </p>
                  
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>by {activity.user}</span>
                    <span>{formatDistanceToNow(activity.timestamp, { addSuffix: true })}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}