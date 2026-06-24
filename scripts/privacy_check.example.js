#!/usr/bin/env node

import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const ignoredDirs = new Set([".git", "node_modules", "dist", "coverage", "tmp", "temp"]);
const ignoredExtensions = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".pdf", ".xlsx"]);

const checks = [
  { name: "email", regex: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi },
  { name: "local Windows user path", regex: /C:\\Users\\/gi },
  { name: "HH resume URL", regex: /hh\.ru\/resume/gi },
  { name: "private Google document URL", regex: /docs\.google\.com\/(document|spreadsheets|presentation)/gi },
  { name: "common API token prefix", regex: /\b(sk-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9_]{16,}|xox[baprs]-[A-Za-z0-9-]{16,})\b/g },
  { name: "raw cookie assignment", regex: /\b(cookie|sessionid)\s*[:=]\s*['"][^'"]{8,}/gi }
];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!ignoredDirs.has(entry.name)) {
        files.push(...await walk(path.join(dir, entry.name)));
      }
      continue;
    }

    const filePath = path.join(dir, entry.name);
    const ext = path.extname(entry.name).toLowerCase();
    if (!ignoredExtensions.has(ext)) files.push(filePath);
  }

  return files;
}

const findings = [];

for (const filePath of await walk(rootDir)) {
  const meta = await stat(filePath);
  if (meta.size > 1024 * 1024) continue;

  const text = await readFile(filePath, "utf8");
  for (const check of checks) {
    const matches = text.match(check.regex);
    if (matches) {
      findings.push({
        file: path.relative(rootDir, filePath),
        check: check.name,
        count: matches.length
      });
    }
  }
}

if (findings.length > 0) {
  console.error("Privacy check failed:");
  for (const finding of findings) {
    console.error(`- ${finding.file}: ${finding.check} (${finding.count})`);
  }
  process.exit(1);
}

console.log("Privacy check passed.");
