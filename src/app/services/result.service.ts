import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import { Result } from '../models/result.model';

const MOCK_RESULTS: Result[] = [
  {
    id: 'RES-001',
    jobId: 'JOB-001',
    batchId: 'BAT-001',
    documentName: 'commercial_invoice_v2.pdf',
    templateId: 'TEM-4902-INV',
    templateName: 'Commercial Invoice v3',
    processedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    durationMs: 1240,
    overallConfidence: 0.952,
    status: 'completed',
    fields: [
      { key: 'invoice_number', label: 'Invoice Number', value: 'INV-2023-99401', confidence: 0.998, type: 'string' },
      { key: 'issue_date',     label: 'Issue Date',     value: 'Oct 24, 2023',   confidence: 0.984, type: 'date' },
      { key: 'vendor_name',    label: 'Vendor Name',    value: 'Cyberspace Logistics LLC', confidence: 0.642, type: 'string' },
      { key: 'total_amount',   label: 'Total Amount',   value: '12450.00',       confidence: 1.0,   type: 'number' },
    ]
  },
  {
    id: 'RES-002',
    jobId: 'JOB-002',
    batchId: 'BAT-001',
    documentName: 'purchase_order_88123.pdf',
    templateId: 'TEM-8812-POG',
    templateName: 'Purchase Order Global',
    processedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    durationMs: 870,
    overallConfidence: 0.91,
    status: 'completed',
    fields: [
      { key: 'po_number',    label: 'PO Number',    value: 'PO-2023-00421', confidence: 0.995, type: 'string' },
      { key: 'vendor',       label: 'Vendor',       value: 'Apex Supplies Co.', confidence: 0.88,  type: 'string' },
      { key: 'order_date',   label: 'Order Date',   value: 'Nov 01, 2023',   confidence: 0.901, type: 'date' },
    ]
  }
];

@Injectable({ providedIn: 'root' })
export class ResultService {
  /** GET /api/extraction/jobs/:jobId/result */
  getResult(jobId: string) {
    const result = MOCK_RESULTS.find(r => r.jobId === jobId) ?? MOCK_RESULTS[0];
    return of({ ...result });
  }
}
