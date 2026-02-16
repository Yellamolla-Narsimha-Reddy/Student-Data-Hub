import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Overview from "@/pages/Overview";
import Profile from "@/pages/Profile";
import Subjects from "@/pages/Subjects";
import Marks from "@/pages/Marks";
import Attendance from "@/pages/Attendance";
import Timetable from "@/pages/Timetable";
import Tasks from "@/pages/Tasks";
import Announcements from "@/pages/Announcements";
import { useAuth } from "@/hooks/use-auth";

function HomeGate() {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <Landing />;
  return isAuthenticated ? <Overview /> : <Landing />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomeGate} />
      <Route path="/profile" component={Profile} />
      <Route path="/subjects" component={Subjects} />
      <Route path="/marks" component={Marks} />
      <Route path="/attendance" component={Attendance} />
      <Route path="/timetable" component={Timetable} />
      <Route path="/tasks" component={Tasks} />
      <Route path="/announcements" component={Announcements} />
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
