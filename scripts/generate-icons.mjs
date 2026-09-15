import { Resvg } from "@resvg/resvg-js";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

function render(svgPath, outputPath, width) {
  const svg = readFileSync(svgPath);
  const resvg = new Resvg(svg, { fitTo: { mode: "width", value: width } });
  const rendered = resvg.render();
  writeFileSync(outputPath, rendered.asPng());
  console.log(`  ✓ ${outputPath.replace(root, ".")} (${rendered.width}×${rendered.height})`);
}

mkdirSync(join(root, "public", "icons"), { recursive: true });

const brand = join(__dirname, "icon-brand.svg");
const maskable = join(__dirname, "icon-maskable.svg");
const favicon = join(__dirname, "icon-favicon.svg");

console.log("Generating PWA icons…");
render(brand, join(root, "public", "icons", "icon-192.png"), 192);
render(brand, join(root, "public", "icons", "icon-512.png"), 512);
render(maskable, join(root, "public", "icons", "icon-192-maskable.png"), 192);
render(maskable, join(root, "public", "icons", "icon-512-maskable.png"), 512);
render(brand, join(root, "public", "apple-touch-icon.png"), 180);
render(favicon, join(root, "public", "favicon.png"), 48);
console.log("Done.");
