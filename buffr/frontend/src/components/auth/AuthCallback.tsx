import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Loader } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth'; // Import useAuth

/**
 * Component to handle OAuth callback redirects
 * This component processes the OAuth callback from providers like Google
 */
export const AuthCallback = () => {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const { user, loading } = useAuth(); // Get user and loading from useAuth

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        console.log('Auth callback handling started');
        
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const queryParams = new URLSearchParams(window.location.search);
        
        const errorParam = hashParams.get('error') || queryParams.get('error');
        if (errorParam) {
          console.error('Error parameter found in URL:', errorParam);
          setError(errorParam);
          return;
        }

        const code = queryParams.get('code');
        if (code) {
          console.log('Auth code found in URL, exchanging for session');
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) {
            console.error('Error exchanging code for session:', exchangeError);
            throw exchangeError;
          }
          // Do NOT navigate here directly. Let useAuth handle it.
        } else {
          // If no code, just try to get session (e.g., for refresh)
          const { data: { session }, error: getSessionError } = await supabase.auth.getSession();
          if (getSessionError) {
            console.error('Error getting session:', getSessionError);
            throw getSessionError;
          }
          // If session exists, useAuth will update and ProtectedRoute will handle.
          // If no session, useAuth will keep user null, and ProtectedRoute will redirect to login.
        }
      } catch (err) {
        console.error('Error during auth callback:', err);
        setError('Authentication failed. Please try again.');
      }
    };

    // Only run this effect once to process the callback URL
    handleAuthCallback();
  }, []); // Empty dependency array to run only on mount

  // This useEffect will react to changes in the user/loading state from useAuth
  useEffect(() => {
    if (!loading) { // Once authentication state has settled
      if (user) {
        console.log('AuthCallback: User is authenticated, navigating to dashboard');
        navigate('/dashboard', { replace: true }); // Use replace to prevent back button issues
      } else {
        console.log('AuthCallback: User is not authenticated, navigating to login');
        navigate('/login', { replace: true });
      }
    }
  }, [user, loading, navigate]); // Dependencies: user, loading, navigate

  return (
    <div className="flex min-h-screen items-center justify-center">
      {error ? (
        <div className="text-center">
          <h2 className="text-xl font-semibold text-red-500 mb-2">Authentication Error</h2>
          <p className="text-gray-600">{error}</p>
          <button 
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            onClick={() => navigate('/login')}
          >
            Return to Login
          </button>
        </div>
      ) : (
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-500" />
          <p className="text-gray-600">Completing authentication...</p>
        </div>
      )}
    </div>
  );
};

export default AuthCallback;
