import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { interval, Subscription, switchMap } from 'rxjs';
import { BatchService } from '../../services/batch.service';
import { Batch } from '../../models/batch.model';
import { TranslatePipe } from '@ngx-translate/core';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, TranslatePipe, FormsModule],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit, OnDestroy {
  private batchService = inject(BatchService);
  private toast        = inject(ToastService);
  private pollSub?: Subscription;

  readonly batches = signal<Batch[]>([]);

  // Track-by-ID panel
  readonly showTrackPanel = signal(false);
  readonly trackIdInput   = signal('');
  readonly isTracking     = signal(false);

  readonly stats = computed(() => {
    const all = this.batches();
    return {
      total:      all.length,
      completed:  all.filter(b => b.status?.toLowerCase() === 'completed').length,
      processing: all.filter(b => b.status?.toLowerCase() === 'processing').length,
      failed:     all.filter(b => b.status?.toLowerCase() === 'failed').length,
      pending:    all.filter(b => b.status?.toLowerCase() === 'pending').length
    };
  });

  readonly hasActiveJobs = computed(() => this.stats().processing > 0 || this.stats().pending > 0);

  ngOnInit(): void {
    this.loadBatches();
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

  shortId(uuid: string): string {
    return uuid.slice(0, 8).toUpperCase();
  }

  statusPillClass(status: string): string {
    const map: Record<string, string> = {
      pending:    'bg-surface-container-highest text-on-surface-variant',
      processing: 'bg-tertiary-fixed-dim text-on-tertiary-fixed-variant',
      completed:  'bg-primary-fixed text-on-primary-fixed',
      failed:     'bg-error-container text-on-error-container',
      partial:    'bg-secondary-container text-on-secondary-container'
    };
    return map[status?.toLowerCase()] ?? map['pending'];
  }

  statusIcon(status: string): string {
    const map: Record<string, string> = {
      pending:    'schedule',
      processing: 'progress_activity',
      completed:  'check_circle',
      failed:     'error',
      partial:    'warning'
    };
    return map[status?.toLowerCase()] ?? 'schedule';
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

  importBatch(): void {
    const id = this.trackIdInput().trim();
    if (!id) return;
    this.isTracking.set(true);
    this.batchService.trackBatch(id).subscribe({
      next: batch => {
        this.batches.update(list => {
          const exists = list.some(b => b.batchId === batch.batchId);
          return exists ? list.map(b => b.batchId === batch.batchId ? batch : b) : [batch, ...list];
        });
        this.trackIdInput.set('');
        this.showTrackPanel.set(false);
        this.isTracking.set(false);
        this.toast.success(`Batch ${batch.batchId.slice(0, 8).toUpperCase()} added to dashboard.`);
      },
      error: () => {
        this.isTracking.set(false);
        this.toast.error('Batch not found. Check the ID and try again.');
      }
    });
  }
}

