// Resolves the `@/…` path alias (tsconfig.json) for Node's test runner, so
// tests can import src modules that use it. Extensionless specifiers are
// tried as .ts, then .mjs/.js, then as a folder index. Import this module
// first, then load the modules under test with dynamic `import()`: static
// imports are resolved before this hook is registered.
import { registerHooks } from "node:module";
import { existsSync, statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../src");
const EXTENSIONS = [".ts", ".mjs", ".js"];

function findFile(base) {
  if (existsSync(base) && statSync(base).isFile()) return base;
  for (const ext of EXTENSIONS) if (existsSync(base + ext)) return base + ext;
  for (const ext of EXTENSIONS) if (existsSync(path.join(base, `index${ext}`))) return path.join(base, `index${ext}`);
  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const file = findFile(path.join(SRC, specifier.slice(2)));
      if (file) return nextResolve(pathToFileURL(file).href, context);
    }
    return nextResolve(specifier, context);
  },
});
