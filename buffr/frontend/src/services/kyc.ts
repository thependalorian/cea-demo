import { useMutation } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useUploadDocument } from '@/services/documents';

/**
 * KYC Service
 * Provides a thin wrapper over the generic documents upload service
 * so KYC UI can call uploadKYCDocument(file, docType) and get progress state.
 */
export const useKYC = () => {
  const { user } = useAuth();
  const upload = useUploadDocument();

  const uploadKYCDocument = (file: File, kycDocType: string) => {
    if (!user?.id) throw new Error('User not authenticated');
    // Namespace KYC docs by type for easier filtering
    return upload.mutate({ file, userId: user.id, documentType: `kyc:${kycDocType}` });
  };

  return {
    uploadKYCDocument,
    isUploading: upload.isPending,
  };
};


