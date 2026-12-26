import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import * as esbuild from "esbuild";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourceJs = resolve(root, "extensions/slotpicker-widget/src/slotpicker.js");
const sourceCss = resolve(root, "extensions/slotpicker-widget/src/slotpicker.css");
const outputs = [
  resolve(root, "extensions/slotpicker-widget/assets"),
  resolve(root, "public/widget"),
];

const jsResult = await esbuild.build({
  entryPoints: [sourceJs],
  minify: true,
  bundle: false,
  write: false,
  legalComments: "none",
  target: ["es2018"],
});

const cssResult = await esbuild.build({
  entryPoints: [sourceCss],
  minify: true,
  bundle: false,
  write: false,
  legalComments: "none",
});

const js = jsResult.outputFiles[0].text;
const css = cssResult.outputFiles[0].text;
const jsBytes = Buffer.byteLength(js);
const jsGzip = gzipSync(js).length;

if (jsBytes >= 10000) {
  throw new Error(
    `Minified slotpicker.js is ${jsBytes} bytes; Theme Check budget is under 10KB.`,
  );
}

for (const dir of outputs) {
  await mkdir(dir, { recursive: true });
  await writeFile(resolve(dir, "slotpicker.js"), js);
  await writeFile(resolve(dir, "slotpicker.css"), css);
}

console.log(
  `slotpicker.js minified ${jsBytes} bytes, gzip ${jsGzip} bytes\nslotpicker.css minified ${Buffer.byteLength(css)} bytes`,
);
await readFile(sourceJs);
