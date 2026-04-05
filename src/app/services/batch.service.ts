import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Batch } from '../models/batch.model';
import { Job } from '../models/job.model';
import { AuthService } from './auth.service';
import { inject } from '@angular/core';

const BATCH_IDS_KEY = 'ledger_batch_ids';

@Injectable({ providedIn: 'root' })
export class BatchService {
  private auth = inject(AuthService);

  constructor(private http: HttpClient) {}

  /**
   * Fetches all batches the current user has submitted.
   * Since the API has no GET /batches list endpoint, we cache batch IDs
   * in localStorage and load each one via GET /batches/{id}.
   */
  getBatches(): Observable<Batch[]> {
    const ids = this.loadBatchIds();
    if (ids.length === 0) return of([]);
    return forkJoin(ids.map(id => this.getBatch(id))).pipe(
      map(results => results.filter((b): b is Batch => !!b))
    );
  }

  getBatch(batchId: string): Observable<Batch> {
    return this.http.get<Batch>(`/api/extraction/batches/${batchId}`);
  }

  /**
   * POST /api/extraction/batches
   * multipart/form-data: TemplateId (UUID), UploadedBy (string), files[]
   */
  createBatch(templateId: string, files: File[]): Observable<Batch> {
    const fd = new FormData();
    fd.append('TemplateId', templateId);
    const uploadedBy = this.auth.currentUser()?.name ?? 'unknown';
    fd.append('UploadedBy', uploadedBy);
    files.forEach(f => fd.append('files', f, f.name));
    return this.http.post<Batch>('/api/extraction/batches', fd).pipe(
      tap(batch => this.saveBatchId(batch.batchId))
    );
  }

  /** GET /api/extraction/batches/{batchId}/jobs */
  getJobsForBatch(batchId: string): Observable<Job[]> {
    return this.http.get<Job[]>(`/api/extraction/batches/${batchId}/jobs`);
  }

  private loadBatchIds(): string[] {
    try {
      return JSON.parse(localStorage.getItem(BATCH_IDS_KEY) ?? '[]') as string[];
    } catch { return []; }
  }

  private saveBatchId(id: string): void {
    const ids = this.loadBatchIds();
    if (!ids.includes(id)) {
      ids.unshift(id);
      localStorage.setItem(BATCH_IDS_KEY, JSON.stringify(ids.slice(0, 50)));
    }
  }
}
