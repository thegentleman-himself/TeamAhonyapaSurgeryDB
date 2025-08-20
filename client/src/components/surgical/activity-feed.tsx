import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Clock, User, AlertTriangle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ActivityFeedProps {
  auditLogs?: any[];
  maxItems?: number;
}

export function ActivityFeed({ auditLogs = [], maxItems = 10 }: ActivityFeedProps) {
  const recentActivity = auditLogs.slice(0, maxItems);

  const getActionIcon = (action: string) => {
    switch (action) {
      case "CREATE_SURGICAL_CASE":
      case "SCHEDULE_SURGICAL_CASE":
        return <User className="h-4 w-4 text-green-500" />;
      case "UPDATE_SURGICAL_CASE":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case "AI_SCHEDULE_SURGICAL_CASE":
        return <Activity className="h-4 w-4 text-blue-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case "CREATE_SURGICAL_CASE":
      case "SCHEDULE_SURGICAL_CASE":
        return "bg-green-100 text-green-800";
      case "UPDATE_SURGICAL_CASE":
        return "bg-yellow-100 text-yellow-800";
      case "AI_SCHEDULE_SURGICAL_CASE":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatActionText = (action: string) => {
    switch (action) {
      case "CREATE_SURGICAL_CASE":
        return "Case Created";
      case "UPDATE_SURGICAL_CASE":
        return "Case Updated";
      case "SCHEDULE_SURGICAL_CASE":
        return "Case Scheduled";
      case "AI_SCHEDULE_SURGICAL_CASE":
        return "AI Scheduled";
      default:
        return action.replace(/_/g, ' ');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        {recentActivity.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <Clock className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p>No recent activity</p>
            <p className="text-sm mt-2">System activity will appear here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentActivity.map((log: any, index: number) => (
              <div key={log.id || index} className="flex items-start gap-3 p-3 border-l-2 border-l-muted hover:bg-muted/30 transition-colors">
                <div className="flex-shrink-0 mt-1">
                  {getActionIcon(log.action)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <Badge 
                      variant="outline" 
                      className={getActionColor(log.action)}
                      data-testid={`badge-action-${index}`}
                    >
                      {formatActionText(log.action)}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm mt-1" data-testid={`text-activity-entity-${index}`}>
                    {log.entityType}: {log.entityId}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1" data-testid={`text-activity-user-${index}`}>
                    by {log.userId}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}