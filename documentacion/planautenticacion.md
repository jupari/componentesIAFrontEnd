

Fetched http://localhost:5010/index.html

Let me fetch the full OpenAPI spec to get all request/response schemas: 



Fetched http://localhost:5010/swagger/v1/swagger.json

Tengo toda la info que necesito. Déjame guardar el plan en sesión y presentártelo. 

Created memory file [](file:///c%3A/Users/Usuario/AppData/Roaming/Code/User/workspaceStorage/a4f9259d38201a9f5abd7e77c25c2824/GitHub.copilot-chat/memory-tool/memories/ODJkNWYwYmQtOTNmOS00YTJlLThjNWUtMmQyZDQ4MTk4NTli/plan.md)

Updated memory file [](file:///c%3A/Users/Usuario/AppData/Roaming/Code/User/workspaceStorage/a4f9259d38201a9f5abd7e77c25c2824/GitHub.copilot-chat/memory-tool/memories/ODJkNWYwYmQtOTNmOS00YTJlLThjNWUtMmQyZDQ4MTk4NTli/plan.md)

Deleted memory [](file:///c%3A/Users/Usuario/AppData/Roaming/Code/User/workspaceStorage/a4f9259d38201a9f5abd7e77c25c2824/GitHub.copilot-chat/memory-tool/memories/ODJkNWYwYmQtOTNmOS00YTJlLThjNWUtMmQyZDQ4MTk4NTli/plan.md)

Created memory file [](file:///c%3A/Users/Usuario/AppData/Roaming/Code/User/workspaceStorage/a4f9259d38201a9f5abd7e77c25c2824/GitHub.copilot-chat/memory-tool/memories/ODJkNWYwYmQtOTNmOS00YTJlLThjNWUtMmQyZDQ4MTk4NTli/plan.md)

Antes de detallar el plan completo, necesito un dato crítico: 

Analyzing your answers...

Perfecto. Aquí está el plan completo:

---

## Plan: Conectar API Real (reemplazar mocks)

El backend corre en `http://localhost:5010`. Se reemplazan todos los `of(...)` mock por llamadas reales `HttpClient`. Los cambios van en 4 fases en cascada: infra → modelos → servicios → componentes.

---

**Fase A — Infraestructura** *(sin dependencias)*

1. proxy.conf.json — cambiar `target` de `:8000` a `http://localhost:5010`
2. environment.ts — cambiar `apiUrl` a `http://localhost:5010`

---

**Fase B — Modelos** *(depende de A)*

3. auth.model.ts — `LoginRequest.email` → `userNameOrEmail: string`
4. template.model.ts — adaptar `Field` para usar `fieldKey`, `dataType`, `description`, `isRequired` (en lugar de `key`, `type`, `instructions`, `required`); `Template.id` es ahora UUID string
5. batch.model.ts — cambiar `Batch.id` → `batchId`; añadir `failedDocuments`; eliminar `templateName` (no viene del API)
6. job.model.ts — `Job.id` → `jobId`; alinear con `JobSummaryDto` (fileName, status, attempts, createdAt) y `JobDetailDto` (+ provider, model, startedAt, finishedAt, errorMessage)
7. result.model.ts — `FieldResult` usa `fieldKey`, `rawValue`, `normalizedValue`, `confidence`, `isValid`, `validationMessage`; `Result` usa `resultId`, `confidenceScore`, `normalizedJson`, `fields`

---

**Fase C — Servicios** *(depende de B, pasos 8–12 paralelos entre sí)*

8. auth.service.ts — `login()` → `POST /api/Auth/login` con `{ userNameOrEmail, password }`; la respuesta es un string token JWT crudo → guardarlo en localStorage como `ledger_token`; decodificar claims del JWT (sin librería — `atob` sobre la parte `.payload.`) para extraer `id`, `email`, `name`, `role` → guardar como `ledger_user`
9. template.service.ts — `getTemplates()` → `GET /api/extraction/templates`; `getTemplate(id)` → `GET /api/extraction/templates/{id}`; `saveTemplate()` → `POST` si sin id, `PUT /api/extraction/templates/{id}` si existe; mapear `FieldResponseDto` → `Field`
10. batch.service.ts:
    - `createBatch(templateId, files, uploadedBy)` → `POST /api/extraction/batches` con `FormData` (`TemplateId`, `UploadedBy`, `files[]`); al recibir `BatchResponseDto` guardarlo en localStorage (`ledger_batches`)
    - `getBatches()` → leer IDs del localStorage; si hay → `forkJoin` de `GET /api/extraction/batches/{id}` por cada uno; si vacío → `of([])`
    - `getBatch(id)` → `GET /api/extraction/batches/{batchId}`
    - `getJobsForBatch(batchId)` → mover aquí desde job.service, `GET /api/extraction/batches/{batchId}/jobs`
11. job.service.ts — `getJob(jobId)` → `GET /api/extraction/jobs/{jobId}`; `retryJob(jobId)` → `POST /api/extraction/jobs/{jobId}/retry`
12. result.service.ts — `getResult(jobId)` → `GET /api/extraction/jobs/{jobId}/result`; mapear `JobResultDto` → `Result`

---

**Fase D — Componentes** *(depende de C)*

13. dashboard.component.ts — `batch.id` → `batch.batchId`; mostrar UUID truncado en lugar de `templateName`
14. upload.component.ts — pasar `uploadedBy` al `createBatch()`; `batchService.getJobsForBatch` ya no está en jobService
15. template-config.component.ts y .html — FormArray usa `fieldKey`, `dataType`, `description`, `isRequired`
16. result-detail.component.ts y .html — `field.value` → `field.normalizedValue ?? field.rawValue`; `field.label` → `field.fieldKey`

---

**Verificación**
1. `npx ng build --configuration development` — zero errores
2. `ng serve` → login con credenciales reales → JWT se guarda en localStorage
3. Templates library carga desde `GET /api/extraction/templates`
4. Upload crea un batch real → verificar en Swagger `GET /batches/{id}`
5. Dashboard muestra batches del localStorage cache con datos reales

---

**Decisiones**
- Login devuelve string JWT → decodificar claims con `atob` nativo (sin librería)
- `templateName` en dashboard → mostrar `templateId` truncado a 8 chars
- `users.component` → permanece en mock (sin API de usuarios en el swagger)
