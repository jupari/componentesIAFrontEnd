export type FieldType = 'string' | 'number' | 'date' | 'boolean' | 'array';

/** Matches FieldResponseDto from the API */
export interface Field {
  id: string;
  fieldKey: string;
  label: string;
  description?: string | null;
  dataType: string;
  isRequired: boolean;
  exampleValue?: string | null;
  order: number;
}

/** Matches TemplateResponseDto from the API */
export interface Template {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  aiProvider?: string | null;
  modelName?: string | null;
  isActive: boolean;
  createdAt: string;
  sampleDocumentPath?: string | null;
  fields: Field[];
}

/** POST /api/extraction/templates — body */
export interface CreateTemplateRequest {
  name: string;
  code: string;
  description?: string;
  fields: CreateFieldRequest[];
}

export interface CreateFieldRequest {
  fieldKey: string;
  label: string;
  description?: string;
  dataType: string;
  isRequired: boolean;
  order: number;
}
