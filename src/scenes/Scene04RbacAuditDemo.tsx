import React from "react";
import { AbsoluteFill } from "remotion";
import {
  DashboardFrame,
  MinimalChatFrame,
  SplitWorkspace,
  type ChatMessageItem,
  type RoleSwitch,
  type TabSwitch,
} from "../components/chrome";
import { AuditLogTable } from "../components/domain/AuditLogTable";
import { RucTableMock } from "../components/domain/RucTableMock";
import { CadGridBackground, DataPacket } from "../components/primitives";
import {
  DELETE_REASON,
  OPERATOR_NEW_RUC,
  SEED_RUC,
  buildForbiddenResult,
  buildToolCallRequest,
  getAuditKpisAt,
} from "../data/fixtures";
import { semantic } from "../theme/tokens";

const ROLE_SCHEDULE: readonly RoleSwitch[] = [
  { atSec: 0.0, role: "viewer" },
  { atSec: 16.0, role: "operator" },
  { atSec: 30.0, role: "admin" },
];

const TAB_SCHEDULE: readonly TabSwitch[] = [
  { atSec: 0.0, tab: "audit" },
  { atSec: 21.6, tab: "rucs" },
  { atSec: 26.4, tab: "audit" },
];

const CHAT_MESSAGES: readonly ChatMessageItem[] = [
  // 4.1 Entrada Split Workspace (0.0 – 4.0 s; respeta margen inicial de 0.5 s)
  {
    id: "intro-seed",
    sender: "assistant",
    text: `Conectado a POST /mcp · Padrón activo con RUC semilla ${SEED_RUC.ruc}.`,
    appearAtSec: 0.6,
    hideAtSec: 4.0,
    status: "MCP",
  },

  // 4.2 Rol viewer (4.0 – 16.0 s): lectura permitida + escritura bloqueada
  {
    id: "v-user-get",
    sender: "user",
    text: `Consulta los datos del RUC ${SEED_RUC.ruc}.`,
    appearAtSec: 4.5,
    hideAtSec: 10.6,
  },
  {
    id: "v-ast-get",
    sender: "assistant",
    text: `${SEED_RUC.razonSocial} · Estado ${SEED_RUC.estado}.`,
    appearAtSec: 7.4,
    hideAtSec: 16.0,
    status: "ALLOWED",
    jsonRpc: {
      summary: "tools/call · get_ruc",
      payload: buildToolCallRequest(10, "get_ruc", { ruc: SEED_RUC.ruc }),
      collapseAtSec: 10.5,
    },
  },
  {
    id: "v-user-create",
    sender: "user",
    text: `Intenta forzar create_ruc("${OPERATOR_NEW_RUC.ruc}").`,
    appearAtSec: 10.7,
    hideAtSec: 16.0,
  },
  {
    id: "v-ast-forbidden",
    sender: "assistant",
    text: "Bloqueado por _rbac_mcp_middleware (Capa 2: tools/call).",
    appearAtSec: 12.5,
    hideAtSec: 16.0,
    status: "FORBIDDEN",
    jsonRpc: {
      summary: "tools/call · create_ruc",
      payload: buildForbiddenResult(11, "viewer", "create_ruc"),
      highlightKeys: ["isError"],
      isError: true,
    },
  },

  // 4.3 Rol operator (16.0 – 30.0 s): alta válida + delete bloqueado
  {
    id: "op-user-create",
    sender: "user",
    text: `Busca y registra el RUC ${OPERATOR_NEW_RUC.ruc} (SUNAT).`,
    appearAtSec: 16.8,
    hideAtSec: 26.2,
  },
  {
    id: "op-ast-create",
    sender: "assistant",
    text: `RUC ${OPERATOR_NEW_RUC.ruc} validado (Mod-11) y guardado con extra_data JSONB.`,
    appearAtSec: 22.2,
    hideAtSec: 30.0,
    status: "ALLOWED",
    jsonRpc: {
      summary: "tools/call · create_ruc",
      payload: buildToolCallRequest(12, "create_ruc", {
        ruc: OPERATOR_NEW_RUC.ruc,
        fuente: "consulta web vía ChatGPT",
      }),
      collapseAtSec: 26.1,
    },
  },
  {
    id: "op-user-delete",
    sender: "user",
    text: `Ahora elimina el RUC ${OPERATOR_NEW_RUC.ruc}.`,
    appearAtSec: 26.3,
    hideAtSec: 30.0,
  },
  {
    id: "op-ast-forbidden",
    sender: "assistant",
    text: "Operación denegada: delete_ruc requiere rol admin.",
    appearAtSec: 27.2,
    hideAtSec: 30.0,
    status: "FORBIDDEN",
    jsonRpc: {
      summary: "tools/call · delete_ruc",
      payload: buildForbiddenResult(13, "operator", "delete_ruc"),
      highlightKeys: ["isError"],
      isError: true,
    },
  },

  // 4.4-4.5 Rol admin (30.0 – 44.0 s): borrado con reason obligatorio >= 5 chars
  {
    id: "ad-user-delete",
    sender: "user",
    text: `Elimina ${OPERATOR_NEW_RUC.ruc} con motivo "${DELETE_REASON}".`,
    appearAtSec: 31.2,
  },
  {
    id: "ad-ast-delete",
    sender: "assistant",
    text: "RUC eliminado. Motivo (>= 5 chars) grabado en audit_logs.detail.",
    appearAtSec: 37.2,
    status: "ALLOWED",
    jsonRpc: {
      summary: "tools/call · delete_ruc",
      payload: buildToolCallRequest(14, "delete_ruc", {
        ruc: OPERATOR_NEW_RUC.ruc,
        reason: DELETE_REASON,
      }),
      highlightKeys: ["reason"],
    },
  },
];

/**
 * Escena 4 (`44.0 s` | `2640 f` @60fps):
 * Demostración en vivo en pantalla dividida (`42%` `MinimalChatFrame` / `58%` `DashboardFrame`)
 * de la doble capa RBAC (`tools/list` + `tools/call`) para `viewer`, `operator` y `admin`.
 */
export const Scene04RbacAuditDemo: React.FC = () => {
  return (
    <AbsoluteFill>
      <CadGridBackground focal={{ x: 58, y: 50 }} haloIntensity={0.5}>
        {/* Pulsos de paquetes cruzando del Chat al Dashboard en cada evento auditado */}
        <DataPacket
          from={{ x: 785, y: 460 }}
          to={{ x: 845, y: 460 }}
          startSec={8.0}
          durationSec={0.65}
          label="ALLOWED"
          color={semantic.allowed}
          style={{ zIndex: 25 }}
        />
        <DataPacket
          from={{ x: 785, y: 560 }}
          to={{ x: 845, y: 560 }}
          startSec={12.6}
          durationSec={0.65}
          label="DENIED"
          color={semantic.denied}
          style={{ zIndex: 25 }}
        />
        <DataPacket
          from={{ x: 785, y: 460 }}
          to={{ x: 845, y: 460 }}
          startSec={22.5}
          durationSec={0.65}
          label="INSERT RUC"
          color={semantic.allowed}
          style={{ zIndex: 25 }}
        />
        <DataPacket
          from={{ x: 785, y: 560 }}
          to={{ x: 845, y: 560 }}
          startSec={27.1}
          durationSec={0.65}
          label="DENIED"
          color={semantic.denied}
          style={{ zIndex: 25 }}
        />
        <DataPacket
          from={{ x: 785, y: 480 }}
          to={{ x: 845, y: 480 }}
          startSec={37.5}
          durationSec={0.65}
          label="reason → audit_logs"
          color={semantic.allowed}
          style={{ zIndex: 25 }}
        />

        <SplitWorkspace
          delaySec={0.5}
          left={
            <MinimalChatFrame
              activeRole="viewer"
              roleSchedule={ROLE_SCHEDULE}
              messages={CHAT_MESSAGES}
              delaySec={0.5}
            />
          }
          right={
            <DashboardFrame
              initialTab="audit"
              tabSchedule={TAB_SCHEDULE}
              kpiValuesAt={getAuditKpisAt}
              auditContent={<AuditLogTable />}
              rucsContent={<RucTableMock operatorCreateAtSec={23.0} drawerOpenAtSec={23.4} adminDeleteAtSec={38.0} />}
              delaySec={0.5}
            />
          }
        />
      </CadGridBackground>
    </AbsoluteFill>
  );
};
