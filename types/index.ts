export interface User {
  _id: string;
  email: string;
  name: string;
  role: 'admin' | 'analyst' | 'viewer';
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

export interface UploadJob {
  _id: string;
  jobId: string;
  filename: string;
  originalName: string;
  fileType: 'csv' | 'excel';
  fileSize: number;
  uploadedBy: User;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  totalRecords: number;
  processedRecords: number;
  columnMapping: Record<string, string>;
  validationErrors: Array<{
    row: number;
    field: string;
    error: string;
    value: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionRecord {
  _id: string;
  source: 'system' | 'upload';
  uploadJob?: string;
  transactionId: string;
  amount: number;
  referenceNumber: string;
  date: string;
  additionalData: Record<string, any>;
  status: 'pending' | 'matched' | 'partially_matched' | 'unmatched' | 'duplicate';
  matchDetails?: {
    matchedWith?: string;
    matchType: 'exact' | 'partial' | 'none';
    confidenceScore: number;
  };
  isDuplicate: boolean;
  duplicateOf?: string;
  createdBy: User;
  lastModifiedBy: User;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReconciliationResult {
  _id: string;
  uploadJob: UploadJob;
  summary: {
    totalRecords: number;
    matched: number;
    partiallyMatched: number;
    unmatched: number;
    duplicates: number;
    accuracyPercentage: number;
  };
  matches: Array<{
    systemRecord: TransactionRecord;
    uploadedRecord: TransactionRecord;
    matchType: 'exact' | 'partial';
    confidenceScore: number;
    matchedFields: string[];
    mismatchedFields: Array<{
      field: string;
      systemValue: any;
      uploadedValue: any;
    }>;
  }>;
  unmatchedRecords: TransactionRecord[];
  duplicateGroups: Array<{
    transactionId: string;
    records: TransactionRecord[];
    count: number;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  _id: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'UPLOAD' | 'RECONCILE' | 'CORRECT' | 'LOGIN' | 'LOGOUT' | 'EXPORT';
  entity: 'USER' | 'RECORD' | 'UPLOAD_JOB' | 'RECONCILIATION';
  entityId: string;
  userId: User;
  changes: {
    oldValue?: any;
    newValue?: any;
    changedFields: string[];
    ipAddress?: string;
    userAgent?: string;
  };
  timestamp: string;
  source: 'api' | 'ui' | 'system' | 'batch';
  createdAt: string;
}

export interface DashboardSummary {
  uploads: {
    totalUploads: number;
    totalRecords: number;
    processing: number;
    completed: number;
    failed: number;
  };
  reconciliation: {
    totalReconciliations: number;
    avgAccuracy: number;
    totalMatched: number;
    totalPartiallyMatched: number;
    totalUnmatched: number;
    totalDuplicates: number;
  };
  recentUploads: UploadJob[];
  users: User[];
}

export interface ChartData {
  uploadsByDay: Array<{ _id: string; count: number; totalRecords: number }>;
  accuracyTrend: Array<{ _id: string; avgAccuracy: number; count: number }>;
  statusDistribution: Array<{ _id: string; count: number }>;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  error?: string;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
