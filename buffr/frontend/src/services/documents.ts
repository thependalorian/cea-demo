import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { Database } from '@/lib/supabase/database.types';

type Document = Database['public']['Tables']['documents']['Row'];
type DocumentInsert = Database['public']['Tables']['documents']['Insert'];

const DOCUMENTS_BUCKET = 'buffr-documents';

// Get all documents for a user
export const useUserDocuments = (userId: string | undefined) => {
  return useQuery({
    queryKey: ['documents', userId],
    queryFn: async () => {
      if (!userId) return [];
      
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      return data as Document[];
    },
    enabled: !!userId,
  });
};

// Get documents by type for a user
export const useUserDocumentsByType = (userId: string | undefined, documentType: string) => {
  return useQuery({
    queryKey: ['documents', userId, documentType],
    queryFn: async () => {
      if (!userId) return [];
      
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('user_id', userId)
        .eq('document_type', documentType)
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      return data as Document[];
    },
    enabled: !!userId && !!documentType,
  });
};

// Get documents by application or company
export const useDocumentsByContext = ({
  applicationId,
  companyId,
  limit,
}: { applicationId?: string; companyId?: string; limit?: number }) => {
  return useQuery({
    queryKey: ['documents', 'context', { applicationId, companyId, limit }],
    queryFn: async () => {
      let query = supabase.from('documents').select('*').order('created_at', { ascending: false });
      if (applicationId) query = query.eq('application_id', applicationId);
      if (companyId) query = query.eq('company_id', companyId);
      if (limit) query = query.limit(limit);
      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as Document[];
    },
    enabled: !!applicationId || !!companyId,
  });
};

// Generate a signed URL for temporary download
export const useCreateSignedUrl = () => {
  const { toast } = useToast();
  return useMutation({
    mutationFn: async ({ filePath, expiresInSeconds = 60 }: { filePath: string; expiresInSeconds?: number }) => {
      const { data, error } = await supabase.storage
        .from(DOCUMENTS_BUCKET)
        .createSignedUrl(filePath, expiresInSeconds);
      if (error) throw error;
      return data.signedUrl as string;
    },
    onError: (error) => {
      toast({ title: 'Signed URL Error', description: (error as Error).message, variant: 'destructive' });
    },
  });
};

// Update document verification status and notes
export const useUpdateDocumentVerification = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async ({
      id,
      verification_status,
      verification_notes,
      verification_score,
      verified_by,
    }: Partial<Pick<Document, 'id' | 'verification_status' | 'verification_notes' | 'verification_score' | 'verified_by'>>) => {
      if (!id) throw new Error('Document id is required');
      const { data, error } = await supabase
        .from('documents')
        .update({ verification_status, verification_notes, verification_score, verified_by, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as Document;
    },
    onSuccess: (doc) => {
      queryClient.invalidateQueries({ queryKey: ['documents', doc.user_id] });
      queryClient.invalidateQueries({ queryKey: ['documents', 'context'] });
      toast({ title: 'Document Updated', description: 'Verification status updated.' });
    },
    onError: (error) => toast({ title: 'Update Error', description: (error as Error).message, variant: 'destructive' }),
  });
};

// Upload a document
export const useUploadDocument = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async ({ 
      file, 
      userId, 
      documentType 
    }: { 
      file: File; 
      userId: string; 
      documentType: string;
    }) => {
      // 1. Upload file to storage
      const fileExt = file.name.split('.').pop();
      const filePath = `${userId}/${documentType}/${Math.random().toString(36).substring(2)}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from(DOCUMENTS_BUCKET)
        .upload(filePath, file, { upsert: true, contentType: file.type });
        
      if (uploadError) throw uploadError;
      
      // 2. Create document record in the database
      const documentData: DocumentInsert = {
        user_id: userId,
        document_type: documentType,
        file_name: file.name,
        file_path: filePath,
        file_size: file.size,
        mime_type: file.type || undefined,
      };
      
      const { data, error } = await supabase
        .from('documents')
        .insert(documentData)
        .select()
        .single();
        
      if (error) throw error;
      return data as Document;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['documents', data.user_id] });
      queryClient.invalidateQueries({ queryKey: ['documents', data.user_id, data.document_type] });
      toast({
        title: 'Document Uploaded',
        description: 'Your document has been uploaded successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Upload Error',
        description: `Failed to upload document: ${(error as Error).message}`,
        variant: 'destructive',
      });
    },
  });
};

// Delete a document
export const useDeleteDocument = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (document: Document) => {
      // 1. Delete file from storage
      const { error: storageError } = await supabase.storage
        .from(DOCUMENTS_BUCKET)
        .remove([document.file_path]);
        
      if (storageError) throw storageError;
      
      // 2. Delete document record from database
      const { error } = await supabase
        .from('documents')
        .delete()
        .eq('id', document.id);
        
      if (error) throw error;
      return document;
    },
    onSuccess: (document) => {
      queryClient.invalidateQueries({ queryKey: ['documents', document.user_id] });
      queryClient.invalidateQueries({ queryKey: ['documents', document.user_id, document.document_type] });
      toast({
        title: 'Document Deleted',
        description: 'Your document has been deleted successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Delete Error',
        description: `Failed to delete document: ${(error as Error).message}`,
        variant: 'destructive',
      });
    },
  });
};