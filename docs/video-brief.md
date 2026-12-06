# Video Brief — `ruc-mcp-demo` (Guía Puente para Remotion)

> **Propósito:** Documento puente entre el repositorio implementado `ruc-mcp-demo` y el proyecto independiente de animación/video tutorial en Remotion. Todos los nombres de archivos, rutas HTTP, herramientas MCP, tokens de diseño y flujos aquí descritos corresponden al código real verificado del proyecto.

---

## 1. Resumen Ejecutivo del Flujo Completo

`ruc-mcp-demo` es un monolito en Python (`FastAPI` + SDK oficial `mcp` + `PostgreSQL` + `Jinja2`) que demuestra cómo conectar un cliente LLM remoto (por ejemplo, ChatGPT Web/Móvil o MCP Inspector) a una base de datos corporativa de contribuyentes peruanos (RUC SUNAT) aplicando principios **Zero Trust**:

1. **Descubrimiento y Registro Dinámico (OAuth 2.1):** El cliente intenta conectar a `/mcp` sin token; recibe `401 Unauthorized` con cabecera `WWW-Authenticate` apuntando a `/.well-known/oauth-protected-resource`. Descubre el servidor de autorización (`/.well-known/oauth-authorization-server`) y se registra automáticamente vía DCR (`POST /oauth/register`).
2. **Autenticación Humana con PKCE (`S256`):** El usuario inicia sesión en `GET/POST /oauth/authorize` con uno de los tres roles demo (`viewer`, `operator` o `admin`), emite un código temporal de un solo uso y el cliente lo intercambia en `POST /oauth/token` validando `code_verifier` para obtener un JWT `HS256` (TTL 240 min) con el rol embebido.
3. **Intención del Usuario en ChatGPT -> Transporte Streamable HTTP:** Cuando el usuario pide investigar o registrar un RUC (ej. `20601820111`), ChatGPT envía llamadas JSON-RPC sobre HTTP a `/mcp` con `Authorization: Bearer <jwt>`.
4. **Doble Capa RBAC (`app/mcp/rbac.py` + `app/mcp/server.py`):**
   - *Capa 1 (`tools/list`):* El middleware `_rbac_mcp_middleware` oculta al LLM las herramientas que su rol no tiene autorizadas (`viewer` ve 2, `operator` ve 4, `admin` ve 5).
   - *Capa 2 (`tools/call`):* Si se fuerza una llamada no permitida (ej. `viewer` invocando `create_ruc` o `operator` invocando `delete_ruc`), el servidor bloquea la ejecución, responde `FORBIDDEN` (`isError: true`) y registra `DENIED` en `audit_logs`.
5. **Validación SUNAT Módulo 11 y Anti-sobrescritura:** `RucCreateDTO` (`app/schemas/ruc.py`) valida los 11 dígitos, prefijo (`10`, `15`, `17`, `20`) y dígito verificador módulo 11. Si el RUC ya existe, `create_ruc` rechaza sobrescribir, registra `DENIED` y devuelve `CONFLICT_EXISTS` con `existing_record` para que el usuario confirme antes de invocar `update_ruc`.
6. **Observabilidad en Tiempo Real (Dashboard SSR en `/`):** El navegador consulta `GET /` (y APIs `/api/v1/rucs`, `/api/v1/audit-logs`), mostrando el padrón de RUCs, los bloqueos `DENIED` y operaciones `ALLOWED`/`ERROR` en `audit_logs`, además de un modal de alta manual (`POST /api/v1/rucs`) para inspeccionar la estructura `RucCreateDTO` en vivo.

---

## 2. Árbol Real de Directorios y Rol de Cada Pieza

```text
ruc-mcp-demo/
├── app/
│   ├── main.py                      # Ensambla FastAPI, lifespan (seed + session_manager), rutas y mount ASGI de /mcp y /static.
│   ├── core/
│   │   ├── config.py                # Carga y valida variables de entorno (DATABASE_URL, JWT_SECRET_KEY, BASE_URL, usuarios seed).
│   │   ├── exceptions.py            # Manejadores globales de errores (404, 409 Conflict, 422 Pydantic, 500) en JSON estructurado.
│   │   └── security.py              # Hashing Argon2id, generación/verificación CSRF, PKCE S256 y emisión/validación JWT HS256.
│   ├── db/
│   │   ├── models.py                # Modelos ORM SQLAlchemy 2.0: users, oauth_clients, oauth_auth_codes, rucs (JSONB) y audit_logs.
│   │   ├── seed.py                  # Carga idempotente inicial de roles (viewer, operator, admin) y RUC muestra 20601820111.
│   │   └── session.py               # Motor asyncpg, fábrica de sesiones asíncronas y chequeo de salud de PostgreSQL.
│   ├── schemas/
│   │   ├── ruc.py                   # DTOs estrictos (RucCreateDTO, RucUpdateDTO, RucDetailDTO) y validador SUNAT módulo 11.
│   │   ├── oauth.py                 # Contratos Pydantic para RFC 9728, RFC 8414, DCR (/oauth/register), PKCE y TokenResponse.
│   │   └── audit.py                 # DTOs paginados y KPIs (ALLOWED, DENIED, ERROR) para GET /api/v1/audit-logs.
│   ├── repositories/
│   │   ├── user_repository.py       # Consultas de usuarios por username/id para autenticación y seed.
│   │   ├── oauth_repository.py      # Persistencia de clientes DCR y códigos PKCE temporales con marcado atómico de uso único.
│   │   ├── ruc_repository.py        # Búsqueda filtrada, conteos KPI y operaciones CRUD sobre la tabla rucs.
│   │   └── audit_repository.py      # Inserción y consulta filtrada de eventos forenses en audit_logs.
│   ├── services/
│   │   ├── oauth_service.py         # Flujo completo OAuth 2.1: metadatos, anti-Open Redirect en DCR, PKCE S256 y JWT.
│   │   ├── ruc_service.py           # Reglas de negocio RUC: RBAC MCP, anti-sobrescritura (CONFLICT_EXISTS) y alta manual web.
│   │   └── audit_service.py         # Registro centralizado de decisiones ALLOWED, DENIED y ERROR en audit_logs.
│   ├── mcp/
│   │   ├── rbac.py                  # Matriz estática de permisos por rol (viewer: 2, operator: 4, admin: 5 herramientas).
│   │   └── server.py                # Servidor MCPServer (/mcp Streamable HTTP stateless), guardia Bearer JWT y middleware RBAC.
│   └── api/
│       ├── health_routes.py         # Endpoint GET /health (200 ok / 503 degraded) validando conectividad real con PostgreSQL.
│       ├── oauth_routes.py          # Endpoints /.well-known/*, /oauth/register, /oauth/authorize (CSRF) y /oauth/token.
│       └── dashboard_routes.py      # Rutas del Dashboard SSR (GET /), lectura (/api/v1/rucs, /api/v1/audit-logs) y POST /api/v1/rucs.
├── migrations/
│   └── versions/0001_initial_schema.py  # Migración Alembic inicial con las 5 tablas e índices en PostgreSQL.
├── templates/
│   ├── base.html                    # Layout base HTML5 SSR sin dependencias CDN externas.
│   ├── dashboard.html               # Vista principal del Dashboard con pestañas Directorio RUC y Auditoría MCP.
│   ├── oauth_login.html             # Pantalla de consentimiento y login OAuth 2.1 para autorizar al cliente MCP.
│   └── partials/                    # Componentes Jinja2: header, kpi_strip, ruc_tab, audit_tab, ruc_detail_modal y ruc_create_modal.
├── static/
│   ├── css/                         # tokens.css (paleta grafito institucional) y app.css (tablas compactas, badges y modales).
│   └── js/                          # Cliente tipado api.js, controlador dashboard.js, modales modal.js y mocks.js.
├── tests/
│   ├── unit/                        # Pruebas unitarias aisladas (Mod-11, PKCE, RBAC, /health y alta manual).
│   └── integration/                 # Pruebas E2E reales contra PostgreSQL (OAuth -> MCP -> RBAC -> Dashboard y compuerta AppSec/XSS).
├── Dockerfile                       # Imagen multi-stage Python non-root (uid 10001) con HEALTHCHECK integrado.
├── docker-compose.yml               # Servicio PostgreSQL local para desarrollo y pruebas de integración.
└── railway.toml                     # Configuración de despliegue y healthcheck /health para Railway.
```

---

## 3. Secuencia Pedagógica Recomendada por Escenas (Remotion)

> **Estética visual sugerida (alineada a `AGENTS.md` §5):** Fondo grafito oscuro (`#111418`), tarjetas (`#171B21`), bordes finos (`#262C36`), acento azul técnico (`#4C8DFF`), estados semánticos `#56D364` (`ALLOWED` / `ACTIVO`), `#FF7B72` (`DENIED` / `FORBIDDEN`) y `#E3B341` (`ERROR` / `CONFLICT_EXISTS`), con tipografía monoespaciada tabular para RUCs, tokens y JSON.

### Escena 1 — Qué es MCP y Arquitectura Cliente-Servidor (~45-60s)
- **Objetivo didáctico:** Explicar por qué un LLM no debe conectarse directamente a SQL y cómo MCP estandariza herramientas tipadas sobre HTTP remoto.
- **Elementos visuales a animar:**
  1. Diagrama izquierda -> centro -> derecha: `ChatGPT / MCP Inspector` -> `POST /mcp (Streamable HTTP JSON)` -> `app/mcp/server.py` -> `PostgreSQL`.
  2. Resaltar en el árbol de código `app/main.py` montando `/mcp` en modo `stateless_http=True` junto al Dashboard `/` en un único monolito FastAPI.
  3. Mostrar el catálogo completo de 5 herramientas (`get_ruc`, `search_rucs`, `create_ruc`, `update_ruc`, `delete_ruc`) y sus anotaciones (`read_only_hint`, `destructive_hint`).

### Escena 2 — Seguridad OAuth 2.1 + DCR + PKCE `S256` (~60-75s)
- **Objetivo didáctico:** Mostrar cómo un servidor MCP remoto identifica y autentica al usuario antes de exponer cualquier herramienta.
- **Elementos visuales a animar:**
  1. Animar el rechazo inicial: petición sin token a `/mcp` -> `401 Unauthorized` + header `WWW-Authenticate: Bearer resource_metadata=".../.well-known/oauth-protected-resource"`.
  2. Secuencia de handshake en `app/api/oauth_routes.py`:
     - Descubrimiento (`/.well-known/oauth-authorization-server`).
     - Registro dinámico DCR (`POST /oauth/register`) generando `client_id` y validando `redirect_uris`.
     - Login humano en `oauth_login.html` (`GET/POST /oauth/authorize`) con token CSRF y `code_challenge` (`S256`).
     - Canje en `POST /oauth/token` verificando `SHA256(code_verifier) == code_challenge` y marcando el código como usado (*anti-replay*).
  3. Desglose animado del JWT `HS256` resultante destacando el *claim* `role` (`viewer` / `operator` / `admin`) que viajará en cada petición a `/mcp`.

### Escena 3 — Validación SUNAT Módulo 11 y Regla Anti-sobrescritura (~60s)
- **Objetivo didáctico:** Explicar el principio *Zero Trust* aplicado a los parámetros generados por un LLM (alucinaciones y sobrescritura accidental).
- **Elementos visuales a animar:**
  1. **Desglose matemático de `app/schemas/ruc.py` (`validate_sunat_ruc`):** tomar el RUC `20601820111`, validar prefijo `20` (`10`/`15`/`17`/`20`), multiplicar los primeros 10 dígitos por los pesos `(5, 4, 3, 2, 7, 6, 5, 4, 3, 2)`, calcular `11 - (suma % 11)` y contrastar un RUC válido (`20601820111` -> verde) contra uno alterado (`20601820112` -> rojo `VALIDATION_ERROR`).
  2. **Flujo en dos pasos (`ADR-003`):**
     - Mostrar brevemente el modal `"Registrar RUC"` del Dashboard exponiendo la estructura de 14 campos de `RucCreateDTO` (5 obligatorios + 9 opcionales incluido `extra_data` JSONB).
     - Animar a ChatGPT llamando a `create_ruc` con un RUC ya existente -> `RucService.mcp_create_ruc` **bloquea la sobrescritura**, registra `DENIED` en `audit_logs` y responde `CONFLICT_EXISTS` + `existing_record` -> el LLM pide confirmación humana -> ejecuta `update_ruc` fusionando claves en `extra_data`.

### Escena 4 — Demo en Vivo: `viewer` vs `operator` vs `admin` en el Dashboard (~75-90s)
- **Objetivo didáctico:** Probar visualmente la doble capa RBAC (`tools/list` + `tools/call`) y su rastro forense inmediato en el Dashboard.
- **Elementos visuales a animar (pantalla dividida: Cliente MCP / ChatGPT arriba o izquierda + Dashboard `/` abajo o derecha):**
  1. **Rol `viewer`:**
     - `tools/list` devuelve solo 2 herramientas (`get_ruc`, `search_rucs`).
     - Ejecución de `get_ruc("20601820111")` -> `ALLOWED` (verde en pestaña **Auditoría MCP**).
     - Intento forzado de `create_ruc` o `delete_ruc` -> `_rbac_mcp_middleware` responde `FORBIDDEN` (`isError: true`) -> aparece fila roja `DENIED` en `audit_logs` y sube el KPI de bloqueos.
  2. **Rol `operator`:**
     - `tools/list` habilita 4 herramientas (`get_ruc`, `search_rucs`, `create_ruc`, `update_ruc`).
     - Crea un nuevo RUC válido y aparece en la pestaña **Directorio RUC** + modal de detalle JSONB.
     - Intento de `delete_ruc` -> bloqueado (`DENIED` rojo en `audit_logs`).
  3. **Rol `admin`:**
     - `tools/list` expone las 5 herramientas.
     - Ejecuta `delete_ruc` con `reason` obligatorio (>= 5 caracteres) -> `ALLOWED` con el motivo guardado en `audit_logs.detail`.
- **Cierre:** Recapitulación de los 3 pilares mostrados en pantalla: **OAuth 2.1 (Identidad)** + **Pydantic Mod-11 (Integridad)** + **RBAC doble capa + `audit_logs` (Control y Trazabilidad)**.
