export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';

/** Matches JobSummaryDto */
export interface Job {
  jobId: string;
  fileName?: string | null;
  status?: string | null;
  attempts: number;
  createdAt: string;
}

/** Matches JobDetailDto */
export interface JobDetail extends Job {
  provider?: string | null;
  model?: string | null;
  startedAt?: string | null;
  finishedAt?: string | null;
  errorMessage?: string | null;
  result?: JobResult;
}

/** Matches JobResultDto */
export interface JobResult {
  resultId: string;
  rawResponse?: string | null;
  normalizedJson?: string | null;
  validationStatus?: string | null;
  confidenceScore?: number | null;
  createdAt: string;
  fields?: FieldResultItem[];
}

/** Matches FieldResultDto */
export interface FieldResultItem {
  fieldKey?: string | null;
  rawValue?: string | null;
  normalizedValue?: string | null;
  confidence?: number | null;
  isValid: boolean;
  validationMessage?: string | null;
}
