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
  buildToolsListResponse,
  getAuditKpisAt,
} from "../data/fixtures";
import { semantic } from "../theme/tokens";

// Sincronización exacta con los bloques 4.1–4.4 de locucion.mp3 (local 0 = global 104.5 s).
const ROLE_SCHEDULE: readonly RoleSwitch[] = [
  { atSec: 0.0, role: "viewer" },
  { atSec: 16.55, role: "operator" },
  { atSec: 30.4, role: "admin" },
];

const TAB_SCHEDULE: readonly TabSwitch[] = [
  { atSec: 0.0, tab: "rucs" },
  { atSec: 4.9, tab: "audit" },
  { atSec: 19.9, tab: "rucs" },
  { atSec: 23.8, tab: "audit" },
];

const CHAT_MESSAGES: readonly ChatMessageItem[] = [
  // 4.1 Split View inicial (0.5 – 4.8 s)
  {
    id: "intro-user",
    sender: "user",
    text: "Abre el directorio de contribuyentes.",
    appearAtSec: 0.6,
    hideAtSec: 4.85,
  },
  {
    id: "intro-ast",
    sender: "assistant",
    text: `Registro inicial: ${SEED_RUC.ruc}.`,
    appearAtSec: 1.5,
    hideAtSec: 4.85,
    status: "ALLOWED",
  },

  // 4.2 Rol viewer (4.9 – 16.45 s)
  {
    id: "v-tools-list",
    sender: "assistant",
    text: "Catálogo filtrado por rol: solo 2 herramientas de lectura.",
    appearAtSec: 5.1,
    hideAtSec: 11.15,
    status: "MCP",
    jsonRpc: {
      summary: "tools/list · rol viewer (2/5)",
      payload: buildToolsListResponse(2, "viewer"),
      collapseAtSec: 8.6,
    },
  },
  {
    id: "v-user-get",
    sender: "user",
    text: `Consulta el RUC ${SEED_RUC.ruc}.`,
    appearAtSec: 8.85,
    hideAtSec: 12.5,
  },
  {
    id: "v-ast-get",
    sender: "assistant",
    text: `${SEED_RUC.razonSocial} · ACTIVO`,
    appearAtSec: 9.45,
    hideAtSec: 16.45,
    status: "ALLOWED",
    jsonRpc: {
      summary: "tools/call · get_ruc",
      payload: buildToolCallRequest(3, "get_ruc", { ruc: SEED_RUC.ruc }),
      collapseAtSec: 11.1,
    },
  },
  {
    id: "v-user-create",
    sender: "user",
    text: `Registra el RUC ${OPERATOR_NEW_RUC.ruc}.`,
    appearAtSec: 11.2,
    hideAtSec: 16.45,
  },
  {
    id: "v-ast-forbidden",
    sender: "assistant",
    text: "FORBIDDEN · Tu rol solo permite consultas.",
    appearAtSec: 12.6,
    hideAtSec: 16.45,
    status: "FORBIDDEN",
    jsonRpc: {
      summary: "tools/call · create_ruc",
      payload: buildForbiddenResult(4, "viewer", "create_ruc"),
      highlightKeys: ["isError"],
      isError: true,
    },
  },

  // 4.3 Rol operator (16.55 – 30.3 s)
  {
    id: "op-user-create",
    sender: "user",
    text: `Registra el RUC ${OPERATOR_NEW_RUC.ruc}.`,
    appearAtSec: 19.9,
    hideAtSec: 23.8,
  },
  {
    id: "op-ast-create",
    sender: "assistant",
    text: "Registro creado con extra_data JSONB.",
    appearAtSec: 20.6,
    hideAtSec: 30.3,
    status: "ALLOWED",
    jsonRpc: {
      summary: "tools/call · create_ruc",
      payload: buildToolCallRequest(5, "create_ruc", { ruc: OPERATOR_NEW_RUC.ruc }),
      defaultCollapsed: true,
    },
  },
  {
    id: "op-user-delete",
    sender: "user",
    text: `Elimina el RUC ${OPERATOR_NEW_RUC.ruc}.`,
    appearAtSec: 24.0,
    hideAtSec: 30.3,
  },
  {
    id: "op-ast-forbidden",
    sender: "assistant",
    text: "FORBIDDEN · El borrado requiere rol admin.",
    appearAtSec: 25.4,
    hideAtSec: 30.3,
    status: "FORBIDDEN",
    jsonRpc: {
      summary: "tools/call · delete_ruc",
      payload: buildForbiddenResult(6, "operator", "delete_ruc"),
      highlightKeys: ["isError"],
      isError: true,
    },
  },

  // 4.4 Rol admin (30.4 – 44.0 s)
  {
    id: "ad-user-delete",
    sender: "user",
    text: `Elimina ${OPERATOR_NEW_RUC.ruc} · "${DELETE_REASON}"`,
    appearAtSec: 33.4,
  },
  {
    id: "ad-ast-delete",
    sender: "assistant",
    text: "Borrado autorizado. Motivo grabado en audit_logs.",
    appearAtSec: 35.6,
    status: "ALLOWED",
    jsonRpc: {
      summary: "tools/call · delete_ruc",
      payload: buildToolCallRequest(7, "delete_ruc", {
        ruc: OPERATOR_NEW_RUC.ruc,
        reason: DELETE_REASON,
      }),
      highlightKeys: ["reason"],
    },
  },
];

export const Scene04RbacAuditDemo: React.FC = () => {
  return (
    <AbsoluteFill>
      <CadGridBackground focal={{ x: 58, y: 50 }} haloIntensity={0.45}>
        <DataPacket
          from={{ x: 785, y: 460 }}
          to={{ x: 845, y: 460 }}
          startSec={9.3}
          durationSec={0.55}
          label="ALLOWED"
          color={semantic.allowed}
          style={{ zIndex: 25 }}
        />
        <DataPacket
          from={{ x: 785, y: 540 }}
          to={{ x: 845, y: 540 }}
          startSec={13.0}
          durationSec={0.55}
          label="DENIED"
          color={semantic.denied}
          style={{ zIndex: 25 }}
        />
        <DataPacket
          from={{ x: 785, y: 460 }}
          to={{ x: 845, y: 460 }}
          startSec={20.4}
          durationSec={0.55}
          label="ALLOWED"
          color={semantic.allowed}
          style={{ zIndex: 25 }}
        />
        <DataPacket
          from={{ x: 785, y: 540 }}
          to={{ x: 845, y: 540 }}
          startSec={25.8}
          durationSec={0.55}
          label="DENIED"
          color={semantic.denied}
          style={{ zIndex: 25 }}
        />
        <DataPacket
          from={{ x: 785, y: 480 }}
          to={{ x: 845, y: 480 }}
          startSec={35.8}
          durationSec={0.55}
          label="audit_logs"
          color={semantic.allowed}
          style={{ zIndex: 25 }}
        />

        <SplitWorkspace
          delaySec={0.45}
          left={
            <MinimalChatFrame
              activeRole="viewer"
              roleSchedule={ROLE_SCHEDULE}
              messages={CHAT_MESSAGES}
              delaySec={0.45}
            />
          }
          right={
            <DashboardFrame
              initialTab="rucs"
              tabSchedule={TAB_SCHEDULE}
              kpiValuesAt={getAuditKpisAt}
              auditContent={<AuditLogTable />}
              rucsContent={<RucTableMock operatorCreateAtSec={20.8} drawerOpenAtSec={21.1} adminDeleteAtSec={36.2} />}
              delaySec={0.45}
            />
          }
        />
      </CadGridBackground>
    </AbsoluteFill>
  );
};
