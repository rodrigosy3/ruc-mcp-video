/**
 * Guion de subtítulos en español latinoamericano (segunda persona, dirigido al docente).
 *
 * Tiempos definidos en segundos LOCALES de cada escena y alineados a los sub-bloques de
 * `docs/technical-script.md`. Los tiempos globales se derivan de `timeline.ts`, por lo que
 * la cobertura resultante va de `0.0 s` a `179.0 s` del video completo.
 * Regla: máximo 2 líneas por bloque.
 */
import { sec, toGlobalSec, VIDEO_FPS, type SceneKey } from "../config/timeline";

export type SubtitleLines = readonly [string] | readonly [string, string];

export interface SubtitleCue {
  readonly id: string;
  readonly sceneKey: SceneKey;
  /** Sub-bloque del guion técnico (ej. `"3.2"`). */
  readonly blockId: string;
  readonly localStartSec: number;
  readonly localEndSec: number;
  readonly lines: SubtitleLines;
}

export const SUBTITLE_CUES: readonly SubtitleCue[] = [
  // ── Escena 1 · QUÉ ES MCP ────────────────────────────────────────────────
  {
    id: "s01-01",
    sceneKey: "scene01",
    blockId: "1.1",
    localStartSec: 0.0,
    localEndSec: 5.0,
    lines: ["¿Cómo conectar ChatGPT a tus endpoints", "sin exponer tu base de datos?"],
  },
  {
    id: "s01-02",
    sceneKey: "scene01",
    blockId: "1.2",
    localStartSec: 5.0,
    localEndSec: 9.0,
    lines: ["Hoy registrar un RUC es manual: lo buscas,", "copias cada campo y lo tipeas en tu sistema."],
  },
  {
    id: "s01-03",
    sceneKey: "scene01",
    blockId: "1.2",
    localStartSec: 9.0,
    localEndSec: 12.5,
    lines: ["Con MCP se lo pides a ChatGPT en lenguaje natural", "y él invoca una herramienta de tu servidor."],
  },
  {
    id: "s01-04",
    sceneKey: "scene01",
    blockId: "1.2",
    localStartSec: 12.5,
    localEndSec: 16.0,
    lines: ["Tu backend valida y guarda como siempre:", "la IA ya no copia, solo solicita."],
  },
  {
    id: "s01-05",
    sceneKey: "scene01",
    blockId: "1.3",
    localStartSec: 16.0,
    localEndSec: 20.5,
    lines: ["ChatGPT, en web o móvil, envía mensajes JSON-RPC", "por POST /mcp usando Streamable HTTP."],
  },
  {
    id: "s01-06",
    sceneKey: "scene01",
    blockId: "1.3",
    localStartSec: 20.5,
    localEndSec: 25.0,
    lines: ["La capa MCP los traduce en llamadas a tu backend,", "que sigue hablando con PostgreSQL."],
  },
  {
    id: "s01-07",
    sceneKey: "scene01",
    blockId: "1.4",
    localStartSec: 25.0,
    localEndSec: 28.0,
    lines: ["MCP no reemplaza tu sistema", "ni le da acceso SQL a la IA."],
  },
  {
    id: "s01-08",
    sceneKey: "scene01",
    blockId: "1.4",
    localStartSec: 28.0,
    localEndSec: 31.0,
    lines: ["Expone herramientas tipadas sobre", "la lógica de negocio que ya tienes."],
  },

  // ── Escena 2 · CAPA SOBRE APP EXISTENTE ──────────────────────────────────
  {
    id: "s02-01",
    sceneKey: "scene02",
    blockId: "2.1",
    localStartSec: 0.0,
    localEndSec: 4.5,
    lines: ["Partimos de una aplicación real que ya registra", "y consulta RUCs de forma manual."],
  },
  {
    id: "s02-02",
    sceneKey: "scene02",
    blockId: "2.1",
    localStartSec: 4.5,
    localEndSec: 9.0,
    lines: ["Su dashboard en GET / y su API /api/v1/rucs", "funcionan solos, sin ninguna IA de por medio."],
  },
  {
    id: "s02-03",
    sceneKey: "scene02",
    blockId: "2.2",
    localStartSec: 9.0,
    localEndSec: 14.0,
    lines: ["En app/main.py se monta /mcp con stateless_http=True,", "junto a / y /api/v1/* en el mismo servidor."],
  },
  {
    id: "s02-04",
    sceneKey: "scene02",
    blockId: "2.2",
    localStartSec: 14.0,
    localEndSec: 19.0,
    lines: ["La capa app/mcp/ reutiliza el mismo RucService:", "no se duplica ni una regla de negocio."],
  },
  {
    id: "s02-05",
    sceneKey: "scene02",
    blockId: "2.3",
    localStartSec: 19.0,
    localEndSec: 23.5,
    lines: ["Esa capa expone solo cinco herramientas controladas,", "cada una con anotaciones explícitas."],
  },
  {
    id: "s02-06",
    sceneKey: "scene02",
    blockId: "2.3",
    localStartSec: 23.5,
    localEndSec: 28.0,
    lines: ["get_ruc y search_rucs llevan read_only_hint:", "solo consultan, nunca modifican datos."],
  },
  {
    id: "s02-07",
    sceneKey: "scene02",
    blockId: "2.3",
    localStartSec: 28.0,
    localEndSec: 33.0,
    lines: ["create_ruc y update_ruc escriben con reglas;", "delete_ruc se marca con destructive_hint."],
  },

  // ── Escena 3 · OAUTH 2.1 Y VALIDACIÓN ────────────────────────────────────
  {
    id: "s03-01",
    sceneKey: "scene03",
    blockId: "3.1",
    localStartSec: 0.0,
    localEndSec: 3.5,
    lines: ["Primero, identidad: una petición a /mcp sin token", "recibe 401 con la cabecera WWW-Authenticate."],
  },
  {
    id: "s03-02",
    sceneKey: "scene03",
    blockId: "3.1",
    localStartSec: 3.5,
    localEndSec: 7.0,
    lines: ["El cliente descubre tu servidor en /.well-known/*", "y se registra solo vía DCR en /oauth/register."],
  },
  {
    id: "s03-03",
    sceneKey: "scene03",
    blockId: "3.1",
    localStartSec: 7.0,
    localEndSec: 10.5,
    lines: ["Una persona real inicia sesión en oauth_login.html,", "protegida con CSRF y PKCE S256."],
  },
  {
    id: "s03-04",
    sceneKey: "scene03",
    blockId: "3.1",
    localStartSec: 10.5,
    localEndSec: 14.0,
    lines: ["POST /oauth/token entrega un JWT HS256", 'con el rol embebido: "role": "operator".'],
  },
  {
    id: "s03-05",
    sceneKey: "scene03",
    blockId: "3.2",
    localStartSec: 14.0,
    localEndSec: 17.5,
    lines: ["Segundo, integridad: la IA puede alucinar un RUC,", "así que validate_sunat_ruc lo verifica antes."],
  },
  {
    id: "s03-06",
    sceneKey: "scene03",
    blockId: "3.2",
    localStartSec: 17.5,
    localEndSec: 21.0,
    lines: ["Cada dígito se multiplica por los pesos", "5, 4, 3, 2, 7, 6, 5, 4, 3, 2 y la suma da 98."],
  },
  {
    id: "s03-07",
    sceneKey: "scene03",
    blockId: "3.2",
    localStartSec: 21.0,
    localEndSec: 24.0,
    lines: ["11 - (98 % 11) = 1 coincide con el último dígito:", "20601820111 es válido."],
  },
  {
    id: "s03-08",
    sceneKey: "scene03",
    blockId: "3.2",
    localStartSec: 24.0,
    localEndSec: 27.0,
    lines: ["20601820112 falla con 422 VALIDATION_ERROR", "y nunca llega a tocar PostgreSQL."],
  },
  {
    id: "s03-09",
    sceneKey: "scene03",
    blockId: "3.3",
    localStartSec: 27.0,
    localEndSec: 30.0,
    lines: ["Tercero, anti-sobrescritura: ChatGPT intenta", "create_ruc con un RUC que ya existe."],
  },
  {
    id: "s03-10",
    sceneKey: "scene03",
    blockId: "3.3",
    localStartSec: 30.0,
    localEndSec: 33.0,
    lines: ["RucService lo bloquea con CONFLICT_EXISTS,", "devuelve existing_record y registra DENIED."],
  },
  {
    id: "s03-11",
    sceneKey: "scene03",
    blockId: "3.3",
    localStartSec: 33.0,
    localEndSec: 36.0,
    lines: ["La IA te muestra el registro actual", "y te pide confirmación antes de cambiar nada."],
  },
  {
    id: "s03-12",
    sceneKey: "scene03",
    blockId: "3.3",
    localStartSec: 36.0,
    localEndSec: 39.0,
    lines: ["Con tu visto bueno, update_ruc fusiona extra_data", "de forma segura y queda registrado ALLOWED."],
  },

  // ── Escena 4 · RBAC Y AUDITORÍA EN VIVO ──────────────────────────────────
  {
    id: "s04-01",
    sceneKey: "scene04",
    blockId: "4.1",
    localStartSec: 0.0,
    localEndSec: 4.0,
    lines: ["A la izquierda, el chat; a la derecha, el dashboard", "con el RUC semilla y sus KPIs en vivo."],
  },
  {
    id: "s04-02",
    sceneKey: "scene04",
    blockId: "4.2",
    localStartSec: 4.0,
    localEndSec: 7.0,
    lines: ["Como viewer, tools/list solo muestra", "dos herramientas: get_ruc y search_rucs."],
  },
  {
    id: "s04-03",
    sceneKey: "scene04",
    blockId: "4.2",
    localStartSec: 7.0,
    localEndSec: 10.0,
    lines: ["get_ruc responde al instante", "y aparece una fila verde ALLOWED."],
  },
  {
    id: "s04-04",
    sceneKey: "scene04",
    blockId: "4.2",
    localStartSec: 10.0,
    localEndSec: 13.0,
    lines: ["Si se fuerza create_ruc, el middleware RBAC", "responde FORBIDDEN con isError: true."],
  },
  {
    id: "s04-05",
    sceneKey: "scene04",
    blockId: "4.2",
    localStartSec: 13.0,
    localEndSec: 16.0,
    lines: ["El intento queda registrado como DENIED", "en audit_logs, con hora y usuario."],
  },
  {
    id: "s04-06",
    sceneKey: "scene04",
    blockId: "4.3",
    localStartSec: 16.0,
    localEndSec: 19.5,
    lines: ["Como operator, tools/list habilita cuatro", "herramientas: ya puede crear y actualizar."],
  },
  {
    id: "s04-07",
    sceneKey: "scene04",
    blockId: "4.3",
    localStartSec: 19.5,
    localEndSec: 23.0,
    lines: ["Le pides buscar y registrar un RUC nuevo;", "pasa la validación Mod-11 y se guarda."],
  },
  {
    id: "s04-08",
    sceneKey: "scene04",
    blockId: "4.3",
    localStartSec: 23.0,
    localEndSec: 26.5,
    lines: ["Aparece en el Directorio RUC con su extra_data", "JSONB y un nuevo evento ALLOWED."],
  },
  {
    id: "s04-09",
    sceneKey: "scene04",
    blockId: "4.3",
    localStartSec: 26.5,
    localEndSec: 30.0,
    lines: ["Pero si intenta delete_ruc, se bloquea con FORBIDDEN", "y suma otro DENIED a la auditoría."],
  },
  {
    id: "s04-10",
    sceneKey: "scene04",
    blockId: "4.4",
    localStartSec: 30.0,
    localEndSec: 33.5,
    lines: ["Como admin, tools/list expone", "las cinco herramientas."],
  },
  {
    id: "s04-11",
    sceneKey: "scene04",
    blockId: "4.4",
    localStartSec: 33.5,
    localEndSec: 37.5,
    lines: ["delete_ruc exige un reason de al menos", "cinco caracteres antes de ejecutarse."],
  },
  {
    id: "s04-12",
    sceneKey: "scene04",
    blockId: "4.4",
    localStartSec: 37.5,
    localEndSec: 43.0,
    lines: ["El borrado queda ALLOWED y el motivo se guarda", "en audit_logs.detail como evidencia forense."],
  },

  // ── Escena 5 · INTEGRACIÓN EN TU SERVIDOR ────────────────────────────────
  {
    id: "s05-01",
    sceneKey: "scene05",
    blockId: "5.1",
    localStartSec: 0.0,
    localEndSec: 4.5,
    lines: ["MCP es un estándar abierto con SDKs oficiales", "para .NET / C#, Python, TypeScript y Java."],
  },
  {
    id: "s05-02",
    sceneKey: "scene05",
    blockId: "5.1",
    localStartSec: 4.5,
    localEndSec: 9.0,
    lines: ["No necesitas migrar tu backend:", "MCP envuelve los endpoints que ya tienes."],
  },
  {
    id: "s05-03",
    sceneKey: "scene05",
    blockId: "5.2",
    localStartSec: 9.0,
    localEndSec: 12.5,
    lines: ["Basta un solo agente de IA. Primero, pídele", "que audite tus versiones y endpoints actuales."],
  },
  {
    id: "s05-04",
    sceneKey: "scene05",
    blockId: "5.2",
    localStartSec: 12.5,
    localEndSec: 16.0,
    lines: ["Luego, que instale el SDK MCP oficial", "de tu lenguaje; en .NET, el de ASP.NET Core."],
  },
  {
    id: "s05-05",
    sceneKey: "scene05",
    blockId: "5.2",
    localStartSec: 16.0,
    localEndSec: 20.0,
    lines: ["Por último, que cree el adaptador sobre tus servicios", "con OAuth, DTOs y audit_logs."],
  },
  {
    id: "s05-06",
    sceneKey: "scene05",
    blockId: "5.3",
    localStartSec: 20.0,
    localEndSec: 23.5,
    lines: ["El agente crea una carpeta mcp/: server expone /mcp", "y tools llama a tus servicios existentes."],
  },
  {
    id: "s05-07",
    sceneKey: "scene05",
    blockId: "5.3",
    localStartSec: 23.5,
    localEndSec: 27.0,
    lines: ["auth_rbac aplica OAuth 2.1 y permisos por rol;", "audit registra quién hizo qué y cuándo."],
  },
  {
    id: "s05-08",
    sceneKey: "scene05",
    blockId: "5.4",
    localStartSec: 27.0,
    localEndSec: 31.0,
    lines: ["Identidad, integridad y trazabilidad:", "así conectas la IA a tu servidor sin perder el control."],
  },
];

export interface ResolvedSubtitle extends SubtitleCue {
  readonly globalStartSec: number;
  readonly globalEndSec: number;
  /** Frame global inicial (inclusivo). */
  readonly startFrame: number;
  /** Frame global final (exclusivo). */
  readonly endFrame: number;
}

/** Resuelve los cues a tiempos/frames globales para un `fps` dado. */
export const resolveSubtitles = (fps: number = VIDEO_FPS): readonly ResolvedSubtitle[] =>
  SUBTITLE_CUES.map((cue) => {
    const globalStartSec = toGlobalSec(cue.sceneKey, cue.localStartSec, fps);
    const globalEndSec = toGlobalSec(cue.sceneKey, cue.localEndSec, fps);
    return {
      ...cue,
      globalStartSec,
      globalEndSec,
      startFrame: sec(globalStartSec, fps),
      endFrame: sec(globalEndSec, fps),
    };
  });

/** Subtítulos resueltos al framerate contractual (60 fps). */
export const SUBTITLES: readonly ResolvedSubtitle[] = resolveSubtitles(VIDEO_FPS);

/** Cue activo en un frame global (o `null` en márgenes de salida/transiciones). */
export const getSubtitleAtGlobalFrame = (
  frame: number,
  subtitles: readonly ResolvedSubtitle[] = SUBTITLES,
): ResolvedSubtitle | null =>
  subtitles.find((s) => frame >= s.startFrame && frame < s.endFrame) ?? null;
