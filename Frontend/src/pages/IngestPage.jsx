import React, { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { 
  Upload, 
  FileText, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Loader2,
  File,
  FileType,
  AlertCircle
} from 'lucide-react';
import { ingestAPI } from '../api/apiClient';

function IngestPage() {
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState(null); // 'success' | 'error' | null
  const [loading, setLoading] = useState(true);

  // Fetch documents on mount
  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await ingestAPI.getDocuments();
      setDocuments(response.documents || []);
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle file drop
  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setUploading(true);
    setUploadProgress(0);
    setUploadStatus(null);

    try {
      await ingestAPI.uploadDocument(file, (progress) => {
        setUploadProgress(progress);
      });
      
      setUploadStatus('success');
      fetchDocuments(); // Refresh list
      
      setTimeout(() => setUploadStatus(null), 3000);
    } catch (error) {
      console.error('Upload failed:', error);
      setUploadStatus('error');
    } finally {
      setUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/markdown': ['.md'],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: false,
  });

  // Delete document
  const handleDelete = async (documentId) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      await ingestAPI.deleteDocument(documentId);
      setDocuments((prev) => prev.filter((doc) => doc.id !== documentId));
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  // Get file icon
  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf':
        return <FileType className="text-red-400" size={24} />;
      case 'docx':
        return <FileText className="text-blue-400" size={24} />;
      case 'txt':
      case 'md':
        return <File className="text-gray-400" size={24} />;
      default:
        return <File className="text-gray-400" size={24} />;
    }
  };

  // Format file size
  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">Document Management</h1>
          <p className="text-gray-400">
            Upload documents to enhance AI responses with your knowledge base.
          </p>
        </div>

        {/* Upload Area */}
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer
            transition-all duration-200 mb-8
            ${isDragActive 
              ? 'border-blue-500 bg-blue-500/10' 
              : 'border-gray-600 hover:border-gray-500 bg-gray-800/50'
            }
            ${uploading ? 'pointer-events-none opacity-50' : ''}
          `}
        >
          <input {...getInputProps()} />
          
          {uploading ? (
            <div className="space-y-4">
              <Loader2 className="w-12 h-12 text-blue-500 mx-auto animate-spin" />
              <div className="w-full max-w-xs mx-auto">
                <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-sm text-gray-400 mt-2">
                  Uploading... {uploadProgress}%
                </p>
              </div>
            </div>
          ) : uploadStatus === 'success' ? (
            <div className="space-y-2">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
              <p className="text-green-400 font-medium">Upload successful!</p>
            </div>
          ) : uploadStatus === 'error' ? (
            <div className="space-y-2">
              <XCircle className="w-12 h-12 text-red-500 mx-auto" />
              <p className="text-red-400 font-medium">Upload failed. Please try again.</p>
            </div>
          ) : (
            <>
              <Upload className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <p className="text-white font-medium mb-2">
                {isDragActive ? 'Drop your file here' : 'Drag & drop your document'}
              </p>
              <p className="text-gray-400 text-sm mb-4">
                or click to browse
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {['PDF', 'TXT', 'DOCX', 'MD'].map((format) => (
                  <span 
                    key={format}
                    className="px-3 py-1 bg-gray-700 text-gray-300 text-xs rounded-full"
                  >
                    .{format.toLowerCase()}
                  </span>
                ))}
              </div>
              <p className="text-gray-500 text-xs mt-4">Maximum file size: 10MB</p>
            </>
          )}
        </div>

        {/* Documents List */}
        <div className="bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-700">
            <h2 className="text-lg font-semibold text-white">
              Uploaded Documents ({documents.length})
            </h2>
          </div>

          {loading ? (
            <div className="p-8 text-center">
              <Loader2 className="w-8 h-8 text-gray-500 mx-auto animate-spin" />
            </div>
          ) : documents.length === 0 ? (
            <div className="p-8 text-center">
              <AlertCircle className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No documents uploaded yet</p>
              <p className="text-gray-500 text-sm">
                Upload documents to enable RAG-powered responses
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-700">
              {documents.map((doc) => (
                <div 
                  key={doc.id}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-gray-700/50 transition-colors"
                >
                  {/* Icon */}
                  <div className="flex-shrink-0">
                    {getFileIcon(doc.filename)}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate">
                      {doc.filename}
                    </p>
                    <div className="flex items-center gap-3 text-sm text-gray-400">
                      <span>{formatSize(doc.size)}</span>
                      <span>•</span>
                      <span>{doc.chunks} chunks</span>
                      <span>•</span>
                      <span>{formatDate(doc.createdAt)}</span>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="flex-shrink-0">
                    <span className={`
                      px-3 py-1 rounded-full text-xs font-medium
                      ${doc.status === 'processed' 
                        ? 'bg-green-500/20 text-green-400' 
                        : doc.status === 'processing'
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-red-500/20 text-red-400'
                      }
                    `}>
                      {doc.status}
                    </span>
                  </div>

                  {/* Delete */}
                  <button
                    onClick={() => handleDelete(doc.id)}
                    className="flex-shrink-0 p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
          <div className="flex gap-3">
            <AlertCircle className="text-blue-400 flex-shrink-0" size={20} />
            <div>
              <p className="text-blue-400 font-medium">How RAG Works</p>
              <p className="text-gray-400 text-sm mt-1">
                When you upload documents, they are chunked and converted to embeddings.
                During chat, relevant chunks are retrieved to provide context-aware responses.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default IngestPage;