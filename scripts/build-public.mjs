import fs from "node:fs";
import path from "node:path";
import { outputRoot, planPublication, projectRoot } from "./publication-policy.mjs";
import { checkPublication } from "./check-publication.mjs";

// Generate and validate the plan before touching the last successful output.
console.log("Planning public publication from the approved manifest...");
const plan = planPublication();
console.log(`Writing ${plan.files.size} public files...`);
// This is a fixed build directory, never a user-supplied source path.
const distRoot = path.join(projectRoot, "dist");
if (path.resolve(outputRoot) !== path.join(projectRoot, "dist", "public")) throw new Error("Unsafe output path");
for (const directory of [distRoot, outputRoot]) {
  if (fs.existsSync(directory) && (fs.lstatSync(directory).isSymbolicLink()
    || !fs.realpathSync(directory).startsWith(fs.realpathSync(projectRoot) + path.sep))) {
    throw new Error(`Unsafe build directory: ${directory}`);
  }
}
if (fs.existsSync(outputRoot)) fs.rmSync(outputRoot, { recursive: true });
fs.mkdirSync(outputRoot, { recursive: true });
try {
  for (const [relative, entry] of plan.files) {
    const target = path.join(outputRoot, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    if (entry.source) fs.copyFileSync(entry.source, target);
    else fs.writeFileSync(target, entry.content);
  }
  console.log("Checking public files, private payloads, and links...");
  checkPublication(outputRoot, plan);
  console.log(`Published ${plan.files.size} approved files to dist/public. Check passed.`);
} catch (error) {
  fs.rmSync(outputRoot, { recursive: true });
  throw error;
}
