import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, User, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ORStatusPanelProps {
  operatingRooms?: any[];
  onAssignCase?: (roomId: string) => void;
}

export function ORStatusPanel({ operatingRooms = [], onAssignCase }: ORStatusPanelProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "available": return "bg-green-500";
      case "occupied": return "bg-red-500";
      case "preparing": return "bg-yellow-500";
      case "maintenance": return "bg-gray-500";
      default: return "bg-gray-400";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "available": return "Available";
      case "occupied": return "In Surgery";
      case "preparing": return "Preparing";
      case "maintenance": return "Maintenance";
      default: return status;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Operating Room Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {operatingRooms.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-yellow-500" />
            <p>No operating rooms available</p>
            <p className="text-sm mt-2">Check your system configuration</p>
          </div>
        ) : (
          operatingRooms.map((room) => (
            <div key={room.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${getStatusColor(room.status)}`} />
                <div>
                  <h4 className="font-semibold" data-testid={`text-room-name-${room.id}`}>
                    {room.name}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Capacity: {room.capacity || 1}
                  </p>
                  {room.specialtyEquipment && room.specialtyEquipment.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {room.specialtyEquipment.slice(0, 2).map((equipment: string, index: number) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {equipment}
                        </Badge>
                      ))}
                      {room.specialtyEquipment.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{room.specialtyEquipment.length - 2} more
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="text-right">
                <Badge variant={room.status === "available" ? "default" : "secondary"}>
                  {getStatusText(room.status)}
                </Badge>
                {room.currentCase && (
                  <div className="text-sm text-muted-foreground mt-1">
                    <User className="inline h-3 w-3 mr-1" />
                    {room.currentCase.patientName}
                  </div>
                )}
                {room.status === "available" && onAssignCase && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => onAssignCase(room.id)}
                    data-testid={`button-assign-case-${room.id}`}
                  >
                    Assign Case
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}