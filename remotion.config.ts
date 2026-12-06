// Configuración de Remotion CLI / Studio.
// Solo aplica a la CLI (studio, still, render). Sin Tailwind ni webpack overrides.
// https://www.remotion.dev/docs/config
import { Config } from "@remotion/cli/config";

Config.setEntryPoint("./src/index.ts");
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
