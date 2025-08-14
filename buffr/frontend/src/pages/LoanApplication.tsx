import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import LoanApplicationForm from "@/features/loans/LoanApplicationForm";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import PageSection from "@/components/layout/PageSection";
import CardShell from "@/components/layout/CardShell";

const LoanApplication = () => {
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [loanId, setLoanId] = useState<string | null>(null);

  const handleApplicationComplete = (newLoanId: string) => {
    setLoanId(newLoanId);
    setSubmitted(true);
  };

  return (
    <PageContainer className="py-8">
      <Helmet>
        <title>Apply for a Loan — Buffr Lend</title>
      </Helmet>
      {submitted ? (
        <PageSection>
          <div className="max-w-3xl mx-auto">
          {/* DaisyUI-styled success banner */}
          <div role="alert" className="alert alert-success mb-6">
            <CheckCircle className="h-5 w-5" />
            <div>
              <h3 className="font-semibold">Application Submitted Successfully!</h3>
              <div className="text-sm opacity-90">
                Your loan application (ID: {loanId}) has been received and is being processed. You will be notified once there's an update on your application status.
              </div>
            </div>
          </div>
          
          <div className="space-y-4 text-foreground">
            <h2 className="text-2xl font-bold">What Happens Next?</h2>
            <ol className="list-decimal list-inside space-y-2">
              <li>Our team will review your application within 24 hours.</li>
              <li>We'll verify your employment details with your employer.</li>
              <li>If approved, funds will be disbursed to your account.</li>
              <li>You can track your application status on your dashboard.</li>
            </ol>
            
            <div className="flex justify-center mt-8">
              <Button onClick={() => navigate("/dashboard")} className="px-8 bg-primary text-primary-foreground hover:bg-primary/90">
                Go to Dashboard
              </Button>
            </div>
          </div>
          </div>
        </PageSection>
      ) : (
        <PageSection>
          <div className="text-foreground">
            {/* Stepper */}
            <div className="mb-8">
              <ul className="steps w-full">
                <li className="step step-primary">Eligibility</li>
                <li className="step step-primary">Details</li>
                <li className="step">Documents</li>
                <li className="step">Review</li>
              </ul>
            </div>

            {/* Two-column layout */}
            <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
              <div className="xl:col-span-8">
                <CardShell>
                  <h1 className="text-3xl font-bold mb-6">Apply for a Loan</h1>
                  <LoanApplicationForm onComplete={handleApplicationComplete} />
                </CardShell>
              </div>
              <div className="xl:col-span-4">
                <div className="xl:sticky xl:top-20">
                  <CardShell>
                    <h2 className="text-xl font-semibold mb-4">Checklist</h2>
                    <ul className="space-y-2 text-sm list-disc list-inside">
                      <li>Valid ID (passport or national ID)</li>
                      <li>Recent payslip (last 30 days)</li>
                      <li>Bank statement (last 3 months)</li>
                      <li>Employer details</li>
                    </ul>
                    <div className="divider my-6" />
                    <h3 className="font-semibold mb-2">Tips</h3>
                    <p className="text-muted-foreground text-sm">
                      Ensure your contact info and employer details are accurate to speed up verification. You can save and return to complete later.
                    </p>
                  </CardShell>
                </div>
              </div>
            </div>
          </div>
        </PageSection>
      )}
    </PageContainer>
  );
};

export default LoanApplication;