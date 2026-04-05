import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TemplateService } from '../../../services/template.service';
import { Template } from '../../../models/template.model';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-templates-library',
  imports: [RouterLink],
  templateUrl: './templates-library.component.html'
})
export class TemplatesLibraryComponent {
  private service = inject(TemplateService);

  readonly allTemplates = toSignal(this.service.getTemplates(), { initialValue: [] as Template[] });
  readonly search = signal('');

  readonly templates = computed(() => {
    const q = this.search().toLowerCase();
    if (!q) return this.allTemplates();
    return this.allTemplates().filter(t =>
      t.name.toLowerCase().includes(q) ||
      (t.description ?? '').toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q)
    );
  });

  readonly stats = computed(() => {
    const all = this.allTemplates();
    return {
      total: all.length,
      totalFields: all.reduce((s, t) => s + t.fields.length, 0)
    };
  });

  onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  fieldCountLabel(t: Template): string {
    return `${t.fields.length} field${t.fields.length !== 1 ? 's' : ''}`;
  }

  cardAccentClass(index: number): string {
    const classes = ['bg-secondary-container', 'bg-primary-fixed', 'bg-tertiary-fixed'];
    return classes[index % classes.length];
  }

  cardIconClass(index: number): string {
    const classes = ['text-primary', 'text-primary', 'text-tertiary'];
    return classes[index % classes.length];
  }

  cardIcons = ['receipt_long', 'shopping_cart', 'gavel', 'description', 'medical_services', 'request_quote'];
  cardIcon(index: number): string {
    return this.cardIcons[index % this.cardIcons.length];
  }

  relativeDate(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    const weeks = Math.floor(days / 7);
    if (weeks < 5) return `${weeks}w ago`;
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
}

