/**
 * Renders a grid of offline frames so the procedural provider can be eyeballed
 * without booting the app:
 *
 *   node --experimental-strip-types scripts/preview-local.ts out.png
 */
import fs from "node:fs/promises";
import sharp from "sharp";
import { localImageProvider } from "../lib/providers/local.ts";

const PROMPTS = [
  "Uma cidade flutuante ao amanhecer",
  "Retrato macro de uma medusa bioluminescente",
  "Deserto de sal sob a aurora boreal",
  "Estação orbital abandonada tomada por plantas",
  "Floresta de bambu na chuva com lanternas",
  "Carro clássico numa estrada costeira ao pôr do sol",
];

const CELL = { width: 480, height: 270 };

const output = process.argv[2] ?? "/tmp/local-preview.png";

const tiles = await Promise.all(
  PROMPTS.map(async (prompt, index) => {
    const { data } = await localImageProvider.generate({
      prompt,
      width: CELL.width,
      height: CELL.height,
      seed: 1000 + index,
    });
    return {
      input: data,
      left: (index % 3) * CELL.width,
      top: Math.floor(index / 3) * CELL.height,
    };
  }),
);

await sharp({
  create: {
    width: CELL.width * 3,
    height: CELL.height * 2,
    channels: 3,
    background: "#000",
  },
})
  .composite(tiles)
  .png()
  .toBuffer()
  .then((buffer) => fs.writeFile(output, buffer));

console.log(`escrito em ${output}`);
