import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { BatchService } from '../../services/batch.service';
import { TemplateService } from '../../services/template.service';
import { ToastService } from '../../services/toast.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { Template } from '../../models/template.model';

interface QueuedFile {
  file: File;
  id: string;
  sizeLabel: string;
  isValid: boolean;
  error?: string;
}

const MAX_FILE_SIZE_MB = 20;
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/tiff'];
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-upload',
  imports: [TranslatePipe],
  templateUrl: './upload.component.html'
})
export class UploadComponent {
  private batchService    = inject(BatchService);
  private templateService = inject(TemplateService);
  private toast           = inject(ToastService);
  private router          = inject(Router);

  readonly templates    = toSignal(this.templateService.getTemplates(), { initialValue: [] as Template[] });
  readonly selectedTemplateId = signal('');
  readonly queue        = signal<QueuedFile[]>([]);
  readonly isDragOver   = signal(false);
  readonly isSubmitting = signal(false);

  readonly canSubmit = computed(() =>
    !!this.selectedTemplateId() &&
    this.queue().length > 0 &&
    this.queue().every(f => f.isValid)
  );

  readonly validCount   = computed(() => this.queue().filter(f => f.isValid).length);
  readonly invalidCount = computed(() => this.queue().filter(f => !f.isValid).length);

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDragLeave(): void {
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(false);
    const files = event.dataTransfer?.files;
    if (files) this.addFiles(Array.from(files));
  }

  onFileInput(event: Event): void {
    const files = (event.target as HTMLInputElement).files;
    if (files) this.addFiles(Array.from(files));
    (event.target as HTMLInputElement).value = '';
  }

  private addFiles(files: File[]): void {
    const newItems: QueuedFile[] = files.map(f => {
      const sizeMb = f.size / (1024 * 1024);
      const tooLarge = sizeMb > MAX_FILE_SIZE_MB;
      const wrongType = !ALLOWED_TYPES.includes(f.type);
      const isValid = !tooLarge && !wrongType;
      return {
        file: f,
        id: `${f.name}-${f.size}-${Date.now()}`,
        sizeLabel: sizeMb < 1 ? `${(f.size / 1024).toFixed(0)} KB` : `${sizeMb.toFixed(1)} MB`,
        isValid,
        error: tooLarge ? `Exceeds ${MAX_FILE_SIZE_MB}MB limit` : wrongType ? 'Unsupported format' : undefined
      };
    });
    this.queue.update(q => [...q, ...newItems]);
  }

  removeFile(id: string): void {
    this.queue.update(q => q.filter(f => f.id !== id));
  }

  clearQueue(): void {
    this.queue.set([]);
  }

  onSubmit(): void {
    if (!this.canSubmit()) return;
    this.isSubmitting.set(true);
    const files = this.queue().filter(f => f.isValid).map(f => f.file);
    this.batchService.createBatch(this.selectedTemplateId(), files).subscribe({
      next: batch => {
        this.isSubmitting.set(false);
        this.toast.success(`Batch ${batch.batchId} created — ${files.length} document(s) queued.`);
        this.router.navigate(['/dashboard']);
      },
      error: (err: HttpErrorResponse) => {
        this.isSubmitting.set(false);
        const detail: string =
          err.error?.Detailed ?? err.error?.Message ?? err.error?.message ?? err.message ?? 'Unknown error';
        this.toast.error(`Batch creation failed: ${detail}`);
      }
    });
  }

  fileIcon(file: File): string {
    if (file.type === 'application/pdf') return 'picture_as_pdf';
    if (file.type.startsWith('image/')) return 'image';
    return 'attach_file';
  }

  templateName(id: string): string {
    return this.templates().find(t => t.id === id)?.name ?? id;
  }
}

