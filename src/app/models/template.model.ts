export interface Field {
  id: string;
  name: string;
  description: string;
  type: FieldType;
  required: boolean;
  example?: string;
}

export type FieldType = 'string' | 'number' | 'date' | 'boolean' | 'array';

export interface Template {
  id: string;
  name: string;
  description: string;
  fields: Field[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}
