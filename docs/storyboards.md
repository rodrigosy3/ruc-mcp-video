# Storyboards Espaciales y Diagrama Maestro — `ruc-mcp-video`

> **Uso dual:**
> 1. Referencia espacial 16:9 obligatoria para `frontend-ui` (qué zona ocupa cada bloque en `1920x1080`).
> 2. Bloque **Mermaid** limpio en la Sección 1 listo para copiar y pegar en **Excalidraw** (`Insert -> Mermaid to Excalidraw`) para compartir visualmente con el docente.

---

## 1. Diagrama Maestro del Flujo del Video (Copiar y Pegar en Excalidraw)

```mermaid
flowchart LR
    HUD["HUD Superior Persistente: 01/05 a 05/05 + Progreso"]

    E1["Escena 1 (32s) - Que es MCP: FORM 01 Manual vs MCP + ChatGPT -> POST /mcp -> Backend"]
    E2["Escena 2 (34s) - Capa sobre App Existente: Dashboard RUC + app/main.py /mcp + 5 Tools"]
    E3["Escena 3 (40s) - Seguridad Zero Trust: OAuth 2.1 DCR/PKCE + SUNAT Mod-11 + Anti-sobrescritura"]
    E4["Escena 4 (44s) - RBAC en Vivo: Pantalla dividida Chat vs Dashboard (viewer, operator, admin)"]
    E5["Escena 5 (32s) - Adopcion en tu Servidor: FORM 02 .NET/Python/Node + Prompt Agente Unico + Carpeta mcp/"]

    E1 -->|"slide 0.5s"| E2
    E2 -->|"wipe 0.5s"| E3
    E3 -->|"slide 0.5s"| E4
    E4 -->|"fade 0.5s"| E5

    HUD -.-> E1
    HUD -.-> E5
```

---

## 2. Distribución Espacial 16:9 por Escena (`1920x1080`)

### Marco Global Persistente (Todas las Escenas)
```text
+----------------------------------------------------------------------------------+
| [01 / 05]  TÍTULO DE SECCIÓN ACTIVA                    [====>-----------] 01:12 | <- SectionHud (54px)
+----------------------------------------------------------------------------------+
|                                                                                  |
|                          ÁREA SEGURA DE ESCENA (1820 x 870)                      |
|                     (Márgenes laterales 50px · Sin contenido en bordes)          |
|                                                                                  |
+----------------------------------------------------------------------------------+
|         [ Subtítulo sincronizado — máx. 2 líneas, fondo translúcido ]            | <- SubtitleOverlay (96px)
+----------------------------------------------------------------------------------+
```

### Escena 1 — `Scene01McpBridge` (Bloque `FORM 01` + Puente MCP)
```text
+----------------------------------------------------------------------------------+
| [FORM 01 — FONDO CLARO #F4F3EE]                                                  |
|   +------------------------------------+    +--------------------------------+   |
|   | PROCESO MANUAL (Tachado #FF4D2D)   |    | AUTOMATIZADO CON MCP (#56D364) |   |
|   | 1. Buscar RUC en web               | -> | 1. Prompt natural en ChatGPT   |   |
|   | 2. Copiar campos uno a uno         |    | 2. ChatGPT invoca tool MCP     |   |
|   | 3. Abrir app y tipear formulario   |    | 3. Backend valida y guarda     |   |
|   +------------------------------------+    +--------------------------------+   |
+----------------------------------------------------------------------------------+
```

### Escena 2 — `Scene02AppIntegration` (Split Código vs. Arquitectura + 5 Tools)
```text
+----------------------------------------------------------------------------------+
|  +---------------------------------+     +------------------------------------+  |
|  | app/main.py (CodeBlock)         |     | ARQUITECTURA DE CAPA ENVOLVENTE    |  |
|  |  > app.mount("/mcp", ...)       | ==> |   [ /mcp (stateless_http=True) ]   |  |
|  |  > app.include_router(dash)     |     |                 |                  |  |
|  |  (Líneas inactivas al 35%)      |     |   [ RucService + PostgreSQL ]      |  |
|  +---------------------------------+     +------------------------------------+  |
|  [ get_ruc ] [ search_rucs ] [ create_ruc ] [ update_ruc ] [ delete_ruc* ]       |
+----------------------------------------------------------------------------------+
```

### Escena 3 — `Scene03ZeroTrustSecurity` (OAuth 2.1 + Mod-11 + Anti-sobrescritura)
```text
+----------------------------------------------------------------------------------+
| FASE A (0-14s):  [Cliente MCP] --401/DCR/PKCE--> [oauth_routes] --JWT(role)-->   |
| FASE B (14-27s): [2][0][6][0][1][8][2][0][1][1]|[1]   vs.   20601820112 (422)    |
|                  Pesos: 5 4 3 2 7 6 5 4 3 2 -> Suma 98 -> 11 - (98%11) = 1       |
| FASE C (27-39s): create_ruc(existe) -> CONFLICT_EXISTS -> Confirm -> update_ruc  |
+----------------------------------------------------------------------------------+
```

### Escena 4 — `Scene04RbacAuditDemo` (Split Workspace 42% / 58%)
```text
+----------------------------------------------------------------------------------+
| +------------------------------+  +--------------------------------------------+ |
| | CHAT / CLIENTE MCP (42%)     |  | DASHBOARD SSR `/` (58%)                    | |
| | [Rol Activo: viewer/op/admin]|  | [ALLOWED: 2] [DENIED: 2] [ERROR: 0]        | |
| |                              |  | Tabs: [Directorio RUC] [*Auditoría MCP*]   | |
| | > Burbuja prompt usuario     |  | +----------------------------------------+ | |
| | < Respuesta + JSON-RPC card  |  | | viewer   | get_ruc    | ALLOWED        | | |
| |   (tools/list: 2 / 4 / 5)    |  | | viewer   | create_ruc | DENIED (403)   | | |
| |                              |  | | operator | delete_ruc | DENIED (403)   | | |
| |                              |  | | admin    | delete_ruc | ALLOWED+reason | | |
| +------------------------------+  +--------------------------------------------+ |
+----------------------------------------------------------------------------------+
```

### Escena 5 — `Scene05AdoptInYourServer` (`FORM 02` + Prompt Agente Único + Carpeta `mcp/`)
```text
+----------------------------------------------------------------------------------+
| FASE A (0-9s, FORM 02 Claro): [*.NET / C#*] [Python] [Node / TS] [Java]          |
| FASE B (9-20s, CAD Oscuro):                                                      |
|   +-----------------------------------+   +----------------------------------+   |
|   | PROMPT PARA TU AGENTE ÚNICO       |   | ESTRUCTURA QUE GENERA EN TU REPO |   |
|   | 1. Audita stack y endpoints       |=> | tu-proyecto/                     |   |
|   | 2. Instala SDK MCP oficial (.NET) |   | └── mcp/                         |   |
|   | 3. Crea capa /mcp + OAuth + Audit |   |     ├── server (transporte HTTP) |   |
|   +-----------------------------------+   |     ├── tools  (llama endpoints) |   |
|                                           |     ├── auth   (OAuth 2.1 RBAC)  |   |
|                                           |     └── audit  (audit_logs)      |   |
+----------------------------------------------------------------------------------+
```