/**
 * Fixtures determinísticos de `ruc-mcp-video`.
 *
 * Fuente de verdad funcional: `docs/video-brief.md` (fidelidad estricta a `ruc-mcp-demo`).
 * Sin backend vivo: todos los tokens, claves y payloads son SINTÉTICOS e ilustrativos.
 * Dominio sintético reservado (RFC 2606): `ruc-mcp-demo.example`.
 */

// ---------------------------------------------------------------------------
// Roles y catálogo de herramientas MCP
// ---------------------------------------------------------------------------

export type RoleName = "viewer" | "operator" | "admin";

export type ToolName = "get_ruc" | "search_rucs" | "create_ruc" | "update_ruc" | "delete_ruc";

export interface McpToolFixture {
  readonly name: ToolName;
  /** Descripción visible en pantalla (español). */
  readonly description: string;
  /** Anotación MCP `read_only_hint`. */
  readonly readOnlyHint: boolean;
  /** Anotación MCP `destructive_hint`. */
  readonly destructiveHint: boolean;
  readonly allowedRoles: readonly RoleName[];
}

export const ROLES: readonly RoleName[] = ["viewer", "operator", "admin"];

/** Catálogo completo (app/mcp/server.py). */
export const MCP_TOOLS: readonly McpToolFixture[] = [
  {
    name: "get_ruc",
    description: "Consulta un RUC por número",
    readOnlyHint: true,
    destructiveHint: false,
    allowedRoles: ["viewer", "operator", "admin"],
  },
  {
    name: "search_rucs",
    description: "Busca RUCs con filtros",
    readOnlyHint: true,
    destructiveHint: false,
    allowedRoles: ["viewer", "operator", "admin"],
  },
  {
    name: "create_ruc",
    description: "Registra un RUC nuevo (anti-sobrescritura)",
    readOnlyHint: false,
    destructiveHint: false,
    allowedRoles: ["operator", "admin"],
  },
  {
    name: "update_ruc",
    description: "Actualiza y fusiona extra_data JSONB",
    readOnlyHint: false,
    destructiveHint: false,
    allowedRoles: ["operator", "admin"],
  },
  {
    name: "delete_ruc",
    description: "Elimina un RUC con reason obligatorio",
    readOnlyHint: false,
    destructiveHint: true,
    allowedRoles: ["admin"],
  },
];

/** Matriz estática RBAC (app/mcp/rbac.py): viewer 2, operator 4, admin 5. */
export const RBAC_MATRIX: Readonly<Record<RoleName, readonly ToolName[]>> = {
  viewer: ["get_ruc", "search_rucs"],
  operator: ["get_ruc", "search_rucs", "create_ruc", "update_ruc"],
  admin: ["get_ruc", "search_rucs", "create_ruc", "update_ruc", "delete_ruc"],
};

export const getToolsForRole = (role: RoleName): readonly McpToolFixture[] =>
  MCP_TOOLS.filter((tool) => RBAC_MATRIX[role].includes(tool.name));

export const isToolAllowed = (role: RoleName, tool: ToolName): boolean =>
  RBAC_MATRIX[role].includes(tool);

// ---------------------------------------------------------------------------
// Validador SUNAT Módulo 11 (app/schemas/ruc.py · validate_sunat_ruc)
// ---------------------------------------------------------------------------

export const SUNAT_WEIGHTS = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2] as const;
export const SUNAT_VALID_PREFIXES = ["10", "15", "17", "20"] as const;

export interface Mod11Breakdown {
  readonly ruc: string;
  readonly prefix: string;
  readonly digits: readonly number[];
  readonly weights: readonly number[];
  readonly products: readonly number[];
  readonly sum: number;
  /** `sum % 11`. */
  readonly remainder: number;
  /** Dígito verificador esperado: `11 - remainder` (10 → 0, 11 → 1). */
  readonly expectedCheckDigit: number;
  /** Último dígito recibido. */
  readonly receivedCheckDigit: number;
  readonly isValid: boolean;
}

/** Calcula el desglose Módulo 11 de un RUC de 11 dígitos (función pura). */
export const computeMod11Breakdown = (ruc: string): Mod11Breakdown => {
  const digits = ruc.split("").map((d) => Number(d));
  const products = SUNAT_WEIGHTS.map((w, i) => w * (digits[i] ?? 0));
  const sum = products.reduce((acc, p) => acc + p, 0);
  const remainder = sum % 11;
  const raw = 11 - remainder;
  const expectedCheckDigit = raw === 10 ? 0 : raw === 11 ? 1 : raw;
  const receivedCheckDigit = digits[10] ?? -1;
  const prefix = ruc.slice(0, 2);
  const isValid =
    /^\d{11}$/.test(ruc) &&
    (SUNAT_VALID_PREFIXES as readonly string[]).includes(prefix) &&
    expectedCheckDigit === receivedCheckDigit;
  return {
    ruc,
    prefix,
    digits,
    weights: [...SUNAT_WEIGHTS],
    products,
    sum,
    remainder,
    expectedCheckDigit,
    receivedCheckDigit,
    isValid,
  };
};

export const isValidSunatRuc = (ruc: string): boolean => computeMod11Breakdown(ruc).isValid;

// ---------------------------------------------------------------------------
// RUCs de demostración
// ---------------------------------------------------------------------------

export type RucStatus = "ACTIVO";

export interface RucRecordFixture {
  readonly ruc: string;
  readonly razonSocial: string;
  readonly estado: RucStatus;
  readonly extraData: Readonly<Record<string, string>>;
}

/** RUC semilla (app/db/seed.py) — válido por Módulo 11. */
export const SEED_RUC: RucRecordFixture = {
  ruc: "20601820111",
  razonSocial: "SERVICIOS GENERALES SIHUES E.I.R.L.",
  estado: "ACTIVO",
  extraData: { origen: "seed" },
};

/** Desglose literal mostrado en Escena 3.2 (verificado contra `computeMod11Breakdown`). */
export const SEED_RUC_MOD11 = {
  ruc: "20601820111",
  weights: [5, 4, 3, 2, 7, 6, 5, 4, 3, 2],
  products: [10, 0, 18, 0, 7, 48, 10, 0, 3, 2],
  sum: 98,
  remainder: 10,
  checkDigit: 1,
  formula: "11 - (98 % 11) = 1",
} as const;

/** RUC alterado (último dígito) — rechazado con 422 antes de tocar PostgreSQL. */
export const INVALID_RUC = {
  ruc: "20601820112",
  httpStatus: 422,
  errorCode: "VALIDATION_ERROR",
  message: "RUC inválido: dígito verificador esperado 1, recibido 2",
} as const;

/**
 * Segundo RUC real y válido por Módulo 11, registrado por `operator` en la Escena 4.3.
 * 20131312955 → productos [10,0,3,6,7,18,5,8,27,10], suma 94, 94 % 11 = 6, 11 - 6 = 5 ✓
 */
export const OPERATOR_NEW_RUC: RucRecordFixture = {
  ruc: "20131312955",
  razonSocial: "SUPERINTENDENCIA NACIONAL DE ADUANAS Y DE ADMINISTRACION TRIBUTARIA - SUNAT",
  estado: "ACTIVO",
  extraData: {
    fuente: "consulta web vía ChatGPT",
    registrado_por: "operator.demo",
  },
};

export const DEMO_RUCS: readonly RucRecordFixture[] = [SEED_RUC, OPERATOR_NEW_RUC];

// ---------------------------------------------------------------------------
// OAuth 2.1 + DCR + PKCE S256 (sintético)
// ---------------------------------------------------------------------------

export const DEMO_BASE_URL = "https://ruc-mcp-demo.example";

export const WWW_AUTHENTICATE_HEADER = `Bearer resource_metadata="${DEMO_BASE_URL}/.well-known/oauth-protected-resource"`;

export const PKCE_FIXTURE = {
  method: "S256",
  /** Verificador sintético (43–128 chars). */
  codeVerifier: "sintetico-demo-code-verifier-0123456789-abcdefghijklmnop",
  /** BASE64URL(SHA256(codeVerifier)) — calculado sobre el verificador sintético. */
  codeChallenge: "wc6l6CSfjZXlMFQxqYLhU1Xr79ZXvt-hx5BluQC_AkI",
  csrfToken: "csrf-sintetico-9f2c41d7",
  authorizationCode: "code-sintetico-un-solo-uso-4b7e",
} as const;

export const DCR_CLIENT_FIXTURE = {
  clientId: "mcp-client-sintetico-7f3a92",
  clientName: "ChatGPT (cliente MCP)",
  redirectUris: ["https://chatgpt.com/connector_platform_oauth_redirect"],
} as const;

export type OAuthStepKind = "request" | "discovery" | "registration" | "login" | "token" | "authorized";

export interface OAuthStepFixture {
  readonly id: string;
  readonly kind: OAuthStepKind;
  readonly method: "GET" | "POST" | "GET/POST";
  readonly path: string;
  readonly statusCode: number;
  readonly statusText: string;
  /** Texto visible en el carril del handshake. */
  readonly label: string;
  readonly detail: string;
}

/** Secuencia compacta de la Escena 3.1 (app/api/oauth_routes.py). */
export const OAUTH_SEQUENCE: readonly OAuthStepFixture[] = [
  {
    id: "mcp-no-token",
    kind: "request",
    method: "POST",
    path: "/mcp",
    statusCode: 401,
    statusText: "Unauthorized",
    label: "Petición sin token",
    detail: `WWW-Authenticate: ${WWW_AUTHENTICATE_HEADER}`,
  },
  {
    id: "protected-resource",
    kind: "discovery",
    method: "GET",
    path: "/.well-known/oauth-protected-resource",
    statusCode: 200,
    statusText: "OK",
    label: "Descubrimiento RFC 9728",
    detail: `authorization_servers: ["${DEMO_BASE_URL}"]`,
  },
  {
    id: "authorization-server",
    kind: "discovery",
    method: "GET",
    path: "/.well-known/oauth-authorization-server",
    statusCode: 200,
    statusText: "OK",
    label: "Metadatos RFC 8414",
    detail: 'code_challenge_methods_supported: ["S256"]',
  },
  {
    id: "dcr",
    kind: "registration",
    method: "POST",
    path: "/oauth/register",
    statusCode: 201,
    statusText: "Created",
    label: "Registro dinámico (DCR)",
    detail: `client_id: "${DCR_CLIENT_FIXTURE.clientId}" · redirect_uris validadas`,
  },
  {
    id: "authorize",
    kind: "login",
    method: "GET/POST",
    path: "/oauth/authorize",
    statusCode: 302,
    statusText: "Found",
    label: "Login humano · oauth_login.html",
    detail: `CSRF + code_challenge (S256): ${PKCE_FIXTURE.codeChallenge}`,
  },
  {
    id: "token",
    kind: "token",
    method: "POST",
    path: "/oauth/token",
    statusCode: 200,
    statusText: "OK",
    label: "Canje de código + PKCE",
    detail: "SHA256(code_verifier) == code_challenge · código marcado como usado",
  },
  {
    id: "mcp-authorized",
    kind: "authorized",
    method: "POST",
    path: "/mcp",
    statusCode: 200,
    statusText: "OK",
    label: "Petición autenticada",
    detail: "Authorization: Bearer <jwt>",
  },
];

/** TTL del JWT emitido por app/core/security.py. */
export const JWT_TTL_MINUTES = 240;

const JWT_IAT = 1796558400; // 2026-12-06T12:00:00Z (sintético)

/** Anatomía ilustrativa del JWT HS256 (Escena 3.1). */
export const JWT_FIXTURE = {
  header: { alg: "HS256", typ: "JWT" },
  payload: {
    sub: "operator.demo",
    role: "operator",
    iss: DEMO_BASE_URL,
    aud: `${DEMO_BASE_URL}/mcp`,
    iat: JWT_IAT,
    exp: JWT_IAT + JWT_TTL_MINUTES * 60,
  },
  /** Segmentos base64url reales del header/payload anteriores. */
  encodedHeader: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
  encodedPayload:
    "eyJzdWIiOiJvcGVyYXRvci5kZW1vIiwicm9sZSI6Im9wZXJhdG9yIiwiaXNzIjoiaHR0cHM6Ly9ydWMtbWNwLWRlbW8uZXhhbXBsZSIsImF1ZCI6Imh0dHBzOi8vcnVjLW1jcC1kZW1vLmV4YW1wbGUvbWNwIiwiaWF0IjoxNzk2NTU4NDAwLCJleHAiOjE3OTY1NzI4MDB9",
  /** Firma explícitamente falsa: nunca verificable. */
  signature: "FIRMA-SINTETICA-NO-VALIDA-solo-para-video",
  highlightedClaim: "role",
} as const;

export const JWT_COMPACT = `${JWT_FIXTURE.encodedHeader}.${JWT_FIXTURE.encodedPayload}.${JWT_FIXTURE.signature}`;

export const TOKEN_RESPONSE_FIXTURE = {
  access_token: JWT_COMPACT,
  token_type: "Bearer",
  expires_in: JWT_TTL_MINUTES * 60,
} as const;

// ---------------------------------------------------------------------------
// JSON-RPC (tools/list · tools/call)
// ---------------------------------------------------------------------------

export interface JsonRpcRequestFixture {
  readonly jsonrpc: "2.0";
  readonly id: number;
  readonly method: "tools/list" | "tools/call";
  readonly params?: {
    readonly name: ToolName;
    readonly arguments: Readonly<Record<string, string>>;
  };
}

export interface JsonRpcToolResultFixture {
  readonly jsonrpc: "2.0";
  readonly id: number;
  readonly result: {
    readonly content: readonly { readonly type: "text"; readonly text: string }[];
    readonly isError: boolean;
  };
}

export const buildToolsListRequest = (id: number): JsonRpcRequestFixture => ({
  jsonrpc: "2.0",
  id,
  method: "tools/list",
});

export const buildToolsListResponse = (id: number, role: RoleName) => ({
  jsonrpc: "2.0" as const,
  id,
  result: { tools: RBAC_MATRIX[role].map((name) => ({ name })) },
});

export const buildToolCallRequest = (
  id: number,
  name: ToolName,
  args: Readonly<Record<string, string>>,
): JsonRpcRequestFixture => ({
  jsonrpc: "2.0",
  id,
  method: "tools/call",
  params: { name, arguments: args },
});

export const buildForbiddenResult = (id: number, role: RoleName, tool: ToolName): JsonRpcToolResultFixture => ({
  jsonrpc: "2.0",
  id,
  result: {
    content: [{ type: "text", text: `FORBIDDEN: el rol '${role}' no puede invocar '${tool}'` }],
    isError: true,
  },
});

// ---------------------------------------------------------------------------
// Anti-sobrescritura ADR-003 (Escena 3.3)
// ---------------------------------------------------------------------------

export const CONFLICT_FLOW_FIXTURE = {
  attempt: buildToolCallRequest(21, "create_ruc", {
    ruc: SEED_RUC.ruc,
    razon_social: SEED_RUC.razonSocial,
  }),
  conflictResponse: {
    status: "CONFLICT_EXISTS",
    message: "El RUC ya existe. Confirma con el usuario antes de usar update_ruc.",
    existing_record: {
      ruc: SEED_RUC.ruc,
      razon_social: SEED_RUC.razonSocial,
      estado: SEED_RUC.estado,
      extra_data: SEED_RUC.extraData,
    },
  },
  auditDecisionOnConflict: "DENIED",
  userConfirmation: "Sí, actualiza el registro existente.",
  update: buildToolCallRequest(22, "update_ruc", {
    ruc: SEED_RUC.ruc,
    "extra_data.contacto": "mesa de partes",
  }),
  mergedExtraData: {
    origen: "seed",
    contacto: "mesa de partes",
  },
  auditDecisionOnUpdate: "ALLOWED",
  serviceMethod: "RucService.mcp_create_ruc",
} as const;

// ---------------------------------------------------------------------------
// audit_logs (Escena 4)
// ---------------------------------------------------------------------------

export type AuditDecision = "ALLOWED" | "DENIED" | "ERROR";

export interface AuditLogEventFixture {
  readonly id: number;
  /** Hora sintética mostrada en la tabla. */
  readonly time: string;
  readonly username: string;
  readonly role: RoleName;
  readonly tool: ToolName;
  readonly ruc: string;
  readonly decision: AuditDecision;
  readonly errorCode?: "FORBIDDEN";
  /** Contenido de `audit_logs.detail`. */
  readonly detail: string;
  /** Sub-bloque del guion donde aparece la fila. */
  readonly sceneBlock: "4.1" | "4.2" | "4.3" | "4.4";
  /** Segundo local de la Escena 4 en que la fila aparece en el dashboard. */
  readonly appearAtLocalSec: number;
}

export const DELETE_REASON = "Registro duplicado de prueba";
export const DELETE_REASON_MIN_LENGTH = 5;

/** Eventos cronológicos. KPIs iniciales: ALLOWED 1 · DENIED 0 · ERROR 0. */
export const AUDIT_LOG_EVENTS: readonly AuditLogEventFixture[] = [
  {
    id: 1,
    time: "10:58:12",
    username: "admin.demo",
    role: "admin",
    tool: "search_rucs",
    ruc: SEED_RUC.ruc,
    decision: "ALLOWED",
    detail: "Consulta inicial del padrón",
    sceneBlock: "4.1",
    appearAtLocalSec: 0,
  },
  {
    id: 2,
    time: "11:02:04",
    username: "viewer.demo",
    role: "viewer",
    tool: "get_ruc",
    ruc: SEED_RUC.ruc,
    decision: "ALLOWED",
    detail: "Consulta de solo lectura",
    sceneBlock: "4.2",
    appearAtLocalSec: 8.5,
  },
  {
    id: 3,
    time: "11:02:31",
    username: "viewer.demo",
    role: "viewer",
    tool: "create_ruc",
    ruc: OPERATOR_NEW_RUC.ruc,
    decision: "DENIED",
    errorCode: "FORBIDDEN",
    detail: "Rol viewer sin permiso para create_ruc",
    sceneBlock: "4.2",
    appearAtLocalSec: 13.0,
  },
  {
    id: 4,
    time: "11:04:10",
    username: "operator.demo",
    role: "operator",
    tool: "create_ruc",
    ruc: OPERATOR_NEW_RUC.ruc,
    decision: "ALLOWED",
    detail: "Alta validada (Mod-11) · extra_data JSONB",
    sceneBlock: "4.3",
    appearAtLocalSec: 23.0,
  },
  {
    id: 5,
    time: "11:04:42",
    username: "operator.demo",
    role: "operator",
    tool: "delete_ruc",
    ruc: OPERATOR_NEW_RUC.ruc,
    decision: "DENIED",
    errorCode: "FORBIDDEN",
    detail: "Rol operator sin permiso para delete_ruc",
    sceneBlock: "4.3",
    appearAtLocalSec: 27.5,
  },
  {
    id: 6,
    time: "11:06:15",
    username: "admin.demo",
    role: "admin",
    tool: "delete_ruc",
    ruc: OPERATOR_NEW_RUC.ruc,
    decision: "ALLOWED",
    detail: `reason: "${DELETE_REASON}"`,
    sceneBlock: "4.4",
    appearAtLocalSec: 38.0,
  },
];

export interface AuditKpis {
  readonly ALLOWED: number;
  readonly DENIED: number;
  readonly ERROR: number;
}

/** KPIs acumulados visibles en un segundo local de la Escena 4. */
export const getAuditKpisAt = (localSec: number): AuditKpis =>
  AUDIT_LOG_EVENTS.filter((e) => e.appearAtLocalSec <= localSec).reduce<AuditKpis>(
    (acc, e) => ({ ...acc, [e.decision]: acc[e.decision] + 1 }),
    { ALLOWED: 0, DENIED: 0, ERROR: 0 },
  );

// ---------------------------------------------------------------------------
// Snippets de código (ilustrativos, fieles a la estructura real)
// ---------------------------------------------------------------------------

export interface CodeSnippetFixture {
  readonly path: string;
  readonly language: "python" | "csharp";
  readonly lines: readonly string[];
  /** Secuencia de resaltado progresivo (índices 0-based por paso). */
  readonly highlightSteps: readonly (readonly number[])[];
}

/** app/main.py — montaje de /mcp junto a / y /api/v1/* (Escena 2.2). */
export const MAIN_PY_SNIPPET: CodeSnippetFixture = {
  path: "app/main.py",
  language: "python",
  lines: [
    "from fastapi import FastAPI",
    "from app.api import dashboard_routes, health_routes, oauth_routes",
    "from app.mcp.server import mcp_server",
    "",
    'app = FastAPI(title="ruc-mcp-demo", lifespan=lifespan)',
    "",
    "app.include_router(health_routes.router)     # GET /health",
    "app.include_router(oauth_routes.router)      # /.well-known/* · /oauth/*",
    "app.include_router(dashboard_routes.router)  # GET /  ·  /api/v1/*",
    "",
    "# Capa MCP: Streamable HTTP sin estado sobre el mismo RucService",
    'app.mount("/mcp", mcp_server.streamable_http_app())  # stateless_http=True',
  ],
  highlightSteps: [[0, 4], [6, 7, 8], [10, 11]],
};

/** Equivalente en .NET / C# con el SDK oficial (Escena 5). */
export const DOTNET_SNIPPET: CodeSnippetFixture = {
  path: "Program.cs",
  language: "csharp",
  lines: [
    "var builder = WebApplication.CreateBuilder(args);",
    "",
    "builder.Services",
    "    .AddMcpServer()",
    "    .WithHttpTransport()",
    "    .WithToolsFromAssembly(); // tools llaman a tus servicios actuales",
    "",
    "var app = builder.Build();",
    "app.MapControllers();   // tus endpoints existentes",
    'app.MapMcp("/mcp");     // nueva capa MCP',
    "app.Run();",
  ],
  highlightSteps: [[2, 3, 4, 5], [8, 9]],
};

// ---------------------------------------------------------------------------
// Adopción agnóstica (Escena 5)
// ---------------------------------------------------------------------------

export interface SdkFixture {
  readonly id: "dotnet" | "python" | "typescript" | "java";
  readonly label: string;
  readonly packageName: string;
  readonly installCommand: string;
  readonly highlighted: boolean;
}

/** SDKs oficiales de Model Context Protocol. `.NET / C#` destacado. */
export const OFFICIAL_SDKS: readonly SdkFixture[] = [
  {
    id: "dotnet",
    label: ".NET / C#",
    packageName: "ModelContextProtocol.AspNetCore",
    installCommand: "dotnet add package ModelContextProtocol.AspNetCore",
    highlighted: true,
  },
  {
    id: "python",
    label: "Python",
    packageName: "mcp",
    installCommand: "pip install mcp",
    highlighted: false,
  },
  {
    id: "typescript",
    label: "TypeScript / Node",
    packageName: "@modelcontextprotocol/sdk",
    installCommand: "npm install @modelcontextprotocol/sdk",
    highlighted: false,
  },
  {
    id: "java",
    label: "Java",
    packageName: "io.modelcontextprotocol.sdk:mcp",
    installCommand: "io.modelcontextprotocol.sdk:mcp (Maven / Gradle)",
    highlighted: false,
  },
];

export interface AgentPromptStepFixture {
  readonly step: 1 | 2 | 3;
  readonly title: string;
  readonly promptLine: string;
}

export const SINGLE_AGENT_PROMPT_INTRO =
  "Actúa como ingeniero backend senior en mi repositorio. Trabaja por pasos y no dupliques lógica de negocio.";

/** Prompt práctico para un único agente de IA (Escena 5.2). */
export const SINGLE_AGENT_PROMPT_STEPS: readonly AgentPromptStepFixture[] = [
  {
    step: 1,
    title: "Audita stack y endpoints",
    promptLine: "1. Audita versiones, framework y endpoints actuales. No modifiques nada todavía.",
  },
  {
    step: 2,
    title: "Instala el SDK MCP oficial",
    promptLine: "2. Instala el SDK MCP oficial de mi lenguaje (en .NET: ModelContextProtocol.AspNetCore).",
  },
  {
    step: 3,
    title: "Crea la capa /mcp segura",
    promptLine:
      "3. Crea un adaptador /mcp sobre mis servicios existentes con OAuth 2.1 + PKCE, validación DTO, RBAC y audit_logs.",
  },
];

export const SINGLE_AGENT_PROMPT_FOOTER = "Nunca des acceso SQL directo a la IA.";

export interface FolderNodeFixture {
  readonly name: string;
  readonly description: string;
}

/** Árbol agnóstico que genera el agente (Escena 5.3). */
export const AGNOSTIC_MCP_TREE = {
  root: "tu-proyecto/",
  folder: "mcp/",
  children: [
    { name: "server", description: "expone /mcp (Streamable HTTP)" },
    { name: "tools", description: "llama a tus endpoints y servicios" },
    { name: "auth_rbac", description: "OAuth 2.1 + permisos por rol" },
    { name: "audit", description: "registra quién hizo qué y cuándo" },
  ] as readonly FolderNodeFixture[],
} as const;

/** 3 pilares Zero Trust del cierre (Escena 5.4). */
export const ZERO_TRUST_PILLARS = [
  { id: "identity", title: "Identidad", detail: "OAuth 2.1" },
  { id: "integrity", title: "Integridad", detail: "Validación DTO" },
  { id: "traceability", title: "Trazabilidad", detail: "RBAC + audit_logs" },
] as const;

export const PROJECT_FOOTER = "ruc-mcp-demo";
