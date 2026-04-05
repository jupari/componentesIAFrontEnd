import { Component, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TitleCasePipe } from '@angular/common';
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
export class TemplateConfigComponent implements OnInit {
  readonly id = input<string>('');

  private fb       = inject(FormBuilder);
  private service  = inject(TemplateService);
  private toast    = inject(ToastService);

  readonly isNew    = signal(false);
  readonly isSaving = signal(false);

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

  onSave(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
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
      next:  () => { this.isSaving.set(false); this.toast.success('Template saved successfully.'); },
      error: () => { this.isSaving.set(false); this.toast.error('Failed to save template.'); }
    });
  }
}

