import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Job, JobStatus } from '../models/job.model';

const MOCK_JOBS: Job[] = [
  { id: 'JOB-001', batchId: 'BAT-001', documentName: 'invoice_2024_01.pdf', status: 'completed', createdAt: new Date(Date.now() - 3500000).toISOString(), updatedAt: new Date(Date.now() - 3200000).toISOString() },
  { id: 'JOB-002', batchId: 'BAT-001', documentName: 'invoice_2024_02.pdf', status: 'completed', createdAt: new Date(Date.now() - 3500000).toISOString(), updatedAt: new Date(Date.now() - 3100000).toISOString() },
  { id: 'JOB-003', batchId: 'BAT-001', documentName: 'invoice_2024_03.pdf', status: 'completed', createdAt: new Date(Date.now() - 3500000).toISOString(), updatedAt: new Date(Date.now() - 3000000).toISOString() },
  { id: 'JOB-004', batchId: 'BAT-002', documentName: 'po_global_001.pdf',   status: 'completed', createdAt: new Date(Date.now() - 1800000).toISOString(), updatedAt: new Date(Date.now() - 1600000).toISOString() },
  { id: 'JOB-005', batchId: 'BAT-002', documentName: 'po_global_002.pdf',   status: 'processing', createdAt: new Date(Date.now() - 1800000).toISOString(), updatedAt: new Date(Date.now() - 300000).toISOString() },
  { id: 'JOB-006', batchId: 'BAT-002', documentName: 'po_global_003.pdf',   status: 'pending', createdAt: new Date(Date.now() - 1800000).toISOString(), updatedAt: new Date(Date.now() - 1800000).toISOString() },
  { id: 'JOB-007', batchId: 'BAT-003', documentName: 'nda_parties.pdf',     status: 'failed', errorMessage: 'OCR failed: unreadable scan quality', createdAt: new Date(Date.now() - 86000000).toISOString(), updatedAt: new Date(Date.now() - 85000000).toISOString() },
  { id: 'JOB-008', batchId: 'BAT-003', documentName: 'nda_amendment.pdf',   status: 'completed', createdAt: new Date(Date.now() - 86000000).toISOString(), updatedAt: new Date(Date.now() - 84000000).toISOString() }
];

@Injectable({ providedIn: 'root' })
export class JobService {
  constructor(private http: HttpClient) {}

  getJobsForBatch(batchId: string): Observable<Job[]> {
    // TODO: return this.http.get<Job[]>(`/api/extraction/batches/${batchId}/jobs`);
    return of(MOCK_JOBS.filter(j => j.batchId === batchId));
  }

  getJob(jobId: string): Observable<Job | undefined> {
    // TODO: return this.http.get<Job>(`/api/extraction/jobs/${jobId}`);
    return of(MOCK_JOBS.find(j => j.id === jobId));
  }

  retryJob(jobId: string): Observable<Job> {
    // TODO: return this.http.post<Job>(`/api/extraction/jobs/${jobId}/retry`, {});
    const job = MOCK_JOBS.find(j => j.id === jobId);
    if (job) { job.status = 'pending'; job.updatedAt = new Date().toISOString(); }
    return of(job!);
  }
}
