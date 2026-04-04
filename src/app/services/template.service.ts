import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Template } from '../models/template.model';

const MOCK_TEMPLATES: Template[] = [
  {
    id: 'TEM-4902-INV',
    name: 'Commercial Invoice v3',
    description: 'Extracts key financial fields from commercial invoices.',
    fields: [
      { id: 'f1', name: 'Invoice Total', description: 'Total amount due', type: 'number', required: true, example: '1250.00' },
      { id: 'f2', name: 'Issue Date', description: 'Primary billing date', type: 'date', required: true, example: '2024-01-15' },
      { id: 'f3', name: 'Line Items', description: 'List of products/services', type: 'array', required: false }
    ],
    createdAt: '2023-08-01T00:00:00Z',
    updatedAt: '2024-03-20T10:00:00Z',
    createdBy: 'admin@ledger.io'
  },
  {
    id: 'TEM-8812-POG',
    name: 'Purchase Order Global',
    description: 'Comprehensive extraction for international purchase orders.',
    fields: [
      { id: 'f1', name: 'PO Number', description: 'Unique purchase order identifier', type: 'string', required: true },
      { id: 'f2', name: 'Vendor Name', description: 'Supplier name', type: 'string', required: true },
      { id: 'f3', name: 'Total Amount', description: 'Total order value', type: 'number', required: true }
    ],
    createdAt: '2023-09-15T00:00:00Z',
    updatedAt: '2023-10-14T10:00:00Z',
    createdBy: 'admin@ledger.io'
  },
  {
    id: 'TEM-2104-NDA',
    name: 'NDA Master Agreement',
    description: 'Extracts parties, dates and key clauses from NDA contracts.',
    fields: [
      { id: 'f1', name: 'Party A', description: 'First party name', type: 'string', required: true },
      { id: 'f2', name: 'Party B', description: 'Second party name', type: 'string', required: true },
      { id: 'f3', name: 'Effective Date', description: 'Agreement start date', type: 'date', required: true },
      { id: 'f4', name: 'Expiry Date', description: 'Agreement end date', type: 'date', required: false }
    ],
    createdAt: '2023-06-10T00:00:00Z',
    updatedAt: '2024-01-05T10:00:00Z',
    createdBy: 'admin@ledger.io'
  }
];

@Injectable({ providedIn: 'root' })
export class TemplateService {
  constructor(private http: HttpClient) {}

  getTemplates(): Observable<Template[]> {
    // TODO: replace with this.http.get<Template[]>('/api/extraction/templates')
    return of(MOCK_TEMPLATES);
  }

  getTemplate(id: string): Observable<Template | undefined> {
    // TODO: replace with this.http.get<Template>(`/api/extraction/templates/${id}`)
    return of(MOCK_TEMPLATES.find(t => t.id === id));
  }

  saveTemplate(template: Template): Observable<Template> {
    // TODO: replace with http POST/PUT
    return of(template);
  }
}
