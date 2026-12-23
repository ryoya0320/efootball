import fs from "node:fs";

const from = "dist/index.source.html";
const to = "dist/index.html";

if (!fs.existsSync(from)) {
  throw new Error(`${from} was not produced by the Vite build`);
}

fs.renameSync(from, to);
