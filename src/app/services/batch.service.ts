import { Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { forkJoin, Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Batch } from '../models/batch.model';
import { Job, JobDetail } from '../models/job.model';
import { AuthService } from './auth.service';
import { inject } from '@angular/core';
import { SILENT_REQUEST } from '../core/interceptors/api.interceptor';

const BATCH_IDS_KEY = 'ledger_batch_ids';

@Injectable({ providedIn: 'root' })
export class BatchService {
  private auth = inject(AuthService);

  constructor(private http: HttpClient) {}

  /**
   * Returns all batches for the current user.
   * First tries GET /api/extraction/batches (silently).
   * If the endpoint does not exist yet, falls back to locally-cached batch IDs.
   */
  getBatches(): Observable<Batch[]> {
    const silentCtx = new HttpContext().set(SILENT_REQUEST, true);
    return this.http.get<Batch[]>('/api/extraction/batches', { context: silentCtx }).pipe(
      tap(batches => batches.forEach(b => this.saveBatchId(b.batchId))),
      catchError(() => this.getBatchesFromCache())
    );
  }

  private getBatchesFromCache(): Observable<Batch[]> {
    const ids = this.loadBatchIds();
    if (ids.length === 0) return of([]);
    return forkJoin(ids.map(id =>
      this.getBatch(id).pipe(catchError(() => {
        this.removeBatchId(id);
        return of(null);
      }))
    )).pipe(
      map(results => results.filter((b): b is Batch => !!b))
    );
  }

  /** Register an external batch ID so it appears in the dashboard. */
  trackBatch(batchId: string): Observable<Batch> {
    return this.getBatch(batchId).pipe(
      tap(() => this.saveBatchId(batchId))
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

  /** GET /api/extraction/batches/{batchId}/jobs/details */
  getJobsDetail(batchId: string): Observable<JobDetail[]> {
    return this.http.get<JobDetail[]>(`/api/extraction/batches/${batchId}/jobs/details`);
  }

  private removeBatchId(id: string): void {
    const ids = this.loadBatchIds().filter(x => x !== id);
    localStorage.setItem(BATCH_IDS_KEY, JSON.stringify(ids));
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
