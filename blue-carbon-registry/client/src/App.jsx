import { Switch, Route, Redirect } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";

import Landing from "@/pages/landing";
import AuditorLogin from "@/pages/auditor-login";
import NgoLogin from "@/pages/ngo-login";
import AuditorDashboard from "@/pages/auditor-dashboard";
import NgoDashboard from "@/pages/ngo-dashboard";
import NotFound from "@/pages/not-found";

function Router() {
  const { user, isAuthenticated, isLoading } = useAuth();

  // Show loading spinner while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Public routes for unauthenticated users
  if (!isAuthenticated || !user) {
    return (
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/auditor-login" component={AuditorLogin} />
        <Route path="/ngo-login" component={NgoLogin} />
        <Route>
          <NotFound />
        </Route>
      </Switch>
    );
  }

  // Authenticated routes
  return (
    <Switch>
      {/* Root path: redirect based on role */}
      <Route path="/">
        {user?.role === "auditor" && <Redirect to="/auditor-dashboard" />}
        {user?.role === "ngo" && <Redirect to="/ngo-dashboard" />}
        {!user?.role && <NotFound />}
      </Route>

      {/* Auditor dashboard */}
      <Route path="/auditor-dashboard">
        {user?.role === "auditor" ? <AuditorDashboard /> : <Redirect to="/" />}
      </Route>

      {/* NGO dashboard */}
      <Route path="/ngo-dashboard">
        {user?.role === "ngo" ? <NgoDashboard /> : <Redirect to="/" />}
      </Route>

      {/* Fallback */}
      <Route>
        <NotFound />
      </Route>
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
