// Convince the AI Judge to Visit Your House — entry program.
// Copies entry.png (the invitation artwork, rendered in-session from
// letter.html) to $MAKEFUN_OUTPUT_DIR/entry.png and validates the copy
// against the competition gate: a genuine PNG (8-byte signature), at
// most 1 MiB (1,048,576 bytes), and at most 1024 x 1024 pixels (IHDR).

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_SIGNATURE: number[] = [137, 80, 78, 71, 13, 10, 26, 10];
const MAX_BYTES = 1_048_576;
const MAX_DIMENSION = 1024;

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

  if (written.length > MAX_BYTES) {
    console.error(
      `entry.png is ${written.length} bytes, over the ${MAX_BYTES}-byte gate`
    );
    process.exit(1);
  }

  // IHDR follows the signature and the first chunk header: the width and
  // height are big-endian uint32s at byte offsets 16 and 20.
  const width = written.readUInt32BE(16);
  const height = written.readUInt32BE(20);
  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    console.error(
      `entry.png is ${width}x${height}, over the ${MAX_DIMENSION}x${MAX_DIMENSION} gate`
    );
    process.exit(1);
  }

  console.log(
    `entry.png OK: ${written.length} bytes, ${width}x${height}, copied to ${target}`
  );
}

main();
