import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { ResultService } from '../../../services/result.service';
import { ToastService } from '../../../services/toast.service';
import { FieldResult, Result } from '../../../models/result.model';

@Component({
  selector: 'app-result-detail',
  imports: [RouterLink],
  templateUrl: './result-detail.component.html'
})
export class ResultDetailComponent {
  private resultService = inject(ResultService);
  private toast = inject(ToastService);

  /** Bound via withComponentInputBinding() from route :jobId */
  jobId = input<string>('');

  result = toSignal(
    this.resultService.getResult(this.jobId() || 'JOB-001')
  );

  jsonPreview = computed(() => {
    const r = this.result();
    if (!r) return '{}';
    const obj: Record<string, unknown> = { id: r.id, document: r.documentName, fields: {} };
    for (const f of r.fields) {
      (obj['fields'] as Record<string, unknown>)[f.key] = f.value;
    }
    return JSON.stringify(obj, null, 2);
  });

  confidenceColor(conf: number): string {
    if (conf >= 0.9) return 'text-tertiary bg-tertiary-fixed/30';
    if (conf >= 0.7) return 'text-secondary bg-secondary-fixed/50';
    return 'text-error bg-error-container/40';
  }

  confidenceLabel(conf: number): string {
    if (conf >= 0.9) return 'bg-tertiary-fixed text-on-tertiary-fixed';
    if (conf >= 0.7) return 'bg-secondary-fixed text-on-secondary-fixed';
    return 'bg-error-container text-error';
  }

  isLowConfidence(conf: number): boolean { return conf < 0.8; }

  exportJson() {
    const r = this.result();
    if (!r) return;
    const blob = new Blob([this.jsonPreview()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${r.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    this.toast.success('JSON exported');
  }

  retryExtraction() {
    this.toast.info('Retry queued — feature coming soon');
  }
}
