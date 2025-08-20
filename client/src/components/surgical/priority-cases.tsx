import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Clock, User } from "lucide-react";

interface PriorityCasesProps {
  surgicalCases?: any[];
  onViewCase?: (caseId: string) => void;
}

export function PriorityCases({ surgicalCases = [], onViewCase }: PriorityCasesProps) {
  // Filter for high priority cases (urgent, critical, high)
  const priorityCases = surgicalCases.filter((surgicalCase: any) => 
    ['critical', 'urgent', 'high'].includes(surgicalCase.urgency)
  ).sort((a: any, b: any) => {
    // Sort by urgency level: critical > urgent > high
    const urgencyOrder = { critical: 0, urgent: 1, high: 2 };
    return urgencyOrder[a.urgency as keyof typeof urgencyOrder] - urgencyOrder[b.urgency as keyof typeof urgencyOrder];
  }).slice(0, 5); // Show top 5 priority cases

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "critical": return "bg-red-500";
      case "urgent": return "bg-orange-500";
      case "high": return "bg-yellow-500";
      default: return "bg-blue-500";
    }
  };

  const getUrgencyVariant = (urgency: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (urgency) {
      case "critical": return "destructive";
      case "urgent": return "default";
      case "high": return "secondary";
      default: return "outline";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5" />
          Priority Cases
        </CardTitle>
      </CardHeader>
      <CardContent>
        {priorityCases.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <Clock className="h-12 w-12 mx-auto mb-4 text-blue-500" />
            <p>No priority cases at this time</p>
            <p className="text-sm mt-2">All urgent cases are being handled</p>
          </div>
        ) : (
          <div className="space-y-3">
            {priorityCases.map((surgicalCase: any) => (
              <div key={surgicalCase.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${getUrgencyColor(surgicalCase.urgency)}`} />
                  <div>
                    <h4 className="font-semibold text-sm" data-testid={`text-case-patient-${surgicalCase.id}`}>
                      {surgicalCase.patientName}
                    </h4>
                    <p className="text-xs text-muted-foreground" data-testid={`text-case-procedure-${surgicalCase.id}`}>
                      {surgicalCase.procedureType}
                    </p>
                    {surgicalCase.scheduledTime && (
                      <p className="text-xs text-muted-foreground">
                        <Clock className="inline h-3 w-3 mr-1" />
                        {new Date(surgicalCase.scheduledTime).toLocaleTimeString()}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="text-right flex items-center gap-2">
                  <Badge variant={getUrgencyVariant(surgicalCase.urgency)}>
                    {surgicalCase.urgency}
                  </Badge>
                  {onViewCase && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onViewCase(surgicalCase.id)}
                      data-testid={`button-view-case-${surgicalCase.id}`}
                    >
                      View
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}