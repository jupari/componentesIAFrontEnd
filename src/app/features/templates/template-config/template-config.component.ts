import { Component, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TitleCasePipe } from '@angular/common';
import { TemplateService } from '../../../services/template.service';
import { ToastService } from '../../../services/toast.service';
import { Field, FieldType } from '../../../models/template.model';

interface FieldForm {
  name: string;
  key: string;
  type: FieldType;
  instructions: string;
  required: boolean;
}

@Component({
  selector: 'app-template-config',
  imports: [RouterLink, ReactiveFormsModule, TitleCasePipe],
  templateUrl: './template-config.component.html'
})
export class TemplateConfigComponent implements OnInit {
  readonly id = input<string>('');

  private fb       = inject(FormBuilder);
  private service  = inject(TemplateService);
  private toast    = inject(ToastService);

  readonly isNew    = signal(false);
  readonly isSaving = signal(false);

  readonly form = this.fb.group({
    name:  ['', Validators.required],
    description: [''],
    fields: this.fb.array<FormGroup>([])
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
    });
  }

  private buildFieldGroup(f?: Partial<FieldForm>): FormGroup {
    return this.fb.group({
      name:         [f?.name ?? '', Validators.required],
      key:          [f?.key ?? ''],
      type:         [f?.type ?? 'string'],
      instructions: [f?.instructions ?? ''],
      required:     [f?.required ?? false]
    });
  }

  addField(): void {
    this.fieldsArray.push(this.buildFieldGroup());
    this.updatePreview();
  }

  private addFieldFromModel(f: Field): void {
    this.fieldsArray.push(this.buildFieldGroup({
      name: f.name, key: f.name.toLowerCase().replace(/\s+/g, '_'),
      type: f.type, instructions: f.description, required: f.required
    }));
  }

  removeField(index: number): void {
    this.fieldsArray.removeAt(index);
    this.updatePreview();
  }

  updatePreview(): void {
    const obj: Record<string, unknown> = {};
    this.fieldsArray.controls.forEach(ctrl => {
      const key = ctrl.value.key || ctrl.value.name?.toLowerCase().replace(/\s+/g, '_') || 'field';
      const type = ctrl.value.type as FieldType;
      obj[key] = type === 'number' ? 0 : type === 'date' ? 'YYYY-MM-DD' : type === 'boolean' ? false : type === 'array' ? [] : '';
    });
    this.jsonPreview.set(JSON.stringify(obj, null, 2));
  }

  onSave(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.isSaving.set(true);
    // Simulate save — replace with real HTTP call
    setTimeout(() => {
      this.isSaving.set(false);
      this.toast.success('Template saved successfully.');
    }, 600);
  }
}

