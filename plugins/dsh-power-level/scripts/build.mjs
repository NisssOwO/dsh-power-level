import { build } from "esbuild";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(await fs.readFile(path.join(root, "package.json"), "utf8"));

const result = await build({
  absWorkingDir: root,
  entryPoints: ["src/entry.js"],
  bundle: true,
  write: false,
  platform: "browser",
  format: "cjs",
  target: "es2022",
  external: ["react", "react-dom"],
  alias: {
    "@power-level/core": path.resolve(root, "../../packages/core/src/index.js"),
  },
  treeShaking: true,
  legalComments: "inline",
});

const output =
  "// Generated from src/ by npm run build. Do not edit manually.\n" +
  "(()=>{\n" +
  "window.__ModuleLoader__.load({id:" +
  JSON.stringify(pkg.name) +
  ",factory:(require)=>{\n" +
  "var module={exports:{}};var exports=module.exports;\n" +
  result.outputFiles[0].text +
  "\nreturn module.exports;\n}});})();\n";

const dest = path.join(root, "client.js");
if (process.argv.includes("--check")) {
  const existing = await fs.readFile(dest, "utf8");
  if (existing !== output) {
    throw new Error("client.js is stale; run npm run build first.");
  }
  console.log("PASS: client.js matches source");
} else {
  await fs.writeFile(dest, output, "utf8");
  console.log(`Built ${pkg.name}@${pkg.version}: ${Buffer.byteLength(output)} bytes`);
}
