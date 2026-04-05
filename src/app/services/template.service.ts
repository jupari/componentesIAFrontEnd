import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Template, CreateTemplateRequest } from '../models/template.model';

@Injectable({ providedIn: 'root' })
export class TemplateService {
  constructor(private http: HttpClient) {}

  getTemplates(): Observable<Template[]> {
    return this.http.get<Template[]>('/api/extraction/templates');
  }

  getTemplate(id: string): Observable<Template> {
    return this.http.get<Template>(`/api/extraction/templates/${id}`);
  }

  createTemplate(body: CreateTemplateRequest): Observable<Template> {
    return this.http.post<Template>('/api/extraction/templates', body);
  }

  updateTemplate(id: string, body: CreateTemplateRequest): Observable<Template> {
    return this.http.put<Template>(`/api/extraction/templates/${id}`, body);
  }

  saveTemplate(template: Template, fields: CreateTemplateRequest['fields']): Observable<Template> {
    const body: CreateTemplateRequest = {
      name: template.name,
      code: template.code,
      description: template.description ?? undefined,
      fields
    };
    return template.id
      ? this.updateTemplate(template.id, body)
      : this.createTemplate(body);
  }
}

