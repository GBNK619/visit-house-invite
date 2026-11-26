// Convince the AI Judge to Visit Your House — entry program.
// Copies entry.png (the invitation artwork, rendered in-session from
// letter.html) to $MAKEFUN_OUTPUT_DIR/entry.png and validates the copy
// is a genuine PNG by checking its 8-byte signature.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_SIGNATURE: number[] = [137, 80, 78, 71, 13, 10, 26, 10];

function main(): void {
  const botDir =
    process.env.MAKEFUN_BOT_DIR ?? dirname(fileURLToPath(import.meta.url));
  const outputDir =
    process.env.MAKEFUN_OUTPUT_DIR ?? join(process.cwd(), "output");

  const source = join(botDir, "entry.png");
  const target = join(outputDir, "entry.png");

  mkdirSync(outputDir, { recursive: true });
  copyFileSync(source, target);

  const written = readFileSync(target);
  if (written.length < PNG_SIGNATURE.length) {
    console.error("entry.png is too small to be a PNG");
    process.exit(1);
  }
  for (let i = 0; i < PNG_SIGNATURE.length; i++) {
    if (written[i] !== PNG_SIGNATURE[i]) {
      console.error("entry.png does not carry a valid PNG signature");
      process.exit(1);
    }
  }

  console.log(`entry.png OK: ${written.length} bytes copied to ${target}`);
}

main();
