export type BatchStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'partial';

/** Matches BatchResponseDto from the API */
export interface Batch {
  batchId: string;
  templateId: string;
  uploadedBy?: string | null;
  status: string;
  totalDocuments: number;
  processedDocuments: number;
  failedDocuments: number;
  createdAt: string;
  jobs?: JobSummary[];
}

export interface JobSummary {
  jobId: string;
  fileName?: string | null;
  status?: string | null;
  attempts: number;
  createdAt: string;
}
