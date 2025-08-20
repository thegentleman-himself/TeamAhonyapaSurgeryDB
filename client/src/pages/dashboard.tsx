import { NavigationHeader } from "@/components/layout/navigation-header";
import { RealtimeMetrics } from "@/components/dashboard/realtime-metrics";
import { SchedulingOptimizer } from "@/components/ai/scheduling-optimizer";
import { ActivityFeed } from "@/components/realtime/activity-feed";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Activity, Calendar, Users, Clock, Bot, TrendingUp, AlertTriangle } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  return (
    <ProtectedRoute allowedRoles={['surgeon', 'admin', 'staff', 'nurse']}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <NavigationHeader />
        
        <div className="p-6 space-y-6">
          {/* Emergency Alert Banner */}
          <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-4 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="h-6 w-6" />
                <div>
                  <h3 className="font-bold">Emergency Response System Active</h3>
                  <p className="text-sm opacity-90">24/7 surgical coordination and rapid response capabilities</p>
                </div>
              </div>
              <Button variant="secondary" size="sm">
                Emergency Protocol
              </Button>
            </div>
          </div>

          {/* Main Dashboard Tabs */}
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview" className="flex items-center space-x-2">
                <Activity className="h-4 w-4" />
                <span>Overview</span>
              </TabsTrigger>
              <TabsTrigger value="scheduling" className="flex items-center space-x-2">
                <Calendar className="h-4 w-4" />
                <span>Scheduling</span>
              </TabsTrigger>
              <TabsTrigger value="ai-optimization" className="flex items-center space-x-2">
                <Bot className="h-4 w-4" />
                <span>AI Optimizer</span>
              </TabsTrigger>
              <TabsTrigger value="analytics" className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4" />
                <span>Analytics</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <RealtimeMetrics />
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <Link href="/schedule-case">
                          <Button className="h-auto p-4 flex flex-col space-y-2 w-full">
                            <Calendar className="h-6 w-6" />
                            <span className="font-semibold">Schedule Surgery</span>
                            <span className="text-sm opacity-80">Add new case</span>
                          </Button>
                        </Link>
                        
                        <Link href="/or-status">
                          <Button variant="outline" className="h-auto p-4 flex flex-col space-y-2 w-full">
                            <Activity className="h-6 w-6" />
                            <span className="font-semibold">OR Status</span>
                            <span className="text-sm opacity-80">Live tracking</span>
                          </Button>
                        </Link>
                        
                        <Link href="/team-management">
                          <Button variant="outline" className="h-auto p-4 flex flex-col space-y-2 w-full">
                            <Users className="h-6 w-6" />
                            <span className="font-semibold">Team Mgmt</span>
                            <span className="text-sm opacity-80">Staff assignment</span>
                          </Button>
                        </Link>
                        
                        <Link href="/reports">
                          <Button variant="outline" className="h-auto p-4 flex flex-col space-y-2 w-full">
                            <TrendingUp className="h-6 w-6" />
                            <span className="font-semibold">Reports</span>
                            <span className="text-sm opacity-80">Analytics</span>
                          </Button>
                        </Link>
                        
                        <Link href="/audit-trail">
                          <Button variant="outline" className="h-auto p-4 flex flex-col space-y-2 w-full">
                            <Clock className="h-6 w-6" />
                            <span className="font-semibold">Audit Trail</span>
                            <span className="text-sm opacity-80">Compliance</span>
                          </Button>
                        </Link>
                        
                        <Button variant="destructive" className="h-auto p-4 flex flex-col space-y-2 w-full">
                          <AlertTriangle className="h-6 w-6" />
                          <span className="font-semibold">Emergency</span>
                          <span className="text-sm opacity-80">Rapid response</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                
                <div>
                  <ActivityFeed />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="scheduling" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Today's Schedule</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {[
                        { time: "08:00", case: "Cardiac Bypass", surgeon: "Dr. Martinez", or: "OR-1", status: "completed" },
                        { time: "10:30", case: "Neurosurgery", surgeon: "Dr. Chen", or: "OR-2", status: "in-progress" },
                        { time: "14:00", case: "Orthopedic", surgeon: "Dr. Williams", or: "OR-3", status: "scheduled" },
                        { time: "16:30", case: "General Surgery", surgeon: "Dr. Johnson", or: "OR-1", status: "scheduled" }
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="text-sm font-medium text-blue-600">{item.time}</div>
                            <div>
                              <p className="font-medium">{item.case}</p>
                              <p className="text-sm text-muted-foreground">{item.surgeon} • {item.or}</p>
                            </div>
                          </div>
                          <div className={`px-2 py-1 rounded text-xs font-medium ${
                            item.status === 'completed' ? 'bg-green-100 text-green-800' :
                            item.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {item.status.replace('-', ' ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Upcoming Cases</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8 text-muted-foreground">
                      <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p className="font-medium">Tomorrow's Schedule</p>
                      <p className="text-sm">8 cases scheduled</p>
                      <Button variant="outline" className="mt-4" size="sm">
                        View Full Schedule
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="ai-optimization" className="space-y-6">
              <SchedulingOptimizer />
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Performance Metrics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">OR Efficiency</span>
                          <span className="text-sm font-bold">87%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-green-600 h-2 rounded-full" style={{width: '87%'}}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">Patient Satisfaction</span>
                          <span className="text-sm font-bold">94%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-600 h-2 rounded-full" style={{width: '94%'}}></div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Monthly Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm">Total Surgeries</span>
                        <span className="font-bold">384</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Success Rate</span>
                        <span className="font-bold text-green-600">98.7%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Avg. Duration</span>
                        <span className="font-bold">2h 24m</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Cost Efficiency</span>
                        <span className="font-bold text-blue-600">+12%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </ProtectedRoute>
  );
}