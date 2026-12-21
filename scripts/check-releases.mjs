// The apps read the latest version from public/releases/<app>.json and
// offer an update when it is higher than their own. Each file must name a
// final release, vX.Y.Z and nothing else: a pre-release or a typo there
// would be announced to everyone who runs the app.
//
//   node scripts/check-releases.mjs [folder]
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const folder = process.argv[2] ?? "public/releases";
const expected = ["android.json", "desktop.json"];
const tag = /^v(0|[1-9][0-9]{0,3})\.(0|[1-9][0-9]{0,3})\.(0|[1-9][0-9]{0,3})$/;

const problems = [];
const files = readdirSync(folder).sort();
for (const name of expected) {
  if (!files.includes(name)) problems.push(`${name}: missing`);
}
for (const name of files) {
  if (!expected.includes(name)) {
    problems.push(`${name}: not a file the apps read`);
    continue;
  }
  let release;
  try {
    release = JSON.parse(readFileSync(join(folder, name), "utf8"));
  } catch (error) {
    problems.push(`${name}: not JSON (${error.message})`);
    continue;
  }
  if (release === null || typeof release !== "object" || Array.isArray(release)) {
    problems.push(`${name}: not an object`);
    continue;
  }
  const keys = Object.keys(release);
  if (keys.length !== 1 || keys[0] !== "tag_name") {
    problems.push(`${name}: holds ${JSON.stringify(keys)}, not only tag_name`);
  } else if (typeof release.tag_name !== "string" || !tag.test(release.tag_name)) {
    problems.push(`${name}: tag_name ${JSON.stringify(release.tag_name)} is not vX.Y.Z`);
  }
}

if (problems.length > 0) {
  for (const problem of problems) console.error(problem);
  process.exit(1);
}
console.log(`${files.join(", ")}: each names a final release`);
