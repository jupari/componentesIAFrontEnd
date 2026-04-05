import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Job, JobDetail } from '../models/job.model';

@Injectable({ providedIn: 'root' })
export class JobService {
  constructor(private http: HttpClient) {}

  /** GET /api/extraction/jobs/:jobId */
  getJob(jobId: string): Observable<JobDetail> {
    return this.http.get<JobDetail>(`/api/extraction/jobs/${jobId}`);
  }

  /** POST /api/extraction/jobs/:jobId/retry */
  retryJob(jobId: string): Observable<void> {
    return this.http.post<void>(`/api/extraction/jobs/${jobId}/retry`, {});
  }
}
