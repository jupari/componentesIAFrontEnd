\# Plan: Frontend Angular para ComponentesIA



\## Objetivo

Construir una SPA en Angular que permita:

\- Subir lotes de documentos (PDF, imágenes)

\- Seleccionar plantilla de extracción

\- Consultar estado de procesamiento por lote/job

\- Visualizar y descargar resultados JSON

\- Validar y corregir campos manualmente (opcional)

\- Experiencia de usuario clara y responsiva



\## Fases



\### Fase 1: Setup y estructura base

\- Crear proyecto Angular (`ng new componentes-ia-frontend`)

\- Configurar Angular Material y estilos base

\- Estructura de carpetas: `core/`, `shared/`, `features/`, `services/`, `models/`

\- Configurar proxy para desarrollo (`proxy.conf.json`) apuntando a la API backend



\### Fase 2: Autenticación (si aplica)

\- (Opcional) Implementar login simple (JWT/localstorage)

\- Guardar token y manejar expiración



\### Fase 3: Gestión de plantillas

\- Listar plantillas disponibles (`GET /api/extraction/templates`)

\- Crear/editar plantilla (solo admins, opcional)

\- Selección de plantilla para carga de documentos



\### Fase 4: Carga de documentos y creación de lote

\- Formulario para seleccionar plantilla y subir múltiples archivos

\- Validaciones de tipo/tamaño

\- Llamar a `POST /api/extraction/batches` (form-data)

\- Mostrar batchId y resumen inicial



\### Fase 5: Consulta y visualización de lotes

\- Listar lotes recientes del usuario

\- Detalle de lote: progreso, jobs, estado

\- Polling o WebSocket para refrescar estado

\- Visualización de jobs y resultados por documento



\### Fase 6: Visualización y validación de resultados

\- Mostrar JSON estructurado por documento

\- Resaltar campos con baja confianza o errores

\- Permitir edición/corrección manual (opcional)

\- Descargar JSON o exportar a Excel



\### Fase 7: Experiencia de usuario y detalles

\- Feedback visual (spinners, alerts, toasts)

\- Manejo de errores de red y validaciones

\- Responsive design (Angular Material breakpoints)

\- Accesibilidad básica



\### Fase 8: Despliegue y documentación

\- Scripts de build y deploy (`ng build --configuration production`)

\- Documentar configuración de entorno (`environment.ts`)

\- Instrucciones para desarrolladores y usuarios finales



\## Modelos y servicios clave

\- `TemplateService` — CRUD de plantillas

\- `BatchService` — carga y consulta de lotes

\- `JobService` — consulta de jobs/resultados

\- `ApiInterceptor` — manejo de errores y baseURL

\- Modelos: `Template`, `Field`, `Batch`, `Job`, `Result`



\## Endpoints backend a consumir

\- `GET /api/extraction/templates`

\- `POST /api/extraction/batches`

\- `GET /api/extraction/batches/{batchId}`

\- `GET /api/extraction/batches/{batchId}/jobs`

\- `GET /api/extraction/jobs/{jobId}`

\- `GET /api/extraction/jobs/{jobId}/result`

\- `POST /api/extraction/jobs/{jobId}/retry`



\## Consideraciones

\- El backend ya soporta CORS y respuestas JSON

\- Usar Angular Material para UI rápida y accesible

\- El proxy de desarrollo (`proxy.conf.json`) evita problemas de CORS en local

\- El diseño debe ser mobile-friendly

\- El código debe estar documentado y ser fácil de mantener



\## Siguientes pasos

1\. Crear el proyecto base Angular

2\. Configurar proxy y entorno

3\. Implementar feature de carga y consulta de lotes

4\. Iterar sobre visualización y validación de resultados



