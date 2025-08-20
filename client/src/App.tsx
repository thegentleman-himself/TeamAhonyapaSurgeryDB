import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ErrorBoundary } from "@/components/error/error-boundary";
import { useAuth } from "@/hooks/useAuth";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import AdminDashboard from "@/pages/admin-dashboard";
import ScheduleCase from "@/pages/schedule-case";
import ORStatus from "@/pages/or-status";
import TeamManagement from "@/pages/team-management";
import Reports from "@/pages/reports";
import AuditTrail from "@/pages/audit-trail";
import PatientPortal from "@/pages/patient-portal";
import NotFound from "@/pages/not-found";
import { Loader2 } from "lucide-react";

function Router() {
  const { user, isLoading, isAuthenticated } = useAuth();

  // Show loading screen while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600" />
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <Login />;
  }

  // Show patient portal for patients
  if (user?.role === 'patient') {
    return <PatientPortal />;
  }

  // Show admin dashboard for admin users
  if (user?.role === 'admin') {
    return (
      <Switch>
        <Route path="/" component={AdminDashboard} />
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/schedule-case" component={ScheduleCase} />
        <Route path="/or-status" component={ORStatus} />
        <Route path="/team-management" component={TeamManagement} />
        <Route path="/reports" component={Reports} />
        <Route path="/audit-trail" component={AuditTrail} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  // Show medical staff interface for other roles
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/schedule-case" component={ScheduleCase} />
      <Route path="/or-status" component={ORStatus} />
      <Route path="/team-management" component={TeamManagement} />
      <Route path="/reports" component={Reports} />
      <Route path="/audit-trail" component={AuditTrail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
