#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return null;
  return process.argv[i + 1] ?? null;
}

function die(msg) {
  console.error(`\n❌ ${msg}\n`);
  process.exit(1);
}

const title = arg("title");
const slug = arg("slug");
const date = arg("date") || new Date().toISOString().slice(0, 10);
const srcDir = arg("src");

if (!title) die("Missing --title");
if (!slug) die("Missing --slug");
if (!srcDir) die("Missing --src (folder of images)");

const repoRoot = process.cwd();
const publicDir = path.join(repoRoot, "public");
const galleriesDir = path.join(publicDir, "galleries");
const destDir = path.join(galleriesDir, slug);

if (!fs.existsSync(srcDir)) die(`Source folder does not exist: ${srcDir}`);

fs.mkdirSync(destDir, { recursive: true });

const files = fs
  .readdirSync(srcDir)
  .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

if (files.length === 0) die(`No images found in ${srcDir}`);

const coverFile = files[0];

const copied = [];
files.forEach((f, idx) => {
  const ext = path.extname(f).toLowerCase();
  const num = String(idx + 1).padStart(2, "0");
  const destName = `${num}${ext}`;
  fs.copyFileSync(path.join(srcDir, f), path.join(destDir, destName));
  copied.push(`/galleries/${slug}/${destName}`);
});

// copy cover
{
  const ext = path.extname(coverFile).toLowerCase();
  fs.copyFileSync(
    path.join(srcDir, coverFile),
    path.join(destDir, `cover${ext}`)
  );
}

const cover = `/galleries/${slug}/cover${path.extname(coverFile).toLowerCase()}`;

const mdDir = path.join(repoRoot, "src", "content", "galleries");
const mdPath = path.join(mdDir, `${slug}.md`);

if (fs.existsSync(mdPath)) die(`Gallery already exists: ${mdPath}`);

fs.mkdirSync(mdDir, { recursive: true });

const md = `---
title: ${JSON.stringify(title)}
slug: ${JSON.stringify(slug)}
date: ${JSON.stringify(date)}
cover: ${JSON.stringify(cover)}
images:
${copied.map((p) => `  - ${JSON.stringify(p)}`).join("\n")}
---
`;

fs.writeFileSync(mdPath, md, "utf8");

console.log(`✅ Gallery created:
- ${mdPath}
- ${destDir}
`);