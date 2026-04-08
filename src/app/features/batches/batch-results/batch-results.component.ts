import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe, SlicePipe, UpperCasePipe } from '@angular/common';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { filter, switchMap } from 'rxjs/operators';
import { BatchService } from '../../../services/batch.service';
import { ToastService } from '../../../services/toast.service';
import { JobDetail, FieldResultItem } from '../../../models/job.model';

type DetailTab = 'fields' | 'json' | 'raw';

@Component({
  selector: 'app-batch-results',
  imports: [RouterLink, DatePipe, SlicePipe, UpperCasePipe],
  templateUrl: './batch-results.component.html'
})
export class BatchResultsComponent {
  /** Route param :batchId via withComponentInputBinding() */
  readonly batchId = input<string>('');

  private batchService = inject(BatchService);
  private toast = inject(ToastService);

  readonly jobs = toSignal(
    toObservable(this.batchId).pipe(
      filter(id => !!id),
      switchMap(id => this.batchService.getJobsDetail(id))
    ),
    { initialValue: null }
  );

  readonly selectedJobId = signal<string | null>(null);

  readonly selectedJob = computed<JobDetail | null>(() => {
    const jobs = this.jobs();
    const id = this.selectedJobId();
    if (!jobs || !id) return null;
    return jobs.find(j => j.jobId === id) ?? null;
  });

  readonly activeTab = signal<DetailTab>('fields');

  readonly stats = computed(() => {
    const jobs = this.jobs() ?? [];
    return {
      total: jobs.length,
      completed: jobs.filter(j => j.status?.toLowerCase() === 'completed').length,
      failed: jobs.filter(j => j.status?.toLowerCase() === 'failed').length,
      pending: jobs.filter(j => !['completed', 'failed'].includes(j.status?.toLowerCase() ?? '')).length,
    };
  });

  readonly jsonPreview = computed(() => {
    const result = this.selectedJob()?.result;
    if (!result) return '{}';
    // Prefer the server-computed normalizedJson saved at processing time
    if (result.normalizedJson) {
      try { return JSON.stringify(JSON.parse(result.normalizedJson), null, 2); }
      catch { return result.normalizedJson; }
    }
    // Fallback: build from field result items
    const fields: Record<string, unknown> = {};
    for (const f of result.fields ?? []) {
      fields[f.fieldKey ?? ''] = f.normalizedValue ?? f.rawValue ?? null;
    }
    return JSON.stringify(fields, null, 2);
  });

  readonly rawJson = computed(() => {
    const raw = this.selectedJob()?.result?.rawResponse ?? '{}';
    try { return JSON.stringify(JSON.parse(raw), null, 2); } catch { return raw; }
  });

  selectJob(jobId: string): void {
    this.selectedJobId.set(jobId);
    this.activeTab.set('fields');
  }

  setTab(tab: DetailTab): void {
    this.activeTab.set(tab);
  }

  fieldValue(f: FieldResultItem): string {
    return f.normalizedValue ?? f.rawValue ?? '';
  }

  confidenceColor(conf: number | null | undefined): string {
    const c = conf ?? 0;
    if (c >= 0.9) return 'text-tertiary bg-tertiary-fixed/30';
    if (c >= 0.7) return 'text-secondary bg-secondary-fixed/50';
    return 'text-error bg-error-container/40';
  }

  confidenceBg(conf: number | null | undefined): string {
    const c = conf ?? 0;
    if (c >= 0.9) return 'bg-tertiary';
    if (c >= 0.7) return 'bg-secondary';
    return 'bg-error';
  }

  statusPillClass(status: string | null | undefined): string {
    const s = (status ?? '').toLowerCase();
    const map: Record<string, string> = {
      pending:    'bg-surface-container-highest text-on-surface-variant',
      processing: 'bg-tertiary-fixed-dim text-on-tertiary-fixed-variant',
      retrying:   'bg-secondary-fixed text-on-secondary-fixed',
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
      retrying:   'refresh',
      completed:  'check_circle',
      failed:     'error'
    };
    return map[s] ?? 'schedule';
  }

  overallConfidence(job: JobDetail): number | null {
    return job.result?.confidenceScore ?? null;
  }

  exportSelectedJson(): void {
    const job = this.selectedJob();
    if (!job?.result) return;
    const blob = new Blob([this.jsonPreview()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${job.fileName ?? job.jobId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    this.toast.success('JSON exported');
  }

  exportAllJson(): void {
    const jobs = this.jobs();
    if (!jobs) return;
    const data = jobs
      .filter(j => j.result)
      .map(j => ({
        jobId: j.jobId,
        fileName: j.fileName,
        status: j.status,
        result: j.result
      }));
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `batch-${this.batchId()}-results.json`;
    a.click();
    URL.revokeObjectURL(url);
    this.toast.success('All results exported');
  }

  shortId(uuid: string): string {
    return uuid.slice(0, 8).toUpperCase();
  }
}
