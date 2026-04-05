import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Result } from '../models/result.model';

@Injectable({ providedIn: 'root' })
export class ResultService {
  constructor(private http: HttpClient) {}

  /** GET /api/extraction/jobs/:jobId/result */
  getResult(jobId: string): Observable<Result> {
    return this.http.get<Result>(`/api/extraction/jobs/${jobId}/result`);
  }
}
