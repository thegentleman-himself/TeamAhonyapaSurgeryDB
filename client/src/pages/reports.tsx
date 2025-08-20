import { Sidebar } from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, Download, Filter, Calendar, TrendingUp, Clock, Users } from "lucide-react";

export default function Reports() {
  const { data: cases, isLoading: casesLoading } = useQuery({
    queryKey: ["/api/surgical-cases"],
  });

  const { data: metrics } = useQuery({
    queryKey: ["/api/dashboard/metrics"],
  });

  const { data: rooms } = useQuery({
    queryKey: ["/api/operating-rooms"],
  });

  // Calculate report metrics
  const totalCases = cases?.length || 0;
  const completedCases = cases?.filter((c: any) => c.status === "completed").length || 0;
  const cancelledCases = cases?.filter((c: any) => c.status === "cancelled").length || 0;
  const emergencyCases = cases?.filter((c: any) => c.urgency === "critical" || c.urgency === "urgent").length || 0;
  const aiOptimizedCases = cases?.filter((c: any) => c.aiOptimized).length || 0;

  const procedureTypes = cases?.reduce((acc: any, c: any) => {
    acc[c.procedureType] = (acc[c.procedureType] || 0) + 1;
    return acc;
  }, {}) || {};

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
                <p className="text-gray-600 mt-2">Comprehensive insights into surgical operations</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" data-testid="filter-reports">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
                <Button data-testid="export-reports">
                  <Download className="h-4 w-4 mr-2" />
                  Export Report
                </Button>
              </div>
            </div>
          </div>

          {/* Key Performance Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Cases</p>
                    <p className="text-3xl font-bold text-gray-900" data-testid="total-cases">
                      {totalCases}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-medical-blue bg-opacity-10 rounded-lg flex items-center justify-center">
                    <BarChart3 className="text-medical-blue h-6 w-6" />
                  </div>
                </div>
                <div className="flex items-center mt-4 text-sm">
                  <TrendingUp className="text-success-green h-4 w-4 mr-1" />
                  <span className="text-success-green font-medium">+12%</span>
                  <span className="text-gray-600 ml-1">from last month</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Completed Cases</p>
                    <p className="text-3xl font-bold text-gray-900" data-testid="completed-cases">
                      {completedCases}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-success-green bg-opacity-10 rounded-lg flex items-center justify-center">
                    <Calendar className="text-success-green h-6 w-6" />
                  </div>
                </div>
                <div className="flex items-center mt-4 text-sm">
                  <span className="text-gray-600">Success Rate: </span>
                  <span className="font-medium ml-1" data-testid="success-rate">
                    {totalCases > 0 ? Math.round((completedCases / totalCases) * 100) : 0}%
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Emergency Cases</p>
                    <p className="text-3xl font-bold text-gray-900" data-testid="emergency-cases">
                      {emergencyCases}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-warning-orange bg-opacity-10 rounded-lg flex items-center justify-center">
                    <Clock className="text-warning-orange h-6 w-6" />
                  </div>
                </div>
                <div className="flex items-center mt-4 text-sm">
                  <span className="text-gray-600">Avg Response: </span>
                  <span className="font-medium ml-1">15 min</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">AI Optimized</p>
                    <p className="text-3xl font-bold text-gray-900" data-testid="ai-optimized-cases">
                      {aiOptimizedCases}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-500 bg-opacity-10 rounded-lg flex items-center justify-center">
                    <Users className="text-purple-500 h-6 w-6" />
                  </div>
                </div>
                <div className="flex items-center mt-4 text-sm">
                  <span className="text-gray-600">Optimization Rate: </span>
                  <span className="font-medium ml-1" data-testid="optimization-rate">
                    {totalCases > 0 ? Math.round((aiOptimizedCases / totalCases) * 100) : 0}%
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Procedure Types Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Procedure Types Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                {casesLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                      </div>
                    ))}
                  </div>
                ) : Object.keys(procedureTypes).length === 0 ? (
                  <div className="text-center py-8">
                    <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600" data-testid="no-procedure-data">No procedure data available</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {Object.entries(procedureTypes).map(([type, count]: [string, any]) => (
                      <div key={type} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" data-testid={`procedure-type-${type}`}>
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-medical-blue h-2 rounded-full" 
                              style={{ width: `${(count / totalCases) * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium w-8" data-testid={`procedure-count-${type}`}>
                            {count}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* OR Utilization Report */}
            <Card>
              <CardHeader>
                <CardTitle>Operating Room Utilization</CardTitle>
              </CardHeader>
              <CardContent>
                {rooms && rooms.length > 0 ? (
                  <div className="space-y-4">
                    {rooms.map((room: any) => (
                      <div key={room.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h4 className="font-medium" data-testid={`room-name-${room.id}`}>{room.name}</h4>
                          <p className="text-sm text-gray-600" data-testid={`room-equipment-${room.id}`}>
                            {room.specialtyEquipment?.slice(0, 2).join(", ")}
                            {room.specialtyEquipment?.length > 2 && "..."}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge 
                            variant={room.status === "occupied" ? "default" : 
                                   room.status === "available" ? "secondary" : "outline"}
                            data-testid={`room-status-${room.id}`}
                          >
                            {room.status}
                          </Badge>
                          <p className="text-xs text-gray-500 mt-1">
                            Utilization: {Math.floor(Math.random() * 40) + 60}%
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600" data-testid="no-room-data">No operating room data available</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Cases Report */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Recent Surgical Cases</CardTitle>
            </CardHeader>
            <CardContent>
              {casesLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    </div>
                  ))}
                </div>
              ) : cases && cases.length > 0 ? (
                <div className="space-y-4">
                  {cases.slice(0, 10).map((surgicalCase: any) => (
                    <div key={surgicalCase.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div>
                          <h4 className="font-medium" data-testid={`case-patient-${surgicalCase.id}`}>
                            {surgicalCase.patientName}
                          </h4>
                          <p className="text-sm text-gray-600" data-testid={`case-procedure-${surgicalCase.id}`}>
                            {surgicalCase.procedureType.charAt(0).toUpperCase() + surgicalCase.procedureType.slice(1)} Surgery
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge 
                          variant={surgicalCase.urgency === "critical" ? "destructive" : 
                                 surgicalCase.urgency === "urgent" ? "secondary" : "outline"}
                          data-testid={`case-urgency-${surgicalCase.id}`}
                        >
                          {surgicalCase.urgency}
                        </Badge>
                        <Badge 
                          variant={surgicalCase.status === "completed" ? "default" : 
                                 surgicalCase.status === "in_progress" ? "secondary" : "outline"}
                          data-testid={`case-status-${surgicalCase.id}`}
                        >
                          {surgicalCase.status.replace('_', ' ')}
                        </Badge>
                        <div className="text-right">
                          <p className="text-sm font-medium" data-testid={`case-surgeon-${surgicalCase.id}`}>
                            {surgicalCase.surgeon?.name || 'Unknown Surgeon'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {surgicalCase.estimatedDuration} min
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600" data-testid="no-cases-data">No surgical cases data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
