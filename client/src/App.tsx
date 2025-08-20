import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Dashboard from "@/pages/dashboard";
import ScheduleCase from "@/pages/schedule-case";
import ORStatus from "@/pages/or-status";
import TeamManagement from "@/pages/team-management";
import Reports from "@/pages/reports";
import AuditTrail from "@/pages/audit-trail";
import NotFound from "@/pages/not-found";

function Router() {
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
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
