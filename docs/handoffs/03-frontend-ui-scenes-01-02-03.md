# Handoff 03 — Escenas 1, 2 y 3 (Puente MCP, Capa sobre App y Seguridad Zero Trust)

- **Rol asignado:** `frontend-ui`
- **Dependencias previas:** Handoff 02 completado.
- **Archivos dentro de alcance:** `src/components/domain/ToolCatalogGrid.tsx`, `src/components/domain/OAuthHandshakeRail.tsx`, `src/components/domain/JwtAnatomyCard.tsx`, `src/components/domain/Mod11Calculator.tsx`, `src/components/domain/ConflictFlowCard.tsx`, `src/scenes/Scene01McpBridge.tsx`, `src/scenes/Scene02AppIntegration.tsx`, `src/scenes/Scene03ZeroTrustSecurity.tsx`, `docs/STATE.md`.

## 1. Objetivo
Implementar las tres primeras escenas del video siguiendo exactamente los tiempos de `docs/technical-script.md`, las composiciones espaciales de `docs/storyboards.md` y el nivel de fluidez de la dirección de arte en `AGENTS.md`.

## 2. Especificaciones por Escena

### A. `Scene01McpBridge.tsx` (`32.0 s` | `1920 f` @60fps)
- `0.0 – 5.0 s`: Apertura sobre `CadGridBackground` 3D con `LaserPath` trazando el gancho editorial.
- `5.0 – 16.0 s`: Corte de alto contraste `FormCutLayout` (`FORM 01`) comparando flujo manual (tachado animado en `#FF4D2D`) vs. flujo automatizado con MCP (`#56D364`).
- `16.0 – 25.0 s`: Regreso a lienzo CAD oscuro con arquitectura horizontal (`ChatGPT` -> `POST /mcp` -> `Capa MCP` -> `Backend Existente + PostgreSQL`) y `DataPacket` animados recorriendo `LaserPath`.
- `25.0 – 32.0 s`: Tarjeta editorial de definición + margen de seguridad en el último `0.5 s`.

### B. `Scene02AppIntegration.tsx` (`34.0 s` | `2040 f` @60fps)
- `0.0 – 9.0 s`: Presentación de la app base `ruc-mcp-demo` ya operativa (`GET /`, `/api/v1/rucs`, modal `"Registrar RUC"`).
- `9.0 – 19.0 s`: Pantalla dividida: izquierda `CodeBlock` de `app/main.py` iluminando progresivamente el montaje ASGI de `/mcp` (`stateless_http=True`) junto a las rutas del dashboard; derecha diagrama acoplando `app/mcp/` sobre `RucService` sin duplicar lógica.
- `19.0 – 34.0 s`: `ToolCatalogGrid` revelando escalonadamente las 5 herramientas reales (`get_ruc`, `search_rucs`, `create_ruc`, `update_ruc`, `delete_ruc`) con `StatusBadge` para `read_only_hint` y `destructive_hint`.

### C. `Scene03ZeroTrustSecurity.tsx` (`40.0 s` | `2400 f` @60fps)
- `0.0 – 14.0 s`: `OAuthHandshakeRail` animando los 3 carriles (`Cliente MCP`, `app/api/oauth_routes.py`, `Usuario`) desde `401 Unauthorized` (`WWW-Authenticate`) -> `/.well-known/*` -> DCR `POST /oauth/register` -> Login `oauth_login.html` (`CSRF` + `PKCE S256`) -> `POST /oauth/token`, cerrando con `JwtAnatomyCard` (zoom al payload con `"role": "operator"` y TTL `240 min`).
- `14.0 – 27.0 s`: `Mod11Calculator` en pantalla dividida mostrando el RUC `20601820111` en 11 celdas tabulares, multiplicación animada por pesos `(5,4,3,2,7,6,5,4,3,2)` -> `98` -> `11 - (98 % 11) = 1` (`VALID` verde) contrastado contra `20601820112` (`422 VALIDATION_ERROR` rojo).
- `27.0 – 40.0 s`: `ConflictFlowCard` mostrando `create_ruc("20601820111")` rechazado por `RucService.mcp_create_ruc` con `CONFLICT_EXISTS` + `existing_record` + log `DENIED` -> confirmación humana -> `update_ruc` fusionando claves en `extra_data` JSONB (`ALLOWED`).

## 3. Criterios de Aceptación
- [ ] Toda animación usa `sec(s, fps)` (cero números mágicos hardcodeados a 30 o 60).
- [ ] Margen de seguridad de `0.5 s` (`30 f`) respetado al inicio y fin de cada escena.
- [ ] `npx tsc --noEmit` pasa sin errores.
- [ ] `docs/STATE.md` actualizado marcando Handoff 03 como `COMPLETADO`.