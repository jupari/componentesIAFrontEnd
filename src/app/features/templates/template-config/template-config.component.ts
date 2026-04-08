import { Component, ElementRef, inject, input, OnDestroy, OnInit, signal, ViewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TitleCasePipe } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { TemplateService } from '../../../services/template.service';
import { ToastService } from '../../../services/toast.service';
import { Field, FieldType, Template, CreateFieldRequest } from '../../../models/template.model';

interface FieldForm {
  label: string;
  fieldKey: string;
  dataType: FieldType;
  description: string;
  isRequired: boolean;
}

@Component({
  selector: 'app-template-config',
  imports: [RouterLink, ReactiveFormsModule, TitleCasePipe],
  templateUrl: './template-config.component.html'
})
export class TemplateConfigComponent implements OnInit, OnDestroy {
  readonly id = input<string>('');

  @ViewChild('sampleInput') sampleInput!: ElementRef<HTMLInputElement>;

  private fb       = inject(FormBuilder);
  private service  = inject(TemplateService);
  private toast    = inject(ToastService);
  private sanitizer = inject(DomSanitizer);
  private router   = inject(Router);

  readonly isNew    = signal(false);
  readonly isSaving = signal(false);

  // Sample document
  readonly sampleFile    = signal<File | null>(null);
  readonly sampleUrl     = signal<string | null>(null);
  readonly sampleSafeUrl = signal<SafeResourceUrl | null>(null);
  readonly isDragOver    = signal(false);

  ngOnDestroy(): void {
    const url = this.sampleUrl();
    if (url) URL.revokeObjectURL(url);
  }

  readonly form = this.fb.group({
    name:        ['', Validators.required],
    description: [''],
    fields:      this.fb.array<FormGroup>([])
  });

  get fieldsArray(): FormArray<FormGroup> {
    return this.form.get('fields') as FormArray<FormGroup>;
  }

  readonly fieldTypes: FieldType[] = ['string', 'number', 'date', 'boolean', 'array'];

  readonly jsonPreview = signal<string>('{}');

  ngOnInit(): void {
    const templateId = this.id();
    if (!templateId || templateId === 'new') {
      this.isNew.set(true);
      this.addField();
      return;
    }
    this.service.getTemplate(templateId).subscribe(t => {
      if (!t) return;
      this.form.patchValue({ name: t.name, description: t.description });
      t.fields.forEach(f => this.addFieldFromModel(f));
      this.updatePreview();
      if (t.sampleDocumentPath) {
        this.service.downloadSample(templateId).subscribe(blob => {
          const fileName = t.sampleDocumentPath!.split('/').pop() ?? 'sample.pdf';
          const file = new File([blob], fileName, { type: blob.type || 'application/pdf' });
          this.setSampleFile(file);
        });
      }
    });
  }

  private buildFieldGroup(f?: Partial<FieldForm>): FormGroup {
    return this.fb.group({
      label:       [f?.label       ?? '', Validators.required],
      fieldKey:    [f?.fieldKey    ?? ''],
      dataType:    [f?.dataType    ?? 'string'],
      description: [f?.description ?? ''],
      isRequired:  [f?.isRequired  ?? false]
    });
  }

  addField(): void {
    this.fieldsArray.push(this.buildFieldGroup());
    this.updatePreview();
  }

  private addFieldFromModel(f: Field): void {
    this.fieldsArray.push(this.buildFieldGroup({
      label:       f.label,
      fieldKey:    f.fieldKey,
      dataType:    f.dataType as FieldType,
      description: f.description ?? '',
      isRequired:  f.isRequired
    }));
  }

  removeField(index: number): void {
    this.fieldsArray.removeAt(index);
    this.updatePreview();
  }

  updatePreview(): void {
    const obj: Record<string, unknown> = {};
    this.fieldsArray.controls.forEach(ctrl => {
      const key  = ctrl.value.fieldKey || ctrl.value.label?.toLowerCase().replace(/\s+/g, '_') || 'field';
      const type = ctrl.value.dataType as FieldType;
      obj[key] = type === 'number' ? 0 : type === 'date' ? 'YYYY-MM-DD' : type === 'boolean' ? false : type === 'array' ? [] : '';
    });
    this.jsonPreview.set(JSON.stringify(obj, null, 2));
  }

  // ── Sample document handlers ─────────────────────────────────────────────

  openFilePicker(): void {
    this.sampleInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.setSampleFile(file);
  }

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
    const file = event.dataTransfer?.files?.[0];
    if (file) this.setSampleFile(file);
  }

  private setSampleFile(file: File): void {
    const prev = this.sampleUrl();
    if (prev) URL.revokeObjectURL(prev);
    const url = URL.createObjectURL(file);
    this.sampleFile.set(file);
    this.sampleUrl.set(url);
    this.sampleSafeUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(url));
  }

  removeSample(): void {
    const url = this.sampleUrl();
    if (url) URL.revokeObjectURL(url);
    this.sampleFile.set(null);
    this.sampleUrl.set(null);
    this.sampleSafeUrl.set(null);
    this.sampleInput.nativeElement.value = '';
  }

  onSave(): void {
    this.isSaving.set(true);

    const formVal = this.form.value;
    const template: Template = {
      id:          this.isNew() ? '' : this.id(),
      name:        formVal.name!,
      code:        formVal.name!.toUpperCase().replace(/\s+/g, '_'),
      description: formVal.description,
      isActive:    true,
      createdAt:   new Date().toISOString(),
      fields:      [],
      aiProvider:  null,
      modelName:   null
    };

    const fields: CreateFieldRequest[] = this.fieldsArray.controls.map((ctrl, i) => ({
      fieldKey:    ctrl.value.fieldKey || ctrl.value.label.toLowerCase().replace(/\s+/g, '_'),
      label:       ctrl.value.label,
      description: ctrl.value.description,
      dataType:    ctrl.value.dataType,
      isRequired:  ctrl.value.isRequired,
      order:       i
    }));

    this.service.saveTemplate(template, fields).subscribe({
      next:  (saved) => {
        const file = this.sampleFile();
        if (file) {
          this.service.uploadSample(saved.id, file).subscribe({
            next:  () => {
              this.isSaving.set(false);
              this.toast.success('Template saved successfully.');
              if (this.isNew()) this.router.navigate(['/templates', saved.id]);
            },
            error: () => {
              this.isSaving.set(false);
              this.toast.error('Template saved but sample upload failed.');
              if (this.isNew()) this.router.navigate(['/templates', saved.id]);
            }
          });
        } else {
          this.isSaving.set(false);
          this.toast.success('Template saved successfully.');
          if (this.isNew()) this.router.navigate(['/templates', saved.id]);
        }
      },
      error: () => { this.isSaving.set(false); this.toast.error('Failed to save template.'); }
    });
  }
}

