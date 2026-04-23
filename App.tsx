import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Categories from "./pages/Categories";
import PlacementTest from "./pages/PlacementTest";
import Challenge from "./pages/Challenge";
import ChallengeResult from "./pages/ChallengeResult";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AboutUs from "./pages/AboutUs";
import Contact from "./pages/Contact";

import Profile from "./pages/Profile";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import AdaptiveDifficulty from "./pages/AdaptiveDifficulty";
import RealWorldScenarios from "./pages/RealWorldScenarios";
import AIRecommendations from "./pages/AIRecommendations";
import Labs from "./pages/Labs";
import PracticalLab from "./pages/PracticalLab";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/categories" component={Categories} />
      <Route path="/placement/:categoryId" component={PlacementTest} />
      <Route path="/challenge/:categoryId/:level" component={Challenge} />
      <Route path="/result/:attemptId" component={ChallengeResult} />
      <Route path="/profile" component={Profile} />
      <Route path="/dashboard" component={StudentDashboard} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/about" component={AboutUs} />
      <Route path="/contact" component={Contact} />
      <Route path="/verify-email" component={VerifyEmail} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/reset-password" component={ResetPassword} />
      <Route path="/labs" component={Labs} />
      <Route path="/labs/:labId" component={PracticalLab} />
      <Route
        path="/features/adaptive-difficulty"
        component={AdaptiveDifficulty}
      />
      <Route
        path="/features/real-world-scenarios"
        component={RealWorldScenarios}
      />
      <Route
        path="/features/ai-recommendations"
        component={AIRecommendations}
      />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
