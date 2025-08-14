import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import KYCDocumentUpload from '@/components/kyc/KYCDocumentUpload';
import KYCVerification from '@/features/admin/KYCVerification';

describe('KYC Workflow', () => {
  test('allows a user to upload documents', () => {
    render(<KYCDocumentUpload />);

    const nationalIdInput = screen.getByLabelText(/National ID/i);
    const payslipInput = screen.getByLabelText(/Latest Payslip/i);
    const bankStatementInput = screen.getByLabelText(/Bank Statement/i);
    const submitButton = screen.getByText(/Submit Documents/i);

    fireEvent.change(nationalIdInput, { target: { files: [new File(['id'], 'id.pdf', { type: 'application/pdf' })] } });
    fireEvent.change(payslipInput, { target: { files: [new File(['payslip'], 'payslip.pdf', { type: 'application/pdf' })] } });
    fireEvent.change(bankStatementInput, { target: { files: [new File(['statement'], 'statement.pdf', { type: 'application/pdf' })] } });

    fireEvent.click(submitButton);

    // Add assertions here to check for successful submission
  });

  test('allows an admin to verify documents', () => {
    render(<KYCVerification />);

    const approveButton = screen.getByText(/Approve/i);
    const rejectButton = screen.getByText(/Reject/i);

    expect(approveButton).toBeInTheDocument();
    expect(rejectButton).toBeInTheDocument();
  });
});
