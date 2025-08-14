import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { Suspense, lazy, useState, useEffect } from "react";
import Login from "./pages/Login";
import { supabase } from "@/lib/supabase";

const Chat = lazy(() => import("./pages/Chat"));
const Admin = lazy(() => import("./pages/Admin"));
const AdminChat = lazy(() => import("./pages/AdminChat"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Profile = lazy(() => import("./pages/Profile"));
import { AuthCallback } from "./components/auth/AuthCallback";
import { ThemeProvider } from "@/components/theme-provider";
import { OnsenProvider } from "@/components/ui/onsen-provider";
const LoanPage = lazy(() => import("./pages/LoanPage"));
const LoanApplication = lazy(() => import("./pages/LoanApplication"));
const LoanHistory = lazy(() => import("./pages/LoanHistory"));
const LoanDetails = lazy(() => import("./pages/LoanDetails"));
const Payments = lazy(() => import("./pages/Payments"));
const Support = lazy(() => import("./pages/Support"));
const KYCVerification = lazy(() => import("./pages/KYCVerification"));

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      // Only toast for background refetches to avoid blocking initial loads
      if (query?.state?.data !== undefined) {
        console.error("Query error:", error);
      }
    },
  }),
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => failureCount < 2,
      refetchOnWindowFocus: false,
      staleTime: 60_000,
    },
  },
});

// Buffr Brand Loading Component
const BuffrLoadingSpinner = ({ message = "Loading..." }: { message?: string }) => (
  <div className="flex min-h-screen items-center justify-center bg-background">
    <div className="text-center">
      <div className="buffr-loading w-16 h-16 rounded-full mx-auto mb-4"></div>
      <p className="text-muted-foreground font-medium">{message}</p>
    </div>
  </div>
);

// Protected route component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  
  // Show loading state
  if (loading) {
    return <BuffrLoadingSpinner message="Authenticating..." />;
  }
  
  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  return <>{children}</>;
};

type UserProfile = {
  is_admin?: boolean;
};

// Admin-only route component
const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  
  useEffect(() => {
    const checkAdminAccess = async () => {
      if (!user) return;
      
      try {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
          
        if (error) {
          console.error('Error fetching user profile:', error);
        } else {
          setUserProfile(profile);
        }
      } catch (error) {
        console.error('Error in checkAdminAccess:', error);
      } finally {
        setProfileLoading(false);
      }
    };
    
    checkAdminAccess();
  }, [user]);
  
  // Show loading state
  if (loading || profileLoading) {
    return <BuffrLoadingSpinner message="Checking admin access..." />;
  }
  
  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  // Redirect to dashboard if not admin
  if (!userProfile?.is_admin) {
    return <Navigate to="/dashboard" />;
  }
  
  return <>{children}</>;
};

import MarketingLayout from "./components/layout/MarketingLayout";
import AuthLayout from "./components/layout/AuthLayout";
import DashboardLayout from "./components/layout/DashboardLayout";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/"
        element={<MarketingLayout><LandingPage /></MarketingLayout>}
      />
      <Route
        path="/login"
        element={
          <AuthLayout>
            {user ? <Navigate to="/dashboard" /> : <Login />}
          </AuthLayout>
        }
      />

      {/* Protected User Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Suspense fallback={<BuffrLoadingSpinner message="Loading profile..." />}>
                <Profile />
              </Suspense>
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/loans"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Suspense fallback={<BuffrLoadingSpinner message="Loading loan application..." />}>
                <LoanPage />
              </Suspense>
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/loan-application"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Suspense fallback={<BuffrLoadingSpinner message="Loading loan application..." />}>
                <LoanApplication />
              </Suspense>
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/loan-history"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Suspense fallback={<BuffrLoadingSpinner message="Loading loan history..." />}>
                <LoanHistory />
              </Suspense>
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/loan-details/:loanId"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Suspense fallback={<BuffrLoadingSpinner message="Loading loan details..." />}>
                <LoanDetails />
              </Suspense>
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/payments"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Suspense fallback={<BuffrLoadingSpinner message="Loading payments..." />}>
                <Payments />
              </Suspense>
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/support"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Suspense fallback={<BuffrLoadingSpinner message="Loading support..." />}>
                <Support />
              </Suspense>
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/kyc"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Suspense fallback={<BuffrLoadingSpinner message="Loading KYC verification..." />}>
                <KYCVerification />
              </Suspense>
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/chat"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Suspense fallback={<BuffrLoadingSpinner message="Loading AI assistant..." />}>
                <Chat />
              </Suspense>
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Admin Routes - Consolidated into single Admin component */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <Suspense fallback={<BuffrLoadingSpinner message="Loading admin dashboard..." />}>
              <Admin />
            </Suspense>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/chat"
        element={
          <AdminRoute>
            <DashboardLayout>
              <Suspense fallback={<BuffrLoadingSpinner message="Loading admin AI assistant..." />}>
                <AdminChat />
              </Suspense>
            </DashboardLayout>
          </AdminRoute>
        }
      />

      {/* OAuth callback route for handling authentication redirects */}
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="*" element={<Suspense fallback={<BuffrLoadingSpinner message="Loading page..." />}><NotFound /></Suspense>} />
    </Routes>
  );
};

const App = () => (
  <OnsenProvider>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </OnsenProvider>
);

export default App;