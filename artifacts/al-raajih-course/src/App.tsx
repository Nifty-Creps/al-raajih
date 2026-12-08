import { type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ErrorBoundary } from "@/components/error-boundary";
import { AuthProvider, useAppAuth } from "@/hooks/auth-context";
import { LearnerArea } from "@/components/course-aware/CourseAware";
import TeacherStudio from "@/components/teacher-studio/TeacherMaterials";
import AdminPortal from "@/components/admin/AdminPortal";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  getGetPortalAccessQueryKey,
  useGetPortalAccess,
  type CourseUser,
} from "@workspace/api-client-react";
import CoursePage from "@/pages/course";
import CourseHubPage from "@/pages/course-hub";
import CourseAnnouncement from "@/pages/course-announcement";
import TrackSelectionPage, { ArabicComingSoonPage } from "@/pages/track-selection";
import InstituteHomePage from "@/pages/institute-home-angled";
import { AboutPage, ContactPage, PlansPage, RoadmapPage } from "@/pages/institute-pages";
import NotFound from "@/pages/not-found";
import { Redirect, Route, Switch, useLocation, Router as WouterRouter } from "wouter";
import {
  ForgotPasswordPage,
  ResetPasswordPage,
  SignInPage,
  SignUpPage,
  VerifyEmailPage,
} from "@/components/auth/AuthPages";
import "@/styles/auth.css";
import "@/styles/auth-gold.css";

const queryClient = new QueryClient();
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function HomeRedirect() {
  const { user, isLoading } = useAppAuth();
  if (user) return <Redirect to="/portal" />;
  if (isLoading) return <div className="course-auth-loading">Checking your account…</div>;
  return <InstituteHomePage />;
}

function PortalSpace({ expectedDestination }: { expectedDestination?: "/learn" | "/teacher" | "/admin" }) {
  const { user, isLoading: isAuthLoading } = useAppAuth();
  const [location] = useLocation();
  const { data, isLoading, error, refetch } = useGetPortalAccess({
    query: {
      queryKey: getGetPortalAccessQueryKey(),
      enabled: !!user,
      retry: false,
    },
  });

  if (isAuthLoading) return <div className="course-auth-loading">Checking your account…</div>;
  if (!user) return <Redirect to={`/sign-in?returnTo=${encodeURIComponent(location)}`} />;
  if (isLoading) return <div className="course-auth-loading">Opening your portal…</div>;
  if (error) {
    return (
      <div className="course-auth-loading">
        <h1>Your portal</h1>
        <p role="alert">{error.message}</p>
        <button onClick={() => void refetch()}>Try again</button>
      </div>
    );
  }
  if (!data) return <div className="course-auth-loading">Your portal is not available right now.</div>;
  const adminOpeningTeacherStudio = expectedDestination === "/teacher" && user.role === "admin";
  if (!expectedDestination || (expectedDestination !== data.destination && !adminOpeningTeacherStudio)) {
    return <Redirect to={data.destination} />;
  }

  if (adminOpeningTeacherStudio) {
    return <TeacherStudio key={user.id} />;
  }
  if (data.destination === "/admin") {
    return <AdminPortal key={user.id} />;
  }
  if (data.destination === "/teacher") {
    return <TeacherStudio key={user.id} />;
  }
  return <LearnerArea key={user.id} />;
}

function PortalRedirect() {
  return <PortalSpace />;
}

function LearningSpace() {
  return <PortalSpace expectedDestination="/learn" />;
}

function TeacherSpace() {
  return <PortalSpace expectedDestination="/teacher" />;
}

function AdminSpace() {
  return <PortalSpace expectedDestination="/admin" />;
}

function AuthenticatedSignIn() {
  const auth = useAppAuth();
  const [, setLocation] = useLocation();
  const onAuthenticated = async (_user: CourseUser) => {
    const sessionUser = await auth.refresh();
    if (!sessionUser) {
      throw new Error("Your sign-in succeeded, but we could not confirm the session. Please try again.");
    }
    const returnTo = new URLSearchParams(window.location.search).get("returnTo");
    setLocation(returnTo && returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/portal");
  };
  if (auth.isLoading) return <div className="course-auth-loading">Checking your account…</div>;
  if (auth.user) return <Redirect to="/portal" />;
  return <SignInPage onAuthenticated={onAuthenticated} />;
}

function AuthenticatedEmailVerification() {
  const auth = useAppAuth();
  const [, setLocation] = useLocation();
  const onAuthenticated = async (_user: CourseUser) => {
    const sessionUser = await auth.refresh();
    if (!sessionUser) {
      throw new Error("Your email is verified, but we could not confirm the signed-in session. Please sign in.");
    }
    setLocation(sessionUser.role === "admin" ? "/admin" : sessionUser.role === "teacher" ? "/teacher" : "/learn");
  };
  return <VerifyEmailPage onAuthenticated={onAuthenticated} />;
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function AppRoutes() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={HomeRedirect} />
        <Route path="/about" component={AboutPage} />
        <Route path="/roadmap" component={RoadmapPage} />
        <Route path="/plans" component={PlansPage} />
        <Route path="/pricing" component={PlansPage} />
        <Route path="/contact" component={ContactPage} />
        <Route path="/study" component={TrackSelectionPage} />
        <Route path="/courses/arabic" component={ArabicComingSoonPage} />
        <Route path="/courses" component={CourseHubPage} />
        <Route path="/courses/tuhfatul-atfaal" component={CoursePage} />
        <Route path="/courses/jazariyyah">
          <CourseAnnouncement title="Jazariyyah" teacher="Ustadh Abdul-Rahman" slug="jazariyyah" accent="jazariyyah" />
        </Route>
        <Route path="/courses/shatibiyya-durrah">
          <CourseAnnouncement title="Shatibiyya + Durrah" teacher="Shaykh Yusuf" slug="shatibiyya-durrah" accent="shatibiyya" />
        </Route>
        <Route path="/portal" component={PortalRedirect} />
        <Route path="/sign-in" component={AuthenticatedSignIn} />
        <Route path="/sign-up" component={SignUpPage} />
        <Route path="/verify-email" component={AuthenticatedEmailVerification} />
        <Route path="/forgot-password" component={ForgotPasswordPage} />
        <Route path="/reset-password" component={ResetPasswordPage} />
        <Route path="/learn" component={LearningSpace} />
        <Route path="/learn/:courseId" component={LearningSpace} />
        <Route path="/teacher" component={TeacherSpace} />
        <Route path="/admin" component={AdminSpace} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={basePath}>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;