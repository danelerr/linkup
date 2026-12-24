import { spawnSync } from "node:child_process";
import { isRunning, localEnvironment } from "./local-database";

// Runs another script against the local database instead of the real one:
// npm run local -- admin --email persona@correo.com
const [name, ...args] = process.argv.slice(2);
if (!name)
  throw new Error("Uso: npm run local -- <script> [opciones], con `npm run dev` abierto.");
if (!(await isRunning()))
  throw new Error("La base local está apagada. Abre `npm run dev` en otra terminal.");
const result = spawnSync("npm", ["run", name, "--", ...args], {
  env: { ...process.env, ...localEnvironment },
  stdio: "inherit",
  shell: process.platform === "win32",
});
process.exitCode = result.status ?? 1;
