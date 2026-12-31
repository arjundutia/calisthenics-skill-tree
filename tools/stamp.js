/*
 * Tags each script and stylesheet link in index.html with a hash of its contents, so browsers
 * never mix old cached files with new ones. Run `npm run stamp` after changing any js, css or data file.
 */
const { createHash } = require("node:crypto");
const { readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");

const root = join(__dirname, "..");
const page = join(root, "index.html");

function stamped(html) {
  return html.replace(/((?:src|href)=")((?:js|css|data)\/[\w.-]+)(?:\?v=\w+)?"/g, (_, attr, file) => {
    const text = readFileSync(join(root, file), "utf8").replace(/\r\n/g, "\n");
    return `${attr}${file}?v=${createHash("sha256").update(text).digest("hex").slice(0, 8)}"`;
  });
}

if (require.main === module) writeFileSync(page, stamped(readFileSync(page, "utf8")));
module.exports = { stamped, page };
