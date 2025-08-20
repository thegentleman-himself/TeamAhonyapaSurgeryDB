import { Sidebar } from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { Users, UserPlus, Calendar, Clock } from "lucide-react";

export default function TeamManagement() {
  const { data: cases, isLoading } = useQuery({
    queryKey: ["/api/surgical-cases"],
  });

  const { data: surgeons } = useQuery({
    queryKey: ["/api/surgeons"],
  });

  const activeCases = cases?.filter((c: any) => c.status === "scheduled" || c.status === "in_progress") || [];

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Surgical Team Management</h1>
            <p className="text-gray-600 mt-2">Manage surgical teams and staff assignments</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Active Surgical Teams */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Active Surgical Teams
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse">
                          <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      ))}
                    </div>
                  ) : activeCases.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600" data-testid="no-active-teams">No active surgical teams at the moment</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {activeCases.map((surgicalCase: any) => (
                        <div key={surgicalCase.id} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <h3 className="font-semibold text-gray-900" data-testid={`case-title-${surgicalCase.id}`}>
                                {surgicalCase.procedureType.charAt(0).toUpperCase() + surgicalCase.procedureType.slice(1)} Surgery
                              </h3>
                              <p className="text-sm text-gray-600" data-testid={`patient-info-${surgicalCase.id}`}>
                                Patient: {surgicalCase.patientName} | {surgicalCase.patientAge} years old
                              </p>
                            </div>
                            <Badge 
                              variant={surgicalCase.status === "in_progress" ? "default" : "secondary"}
                              data-testid={`case-status-${surgicalCase.id}`}
                            >
                              {surgicalCase.status.replace('_', ' ').toUpperCase()}
                            </Badge>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h4 className="text-sm font-medium text-gray-700 mb-2">Lead Surgeon</h4>
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-medical-blue rounded-full flex items-center justify-center">
                                  <span className="text-white text-xs font-medium">
                                    {surgicalCase.surgeon?.name?.charAt(0) || 'S'}
                                  </span>
                                </div>
                                <div>
                                  <p className="font-medium text-sm" data-testid={`surgeon-name-${surgicalCase.id}`}>
                                    {surgicalCase.surgeon?.name || 'Unknown Surgeon'}
                                  </p>
                                  <p className="text-xs text-gray-500" data-testid={`surgeon-specialty-${surgicalCase.id}`}>
                                    {surgicalCase.surgeon?.specialty || 'General Surgery'}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div>
                              <h4 className="text-sm font-medium text-gray-700 mb-2">Surgical Team</h4>
                              {surgicalCase.team && surgicalCase.team.length > 0 ? (
                                <div className="space-y-1">
                                  {surgicalCase.team.map((member: any, index: number) => (
                                    <div key={index} className="flex items-center justify-between text-sm" data-testid={`team-member-${surgicalCase.id}-${index}`}>
                                      <span>{member.user?.name || 'Unknown'}</span>
                                      <Badge variant="outline" className="text-xs">
                                        {member.role}
                                      </Badge>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-sm text-gray-500" data-testid={`no-team-${surgicalCase.id}`}>No team members assigned</p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between mt-4 pt-3 border-t">
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                <span data-testid={`scheduled-time-${surgicalCase.id}`}>
                                  {surgicalCase.scheduledTime 
                                    ? new Date(surgicalCase.scheduledTime).toLocaleDateString()
                                    : 'Not scheduled'
                                  }
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                <span data-testid={`duration-${surgicalCase.id}`}>
                                  {surgicalCase.estimatedDuration} min
                                </span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" data-testid={`manage-team-${surgicalCase.id}`}>
                                <UserPlus className="h-3 w-3 mr-1" />
                                Manage Team
                              </Button>
                              <Button size="sm" data-testid={`view-details-${surgicalCase.id}`}>
                                View Details
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Available Staff */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Available Staff
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {surgeons && surgeons.length > 0 ? (
                    <div className="space-y-3">
                      {surgeons.map((surgeon: any) => (
                        <div key={surgeon.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-medical-blue rounded-full flex items-center justify-center">
                              <span className="text-white text-sm font-medium">
                                {surgeon.name.charAt(0)}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium text-sm" data-testid={`staff-name-${surgeon.id}`}>
                                {surgeon.name}
                              </p>
                              <p className="text-xs text-gray-500" data-testid={`staff-specialty-${surgeon.id}`}>
                                {surgeon.specialty || surgeon.role}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${surgeon.isAvailable ? 'bg-success-green' : 'bg-critical-red'}`}></div>
                            <span className="text-xs text-gray-600" data-testid={`staff-status-${surgeon.id}`}>
                              {surgeon.isAvailable ? 'Available' : 'Busy'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600" data-testid="no-staff">No staff information available</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full" data-testid="add-staff-member">
                    <UserPlus className="h-4 w-4 mr-2" />
                    Add Staff Member
                  </Button>
                  <Button variant="outline" className="w-full" data-testid="view-schedule">
                    <Calendar className="h-4 w-4 mr-2" />
                    View Full Schedule
                  </Button>
                  <Button variant="outline" className="w-full" data-testid="manage-roles">
                    <Users className="h-4 w-4 mr-2" />
                    Manage Roles
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Team Performance Metrics */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Team Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-medical-blue" data-testid="active-teams-count">
                    {activeCases.length}
                  </div>
                  <p className="text-sm text-gray-600">Active Teams</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-success-green" data-testid="available-staff-count">
                    {surgeons?.filter((s: any) => s.isAvailable).length || 0}
                  </div>
                  <p className="text-sm text-gray-600">Available Staff</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-warning-orange" data-testid="average-team-size">
                    {activeCases.length > 0 
                      ? Math.round(activeCases.reduce((acc: number, c: any) => acc + (c.team?.length || 1), 0) / activeCases.length)
                      : 0
                    }
                  </div>
                  <p className="text-sm text-gray-600">Avg Team Size</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600" data-testid="utilization-rate">
                    {surgeons?.length > 0 
                      ? Math.round(((surgeons.length - surgeons.filter((s: any) => s.isAvailable).length) / surgeons.length) * 100)
                      : 0
                    }%
                  </div>
                  <p className="text-sm text-gray-600">Staff Utilization</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
