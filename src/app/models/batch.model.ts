export type BatchStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'partial';

export interface Batch {
  id: string;
  templateId: string;
  templateName: string;
  status: BatchStatus;
  totalDocuments: number;
  processedDocuments: number;
  failedDocuments: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface CreateBatchRequest {
  templateId: string;
  files: File[];
}
