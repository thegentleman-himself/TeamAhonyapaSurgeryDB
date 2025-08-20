import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Activity, 
  Users, 
  Clock, 
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Calendar
} from "lucide-react";

interface DashboardMetrics {
  activeSurgeries: number;
  completedToday: number;
  scheduledToday: number;
  orUtilization: number;
  activeStaff: number;
  totalStaff: number;
  avgCaseLength: number;
  emergencyCases: number;
  delayedCases: number;
  onTimeRate: number;
}

interface LiveORStatus {
  id: string;
  name: string;
  status: 'occupied' | 'available' | 'maintenance' | 'emergency';
  currentCase?: string;
  estimatedCompletion?: string;
  utilization: number;
}

export function RealtimeMetrics() {
  // Real-time metrics query with automatic refetching
  const { data: metrics } = useQuery<DashboardMetrics>({
    queryKey: ['/api/dashboard/metrics'],
    refetchInterval: 30000, // 30 seconds
    retry: 3,
  });

  // Live OR status with more frequent updates
  const { data: orStatus = [] } = useQuery<LiveORStatus[]>({
    queryKey: ['/api/operating-rooms/live-status'],
    refetchInterval: 15000, // 15 seconds
    retry: 3,
  });

  // Mock data fallback for demo
  const fallbackMetrics: DashboardMetrics = {
    activeSurgeries: 6,
    completedToday: 12,
    scheduledToday: 18,
    orUtilization: 78,
    activeStaff: 45,
    totalStaff: 52,
    avgCaseLength: 142,
    emergencyCases: 2,
    delayedCases: 1,
    onTimeRate: 94
  };

  const fallbackORStatus: LiveORStatus[] = [
    {
      id: "or-1",
      name: "OR-1",
      status: "occupied",
      currentCase: "Cardiac Bypass - Dr. Martinez",
      estimatedCompletion: "14:30",
      utilization: 85
    },
    {
      id: "or-2",
      name: "OR-2",
      status: "occupied",
      currentCase: "Neurosurgery - Dr. Chen",
      estimatedCompletion: "16:15",
      utilization: 92
    },
    {
      id: "or-3",
      name: "OR-3",
      status: "available",
      utilization: 45
    },
    {
      id: "or-4",
      name: "OR-4",
      status: "emergency",
      currentCase: "Emergency Trauma",
      estimatedCompletion: "Unknown",
      utilization: 100
    },
    {
      id: "or-5",
      name: "OR-5",
      status: "maintenance",
      utilization: 0
    }
  ];

  const currentMetrics = metrics || fallbackMetrics;
  const currentORStatus = orStatus.length > 0 ? orStatus : fallbackORStatus;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'occupied':
        return 'default';
      case 'available':
        return 'secondary';
      case 'emergency':
        return 'destructive';
      case 'maintenance':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'occupied':
        return <Activity className="h-3 w-3" />;
      case 'available':
        return <CheckCircle className="h-3 w-3" />;
      case 'emergency':
        return <AlertTriangle className="h-3 w-3" />;
      case 'maintenance':
        return <Clock className="h-3 w-3" />;
      default:
        return <Activity className="h-3 w-3" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Surgeries</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {currentMetrics.activeSurgeries}
            </div>
            <p className="text-xs text-muted-foreground">
              {currentMetrics.completedToday} completed today
            </p>
            <Progress value={(currentMetrics.completedToday / currentMetrics.scheduledToday) * 100} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">OR Utilization</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {currentMetrics.orUtilization}%
            </div>
            <p className="text-xs text-muted-foreground">
              Target: 75% utilization
            </p>
            <Progress value={currentMetrics.orUtilization} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Staff on Duty</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {currentMetrics.activeStaff}/{currentMetrics.totalStaff}
            </div>
            <p className="text-xs text-muted-foreground">
              {Math.round((currentMetrics.activeStaff / currentMetrics.totalStaff) * 100)}% staffing level
            </p>
            <Progress value={(currentMetrics.activeStaff / currentMetrics.totalStaff) * 100} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">On-Time Rate</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">
              {currentMetrics.onTimeRate}%
            </div>
            <p className="text-xs text-muted-foreground">
              {currentMetrics.delayedCases} delayed cases
            </p>
            <Progress value={currentMetrics.onTimeRate} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Live OR Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Activity className="h-5 w-5" />
            <span>Live Operating Room Status</span>
            <Badge variant="secondary" className="ml-auto">
              Live
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {currentORStatus.map((or) => (
              <Card key={or.id} className="border-l-4 border-l-blue-500">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-bold">{or.name}</CardTitle>
                    <Badge variant={getStatusColor(or.status)} className="flex items-center space-x-1">
                      {getStatusIcon(or.status)}
                      <span className="capitalize">{or.status}</span>
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {or.currentCase && (
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {or.currentCase}
                      </p>
                      {or.estimatedCompletion && (
                        <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>Est. completion: {or.estimatedCompletion}</span>
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span>Utilization</span>
                      <span className="font-medium">{or.utilization}%</span>
                    </div>
                    <Progress value={or.utilization} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* System Alerts */}
      {currentMetrics.emergencyCases > 0 && (
        <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-red-800 dark:text-red-200">
              <AlertTriangle className="h-5 w-5" />
              <span>Active Alerts</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-red-700 dark:text-red-300">
                <AlertTriangle className="h-4 w-4" />
                <span className="font-medium">
                  {currentMetrics.emergencyCases} emergency case{currentMetrics.emergencyCases > 1 ? 's' : ''} in progress
                </span>
              </div>
              {currentMetrics.delayedCases > 0 && (
                <div className="flex items-center space-x-2 text-yellow-700 dark:text-yellow-300">
                  <Clock className="h-4 w-4" />
                  <span className="font-medium">
                    {currentMetrics.delayedCases} case{currentMetrics.delayedCases > 1 ? 's' : ''} running behind schedule
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}