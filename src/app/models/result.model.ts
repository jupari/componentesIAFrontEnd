export interface FieldResult {
  key: string;
  label: string;
  value: string;
  confidence: number;
  type: string;
}

export interface Result {
  id: string;
  jobId: string;
  batchId: string;
  documentName: string;
  templateId: string;
  templateName: string;
  processedAt: string;
  durationMs: number;
  overallConfidence: number;
  status: 'completed' | 'failed' | 'partial';
  fields: FieldResult[];
}
