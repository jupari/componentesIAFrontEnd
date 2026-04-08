import { Component, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { filter, switchMap } from 'rxjs/operators';
import { BatchService } from '../../../services/batch.service';
import { JobService } from '../../../services/job.service';
import { ToastService } from '../../../services/toast.service';
import { JobDetail } from '../../../models/job.model';

@Component({
  selector: 'app-batch-detail',
  imports: [RouterLink, DatePipe],
  templateUrl: './batch-detail.component.html'
})
export class BatchDetailComponent {
  /** Route param :batchId via withComponentInputBinding() */
  readonly batchId = input<string>('');

  private batchService = inject(BatchService);
  private jobService   = inject(JobService);
  private toast        = inject(ToastService);

  readonly batchData = toSignal(
    toObservable(this.batchId).pipe(
      filter(id => !!id),
      switchMap(id => this.batchService.getBatch(id))
    ),
    { initialValue: null }
  );

  /** Expanded job details keyed by jobId */
  readonly jobDetails = signal<Record<string, JobDetail>>({});
  readonly retrying   = signal<Record<string, boolean>>({});

  loadJobDetail(jobId: string): void {
    if (this.jobDetails()[jobId]) return; // already loaded
    this.jobService.getJob(jobId).subscribe({
      next: detail => this.jobDetails.update(d => ({ ...d, [jobId]: detail })),
      error: () => this.toast.error('Failed to load job details')
    });
  }

  retryJob(jobId: string): void {
    this.retrying.update(r => ({ ...r, [jobId]: true }));
    this.jobService.retryJob(jobId).subscribe({
      next: () => {
        this.retrying.update(r => ({ ...r, [jobId]: false }));
        // Clear cached detail so it reloads fresh status
        this.jobDetails.update(d => {
          const copy = { ...d };
          delete copy[jobId];
          return copy;
        });
        this.toast.success('Job queued for retry');
      },
      error: () => {
        this.retrying.update(r => ({ ...r, [jobId]: false }));
        this.toast.error('Retry failed — job may already be processing');
      }
    });
  }

  statusPillClass(status: string | null | undefined): string {
    const s = (status ?? '').toLowerCase();
    const map: Record<string, string> = {
      pending:    'bg-surface-container-highest text-on-surface-variant',
      processing: 'bg-tertiary-fixed-dim text-on-tertiary-fixed-variant',
      completed:  'bg-primary-fixed text-on-primary-fixed',
      failed:     'bg-error-container text-error'
    };
    return map[s] ?? map['pending'];
  }

  statusIcon(status: string | null | undefined): string {
    const s = (status ?? '').toLowerCase();
    const map: Record<string, string> = {
      pending:    'schedule',
      processing: 'progress_activity',
      completed:  'check_circle',
      failed:     'error'
    };
    return map[s] ?? 'schedule';
  }

  shortId(uuid: string): string {
    return uuid.slice(0, 8).toUpperCase();
  }
}
