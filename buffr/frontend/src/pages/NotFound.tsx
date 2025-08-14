import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { BuffrButton } from "@/components/ui/buffr-button";
import { BuffrCard, BuffrCardContent } from "@/components/ui/buffr-card";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <>
      <Helmet>
        <title>Page Not Found — Buffr Lend</title>
        <meta name="description" content="The page you're looking for doesn't exist" />
      </Helmet>
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <BuffrCard className="p-8 text-center max-w-md">
          <BuffrCardContent>
            <div className="mb-6">
              <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
              <h2 className="text-2xl font-semibold mb-2">Page Not Found</h2>
              <p className="text-muted-foreground mb-6">
                The page you're looking for doesn't exist or has been moved.
              </p>
            </div>
            <BuffrButton asChild>
              <a href="/">Return to Home</a>
            </BuffrButton>
          </BuffrCardContent>
        </BuffrCard>
      </div>
    </>
  );
};

export default NotFound;
