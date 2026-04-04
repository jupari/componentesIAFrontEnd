import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { interval, Subscription, switchMap } from 'rxjs';
import { BatchService } from '../../services/batch.service';
import { Batch, BatchStatus } from '../../models/batch.model';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit, OnDestroy {
  private batchService = inject(BatchService);
  private pollSub?: Subscription;

  readonly batches = signal<Batch[]>([]);

  readonly stats = computed(() => {
    const all = this.batches();
    return {
      total:      all.length,
      completed:  all.filter(b => b.status === 'completed').length,
      processing: all.filter(b => b.status === 'processing').length,
      failed:     all.filter(b => b.status === 'failed').length,
      pending:    all.filter(b => b.status === 'pending').length
    };
  });

  readonly hasActiveJobs = computed(() => this.stats().processing > 0 || this.stats().pending > 0);

  ngOnInit(): void {
    this.loadBatches();
    // Poll every 10 seconds while there are active jobs
    this.pollSub = interval(10000).pipe(
      switchMap(() => this.batchService.getBatches())
    ).subscribe(batches => this.batches.set(batches));
  }

  ngOnDestroy(): void {
    this.pollSub?.unsubscribe();
  }

  private loadBatches(): void {
    this.batchService.getBatches().subscribe(b => this.batches.set(b));
  }

  progressPercent(batch: Batch): number {
    if (batch.totalDocuments === 0) return 0;
    return Math.round((batch.processedDocuments / batch.totalDocuments) * 100);
  }

  statusPillClass(status: BatchStatus): string {
    const map: Record<BatchStatus, string> = {
      pending:    'bg-surface-container-highest text-on-surface-variant',
      processing: 'bg-tertiary-fixed-dim text-on-tertiary-fixed-variant',
      completed:  'bg-primary-fixed text-on-primary-fixed',
      failed:     'bg-error-container text-on-error-container',
      partial:    'bg-secondary-container text-on-secondary-container'
    };
    return map[status] ?? map['pending'];
  }

  statusIcon(status: BatchStatus): string {
    const map: Record<BatchStatus, string> = {
      pending:    'schedule',
      processing: 'progress_activity',
      completed:  'check_circle',
      failed:     'error',
      partial:    'warning'
    };
    return map[status] ?? 'schedule';
  }

  relativeTime(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  }
}

