
import { Helmet } from 'react-helmet-async';
import { AuthForm } from '@/components/auth/AuthForm';

const Login = () => {
  return (
    <>
      <Helmet>
        <title>Sign In — Buffr Lend</title>
        <meta name="description" content="Sign in to your Buffr Lend account to access your loans and financial services" />
      </Helmet>
      <div className="mb-8 text-center">
        <img src="/logo.png" alt="Buffr" className="h-10 w-auto mx-auto mb-2" />
        <p className="text-muted-foreground">Accelerating Financial Inclusion</p>
      </div>
      <AuthForm />
      <div className="mt-6 text-center text-sm">
        <span className="text-muted-foreground mr-2">New to Buffr?</span>
        <a href="/login" className="text-primary hover:underline">Create account</a>
        <span className="text-muted-foreground ml-2">(Sign up available on the sign-in form)</span>
      </div>
    </>
  );
};

export default Login;
