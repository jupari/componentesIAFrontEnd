export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface Job {
  id: string;
  batchId: string;
  documentName: string;
  documentUrl?: string;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
  errorMessage?: string;
}
