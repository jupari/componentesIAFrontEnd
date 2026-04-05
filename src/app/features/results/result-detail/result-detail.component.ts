import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SlicePipe, UpperCasePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ResultService } from '../../../services/result.service';
import { ToastService } from '../../../services/toast.service';

@Component({
  selector: 'app-result-detail',
  imports: [RouterLink, SlicePipe, UpperCasePipe],
  templateUrl: './result-detail.component.html'
})
export class ResultDetailComponent {
  private resultService = inject(ResultService);
  private toast = inject(ToastService);

  /** Bound via withComponentInputBinding() from route :jobId */
  jobId = input<string>('');

  result = toSignal(
    this.resultService.getResult(this.jobId() || 'unknown')
  );

  jsonPreview = computed(() => {
    const r = this.result();
    if (!r) return '{}';
    const obj: Record<string, unknown> = { resultId: r.resultId, fields: {} };
    for (const f of r.fields ?? []) {
      (obj['fields'] as Record<string, unknown>)[f.fieldKey ?? ''] =
        f.normalizedValue ?? f.rawValue ?? null;
    }
    return JSON.stringify(obj, null, 2);
  });

  fieldValue(f: { normalizedValue?: string | null; rawValue?: string | null }): string {
    return f.normalizedValue ?? f.rawValue ?? '';
  }

  confidenceScore(value?: number | null): number {
    return value ?? 0;
  }

  confidenceColor(conf: number | null | undefined): string {
    const c = conf ?? 0;
    if (c >= 0.9) return 'text-tertiary bg-tertiary-fixed/30';
    if (c >= 0.7) return 'text-secondary bg-secondary-fixed/50';
    return 'text-error bg-error-container/40';
  }

  confidenceLabel(conf: number | null | undefined): string {
    const c = conf ?? 0;
    if (c >= 0.9) return 'bg-tertiary-fixed text-on-tertiary-fixed';
    if (c >= 0.7) return 'bg-secondary-fixed text-on-secondary-fixed';
    return 'bg-error-container text-error';
  }

  isLowConfidence(conf: number | null | undefined): boolean {
    return (conf ?? 0) < 0.8;
  }

  exportJson() {
    const r = this.result();
    if (!r) return;
    const blob = new Blob([this.jsonPreview()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${r.resultId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    this.toast.success('JSON exported');
  }

  retryExtraction() {
    this.toast.info('Retry queued — feature coming soon');
  }
}

