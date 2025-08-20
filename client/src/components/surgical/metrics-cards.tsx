import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Activity, PieChart, AlertTriangle, Bot, TrendingUp } from "lucide-react";

export function MetricsCards() {
  const { data: metrics, isLoading } = useQuery({
    queryKey: ["/api/dashboard/metrics"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-3 bg-gray-200 rounded w-3/4"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const metricsData = metrics || {
    activeCases: 0,
    orUtilization: 0,
    emergencyCases: 0,
    aiOptimization: 0,
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card className="bg-surface rounded-xl shadow-sm border border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Cases</p>
              <p className="text-3xl font-bold text-gray-900" data-testid="metric-active-cases">
                {metricsData.activeCases}
              </p>
            </div>
            <div className="w-12 h-12 bg-medical-blue bg-opacity-10 rounded-lg flex items-center justify-center">
              <Activity className="text-medical-blue h-6 w-6" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <TrendingUp className="text-success-green h-4 w-4 mr-1" />
            <span className="text-success-green font-medium">+2</span>
            <span className="text-gray-600 ml-1">from yesterday</span>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-surface rounded-xl shadow-sm border border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">OR Utilization</p>
              <p className="text-3xl font-bold text-gray-900" data-testid="metric-or-utilization">
                {metricsData.orUtilization}%
              </p>
            </div>
            <div className="w-12 h-12 bg-success-green bg-opacity-10 rounded-lg flex items-center justify-center">
              <PieChart className="text-success-green h-6 w-6" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <TrendingUp className="text-success-green h-4 w-4 mr-1" />
            <span className="text-success-green font-medium">+5%</span>
            <span className="text-gray-600 ml-1">efficiency increase</span>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-surface rounded-xl shadow-sm border border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Emergency Cases</p>
              <p className="text-3xl font-bold text-gray-900" data-testid="metric-emergency-cases">
                {metricsData.emergencyCases}
              </p>
            </div>
            <div className="w-12 h-12 bg-warning-orange bg-opacity-10 rounded-lg flex items-center justify-center">
              <AlertTriangle className="text-warning-orange h-6 w-6" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <span className="text-gray-600">Avg wait: 15 min</span>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-surface rounded-xl shadow-sm border border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">AI Optimization</p>
              <p className="text-3xl font-bold text-gray-900" data-testid="metric-ai-optimization">
                {metricsData.aiOptimization}%
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-500 bg-opacity-10 rounded-lg flex items-center justify-center">
              <Bot className="text-purple-500 h-6 w-6" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <Bot className="text-purple-500 h-4 w-4 mr-1" />
            <span className="text-gray-600">Schedule accuracy</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
