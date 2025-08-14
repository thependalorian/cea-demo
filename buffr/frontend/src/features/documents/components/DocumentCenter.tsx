import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileText, Upload, Download, Eye, Trash2, Search, Filter, Plus, FileCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useUserDocuments } from '@/services/documents';
import AgreementGenerator from '@/features/documents/components/AgreementGenerator';

export const DocumentCenter: React.FC = () => {
  const { user } = useAuth();
  const userId = user?.id;
  const { data: documents = [] } = useUserDocuments(userId);
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const documentTypes = [
    { id: 'all', label: 'All Documents', count: documents.length },
    { id: 'kyc', label: 'KYC Documents', count: documents.filter((d) => d.document_type === 'kyc').length },
    { id: 'agreement', label: 'Loan Agreements', count: documents.filter((d) => d.document_type === 'agreement').length },
    { id: 'statement', label: 'Statements', count: documents.filter((d) => d.document_type === 'statement').length },
    { id: 'other', label: 'Other', count: documents.filter((d) => d.document_type === 'other').length },
  ];

  const filteredDocuments = documents.filter((doc) => {
    const matchesTab = activeTab === 'all' || doc.document_type === activeTab;
    const matchesSearch =
      searchTerm === '' ||
      (doc.file_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.mime_type || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const getStatusColor = (status?: string | null) => {
    switch (status) {
      case 'verified':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status?: string | null) => {
    switch (status) {
      case 'verified':
        return <FileCheck className="h-4 w-4" />;
      case 'pending':
      case 'rejected':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Document Center</h1>
          <p className="text-slate-600">Manage your documents, agreements, and KYC files</p>
        </div>
        <div className="flex gap-2">
          <Button>
            <Upload className="h-4 w-4 mr-2" />
            Upload Document
          </Button>
          <AgreementGenerator />
        </div>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
              <Input
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Document Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          {documentTypes.map((type) => (
            <TabsTrigger key={type.id} value={type.id} className="flex items-center gap-2">
              {type.label}
              <Badge variant="secondary" className="ml-1">
                {type.count}
              </Badge>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {filteredDocuments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDocuments.map((document) => (
                <Card key={document.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <FileText className="h-5 w-5 text-slate-600" />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium truncate">{document.file_name}</h3>
                          <p className="text-sm text-slate-500">{document.mime_type}</p>
                        </div>
                      </div>
                      <Badge className={getStatusColor(document.verification_status)}>
                        {getStatusIcon(document.verification_status)}
                        <span className="ml-1 capitalize">{document.verification_status || 'unverified'}</span>
                      </Badge>
                    </div>
                    
                    <div className="text-xs text-slate-500 mb-3">
                      <p>Uploaded: {new Date(document.created_at).toLocaleDateString()}</p>
                      <p>Size: {Math.round((document.file_size || 0) / 1024)} KB</p>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="flex-1">
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      <Button size="sm" variant="outline">
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <FileText className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No documents found</h3>
                <p className="text-slate-600 mb-4">
                  {searchTerm ? 'Try adjusting your search terms' : 'Upload your first document to get started'}
                </p>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Upload Document
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DocumentCenter;