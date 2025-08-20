import { Sidebar } from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Hospital, Clock, Users, Settings } from "lucide-react";

const getStatusColor = (status: string) => {
  switch (status) {
    case "occupied":
    case "in_progress":
      return "bg-success-green";
    case "preparing":
      return "bg-warning-orange";
    case "available":
      return "bg-gray-400";
    case "maintenance":
      return "bg-blue-500";
    default:
      return "bg-gray-400";
  }
};

const getStatusBadgeVariant = (status: string) => {
  switch (status) {
    case "occupied":
    case "in_progress":
      return "default";
    case "preparing":
      return "secondary";
    case "available":
      return "outline";
    case "maintenance":
      return "destructive";
    default:
      return "outline";
  }
};

export default function ORStatus() {
  const { data: rooms, isLoading } = useQuery({
    queryKey: ["/api/operating-rooms"],
    refetchInterval: 30000, // Refresh every 30 seconds for real-time updates
  });

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Operating Room Status</h1>
                <p className="text-gray-600 mt-2">Real-time monitoring of all operating rooms</p>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Live</span>
                <div className="w-2 h-2 bg-success-green rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              {rooms?.map((room: any) => (
                <Card key={room.id} className="border-l-4" style={{ borderLeftColor: `var(--${getStatusColor(room.status).replace('bg-', '')})` }}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2" data-testid={`or-name-${room.id}`}>
                        <div className={`w-12 h-12 ${getStatusColor(room.status)} rounded-lg flex items-center justify-center`}>
                          <Hospital className="text-white h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{room.name}</h3>
                          <Badge variant={getStatusBadgeVariant(room.status)} data-testid={`status-${room.id}`}>
                            {room.status.charAt(0).toUpperCase() + room.status.slice(1)}
                          </Badge>
                        </div>
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Current Case Information */}
                    {room.currentCase ? (
                      <div className="space-y-3">
                        <div>
                          <h4 className="font-medium text-gray-900" data-testid={`current-case-${room.id}`}>
                            {room.currentCase.procedureType.charAt(0).toUpperCase() + room.currentCase.procedureType.slice(1)} Surgery
                          </h4>
                          <p className="text-sm text-gray-600" data-testid={`surgeon-${room.id}`}>
                            {room.currentCase.surgeon.name}
                          </p>
                          <p className="text-sm text-gray-600" data-testid={`patient-${room.id}`}>
                            Patient: {room.currentCase.patientName}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <Clock className="h-3 w-3" />
                          <span data-testid={`duration-${room.id}`}>
                            Est. {room.currentCase.estimatedDuration} minutes
                          </span>
                        </div>
                        {room.currentCase.scheduledTime && (
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <Clock className="h-3 w-3" />
                            <span data-testid={`scheduled-time-${room.id}`}>
                              Scheduled: {new Date(room.currentCase.scheduledTime).toLocaleTimeString()}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-xs">
                          <Badge 
                            variant={room.currentCase.urgency === "critical" ? "destructive" : 
                                   room.currentCase.urgency === "urgent" ? "secondary" : "outline"}
                            data-testid={`urgency-${room.id}`}
                          >
                            {room.currentCase.urgency.charAt(0).toUpperCase() + room.currentCase.urgency.slice(1)}
                          </Badge>
                        </div>
                      </div>
                    ) : room.status === "available" ? (
                      <div className="text-center py-4">
                        <p className="text-gray-600" data-testid={`available-message-${room.id}`}>
                          Available for scheduling
                        </p>
                      </div>
                    ) : room.status === "maintenance" ? (
                      <div className="text-center py-4">
                        <Settings className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                        <p className="text-gray-600" data-testid={`maintenance-message-${room.id}`}>
                          Equipment maintenance in progress
                        </p>
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-gray-600" data-testid={`preparing-message-${room.id}`}>
                          Preparing for next case
                        </p>
                      </div>
                    )}

                    {/* Equipment Information */}
                    <div className="border-t pt-3">
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Equipment</h5>
                      <div className="flex flex-wrap gap-1">
                        {room.specialtyEquipment?.map((equipment: string, index: number) => (
                          <Badge key={index} variant="outline" className="text-xs" data-testid={`equipment-${room.id}-${index}`}>
                            {equipment}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Team Information */}
                    {room.currentCase?.team && room.currentCase.team.length > 0 && (
                      <div className="border-t pt-3">
                        <h5 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          Surgical Team
                        </h5>
                        <div className="space-y-1">
                          {room.currentCase.team.map((member: any, index: number) => (
                            <div key={index} className="flex justify-between text-xs" data-testid={`team-member-${room.id}-${index}`}>
                              <span>{member.user.name}</span>
                              <span className="text-gray-500">{member.role}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="border-t pt-3 flex gap-2">
                      {room.status === "available" && (
                        <Button size="sm" className="flex-1" data-testid={`schedule-button-${room.id}`}>
                          Schedule Case
                        </Button>
                      )}
                      {room.currentCase && (
                        <Button size="sm" variant="outline" className="flex-1" data-testid={`view-details-${room.id}`}>
                          View Details
                        </Button>
                      )}
                      {room.status === "maintenance" && (
                        <Button size="sm" variant="outline" className="flex-1" data-testid={`maintenance-status-${room.id}`}>
                          Maintenance Status
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Summary Statistics */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>OR Utilization Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-success-green" data-testid="occupied-count">
                    {rooms?.filter((r: any) => r.status === "occupied").length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Occupied</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-warning-orange" data-testid="preparing-count">
                    {rooms?.filter((r: any) => r.status === "preparing").length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Preparing</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-600" data-testid="available-count">
                    {rooms?.filter((r: any) => r.status === "available").length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Available</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600" data-testid="maintenance-count">
                    {rooms?.filter((r: any) => r.status === "maintenance").length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Maintenance</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
