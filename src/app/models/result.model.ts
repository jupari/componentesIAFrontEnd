/** Matches FieldResultDto */
export interface FieldResult {
  fieldKey: string;
  rawValue?: string | null;
  normalizedValue?: string | null;
  confidence?: number | null;
  isValid: boolean;
  validationMessage?: string | null;
}

/** Matches JobResultDto */
export interface Result {
  resultId: string;
  rawResponse?: string | null;
  normalizedJson?: string | null;
  validationStatus?: string | null;
  confidenceScore?: number | null;
  createdAt: string;
  fields: FieldResult[];
}
