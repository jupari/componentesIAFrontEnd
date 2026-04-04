import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Batch, BatchStatus } from '../models/batch.model';

const MOCK_BATCHES: Batch[] = [
  {
    id: 'BAT-001',
    templateId: 'TEM-4902-INV',
    templateName: 'Commercial Invoice v3',
    status: 'completed',
    totalDocuments: 12,
    processedDocuments: 12,
    failedDocuments: 0,
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 3600000).toISOString(),
    createdBy: 'admin@ledger.io'
  },
  {
    id: 'BAT-002',
    templateId: 'TEM-8812-POG',
    templateName: 'Purchase Order Global',
    status: 'processing',
    totalDocuments: 8,
    processedDocuments: 5,
    failedDocuments: 0,
    createdAt: new Date(Date.now() - 30 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 60000).toISOString(),
    createdBy: 'admin@ledger.io'
  },
  {
    id: 'BAT-003',
    templateId: 'TEM-2104-NDA',
    templateName: 'NDA Master Agreement',
    status: 'failed',
    totalDocuments: 3,
    processedDocuments: 1,
    failedDocuments: 2,
    createdAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 23 * 3600000).toISOString(),
    createdBy: 'admin@ledger.io'
  },
  {
    id: 'BAT-004',
    templateId: 'TEM-4902-INV',
    templateName: 'Commercial Invoice v3',
    status: 'pending',
    totalDocuments: 5,
    processedDocuments: 0,
    failedDocuments: 0,
    createdAt: new Date(Date.now() - 5 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 60000).toISOString(),
    createdBy: 'admin@ledger.io'
  }
];

@Injectable({ providedIn: 'root' })
export class BatchService {
  constructor(private http: HttpClient) {}

  getBatches(): Observable<Batch[]> {
    // TODO: return this.http.get<Batch[]>('/api/extraction/batches');
    return of([...MOCK_BATCHES]);
  }

  getBatch(id: string): Observable<Batch | undefined> {
    // TODO: return this.http.get<Batch>(`/api/extraction/batches/${id}`);
    return of(MOCK_BATCHES.find(b => b.id === id));
  }

  createBatch(templateId: string, _files: File[]): Observable<Batch> {
    // TODO: build FormData and POST to /api/extraction/batches
    const newBatch: Batch = {
      id: `BAT-${String(Date.now()).slice(-4)}`,
      templateId,
      templateName: 'Selected Template',
      status: 'pending',
      totalDocuments: _files.length,
      processedDocuments: 0,
      failedDocuments: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'current-user'
    };
    MOCK_BATCHES.unshift(newBatch);
    return of(newBatch);
  }
}
