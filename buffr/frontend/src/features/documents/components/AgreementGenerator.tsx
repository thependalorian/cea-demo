import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  FileText, 
  Download, 
  Printer, 
  Share, 
  Building,
  CreditCard,
  Shield,
  User
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface LoanAgreementData {
  serialNumber: string;
  agreementDate: string;
  borrowerInfo: {
    fullName: string;
    idNumber: string;
    cellphone: string;
    email: string;
    bankDetails: {
      bankName: string;
      branchName: string;
      branchCode: string;
      accountNumber: string;
      accountType: string;
    };
  };
  loanTerms: {
    loanAdvanced: number;
    namfisaLevy: number;
    stampDuty: number;
    collectionDisbursementFee: number;
    totalPrincipal: number;
    interest: number;
    totalPayable: number;
    repaymentDueDate: string;
    interestRate: string;
  };
  employerInfo: {
    companyName: string;
    salaryDeductionActive: boolean;
  };
}

const generateSerialNumber = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const seq = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `BF${y}${m}${d}-L${seq}`;
};

export const AgreementGenerator: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [agreementData, setAgreementData] = useState<LoanAgreementData | null>(null);
  const { user } = useAuth();

  const generateAgreement = async () => {
    setIsGenerating(true);
    const mock: LoanAgreementData = {
      serialNumber: generateSerialNumber(),
      agreementDate: new Date().toISOString().split('T')[0],
      borrowerInfo: {
        fullName: user?.user_metadata?.full_name || 'John Doe',
        idNumber: '90042800037',
        cellphone: '+264 81 123 4567',
        email: user?.email || 'john.doe@example.com',
        bankDetails: {
          bankName: 'Standard Bank Namibia',
          branchName: 'Windhoek',
          branchCode: '082372',
          accountNumber: '60001236724',
          accountType: 'Cheque',
        },
      },
      loanTerms: {
        loanAdvanced: 3500,
        namfisaLevy: 35,
        stampDuty: 5,
        collectionDisbursementFee: 15,
        totalPrincipal: 3555,
        interest: 525,
        totalPayable: 4080,
        repaymentDueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        interestRate: '15% once off, applied to Loan Advanced amount',
      },
      employerInfo: {
        companyName: 'NamPower',
        salaryDeductionActive: true,
      },
    };

    setTimeout(() => {
      setAgreementData(mock);
      setIsGenerating(false);
    }, 800);
  };

  const downloadAgreement = () => {
    if (!agreementData) return;
    const element = document.createElement('a');
    const file = new Blob([JSON.stringify(agreementData, null, 2)], { type: 'application/json' });
    element.href = URL.createObjectURL(file);
    element.download = `${agreementData.serialNumber}_agreement.json`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <FileText className="h-4 w-4 mr-2" />
          Generate Agreement
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Loan Agreement Generator
          </DialogTitle>
        </DialogHeader>

        {!agreementData ? (
          <Card>
            <CardContent className="p-8 text-center">
              <FileText className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Generate Loan Agreement</h3>
              <p className="text-slate-600 mb-6">Create a comprehensive loan agreement with all terms and conditions</p>
              <Button onClick={generateAgreement} disabled={isGenerating}>
                {isGenerating ? 'Generating...' : 'Generate Agreement'}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardHeader className="text-center bg-gradient-to-r from-blue-50 to-blue-100">
                <div className="mx-auto mb-4">
                  <img src="/logo.png" alt="Buffr" className="h-8 mx-auto" />
                </div>
                <CardTitle className="text-2xl">BUFFER FINANCIAL SERVICES CC</CardTitle>
                <p className="text-sm text-slate-600">NAMFISA Licensed Microlender</p>
                <Badge className="mx-auto mt-2">Agreement No: {agreementData.serialNumber}</Badge>
              </CardHeader>
            </Card>

            {/* Borrower */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" /> Borrower Information
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-600">Full Name</label>
                  <p className="font-semibold">{agreementData.borrowerInfo.fullName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">ID Number</label>
                  <p className="font-semibold">{agreementData.borrowerInfo.idNumber}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">Phone</label>
                  <p className="font-semibold">{agreementData.borrowerInfo.cellphone}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">Email</label>
                  <p className="font-semibold">{agreementData.borrowerInfo.email}</p>
                </div>
              </CardContent>
            </Card>

            {/* Banking */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" /> Banking Details
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-600">Bank Name</label>
                  <p className="font-semibold">{agreementData.borrowerInfo.bankDetails.bankName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">Branch</label>
                  <p className="font-semibold">{agreementData.borrowerInfo.bankDetails.branchName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">Account Number</label>
                  <p className="font-semibold">{agreementData.borrowerInfo.bankDetails.accountNumber}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">Account Type</label>
                  <p className="font-semibold">{agreementData.borrowerInfo.bankDetails.accountType}</p>
                </div>
              </CardContent>
            </Card>

            {/* Loan Terms */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" /> Loan Terms & Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between"><span>Loan Advanced [1]:</span><span className="font-semibold">N${agreementData.loanTerms.loanAdvanced.toLocaleString()}</span></div>
                  <div className="flex justify-between"><span>NAMFISA Levy [2] (1%):</span><span className="font-semibold">N${agreementData.loanTerms.namfisaLevy.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span>Stamp Duty [3]:</span><span className="font-semibold">N${agreementData.loanTerms.stampDuty.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span>Collection & Disbursement [4]:</span><span className="font-semibold">N${agreementData.loanTerms.collectionDisbursementFee.toFixed(2)}</span></div>
                  <Separator />
                  <div className="flex justify-between font-semibold"><span>Total Principal [1+2+3+4]:</span><span>N${agreementData.loanTerms.totalPrincipal.toFixed(2)}</span></div>
                  <div className="flex justify_between"><span>Interest [5] ({agreementData.loanTerms.interestRate}):</span><span className="font-semibold">N${agreementData.loanTerms.interest.toFixed(2)}</span></div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold text-blue-600"><span>Total Payable:</span><span>N${agreementData.loanTerms.totalPayable.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span>Repayment Due Date:</span><span className="font-semibold">{new Date(agreementData.loanTerms.repaymentDueDate).toLocaleDateString()}</span></div>
                </div>
              </CardContent>
            </Card>

            {/* Employer */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5" /> Employer Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-slate-600">Company Name</label>
                    <p className="font-semibold">{agreementData.employerInfo.companyName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-600">Salary Deduction Status</label>
                    <Badge className={agreementData.employerInfo.salaryDeductionActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      {agreementData.employerInfo.salaryDeductionActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Legal */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" /> Terms & Conditions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 text-sm">
                  <div>
                    <h4 className="font-semibold mb-2">1. Loan Agreement</h4>
                    <p>This agreement is governed by the laws of the Republic of Namibia and NAMFISA regulations.</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">2. Interest Calculation</h4>
                    <p>Interest is calculated at 15% once-off on the loan advanced amount only.</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">3. Repayment</h4>
                    <p>Repayment will be deducted from salary through employer payroll system.</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">4. Default Interest</h4>
                    <p>Default interest of 5% per month will be charged on outstanding amounts.</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">5. Early Settlement</h4>
                    <p>Borrower may settle the loan early with proportional interest calculation.</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-center gap-4 pt-6 border-t">
              <Button onClick={downloadAgreement} className="flex items-center gap-2">
                <Download className="h-4 w-4" /> Download PDF
              </Button>
              <Button variant="outline" className="flex items-center gap-2">
                <Printer className="h-4 w-4" /> Print
              </Button>
              <Button variant="outline" className="flex items-center gap-2">
                <Share className="h-4 w-4" /> Share
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AgreementGenerator;
