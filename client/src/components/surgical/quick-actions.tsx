import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Calendar, Users, FileText, AlertTriangle, Settings } from "lucide-react";

interface QuickActionsProps {
  onScheduleCase?: () => void;
  onEmergencyAlert?: () => void;
  onManageTeam?: () => void;
  onViewReports?: () => void;
}

export function QuickActions({ 
  onScheduleCase, 
  onEmergencyAlert, 
  onManageTeam, 
  onViewReports 
}: QuickActionsProps) {
  const actions = [
    {
      id: 'schedule',
      label: 'Schedule Case',
      icon: Plus,
      variant: 'default' as const,
      onClick: onScheduleCase,
      testId: 'button-schedule-case'
    },
    {
      id: 'emergency',
      label: 'Emergency Alert',
      icon: AlertTriangle,
      variant: 'destructive' as const,
      onClick: onEmergencyAlert,
      testId: 'button-emergency-alert'
    },
    {
      id: 'team',
      label: 'Manage Team',
      icon: Users,
      variant: 'outline' as const,
      onClick: onManageTeam,
      testId: 'button-manage-team'
    },
    {
      id: 'reports',
      label: 'View Reports',
      icon: FileText,
      variant: 'outline' as const,
      onClick: onViewReports,
      testId: 'button-view-reports'
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-3">
        {actions.map((action) => {
          const IconComponent = action.icon;
          return (
            <Button
              key={action.id}
              variant={action.variant}
              className="h-auto p-4 flex flex-col gap-2"
              onClick={action.onClick}
              data-testid={action.testId}
            >
              <IconComponent className="h-6 w-6" />
              <span className="text-sm font-medium">{action.label}</span>
            </Button>
          );
        })}
      </CardContent>
    </Card>
  );
}