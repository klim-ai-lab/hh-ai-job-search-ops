#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const inputPath = process.argv[2] ?? path.join(rootDir, "examples/sample_scoring_output.json");
const outputPath = process.argv[3] ?? path.join(rootDir, "examples/sample_dashboard.html");
const scored = JSON.parse(await readFile(inputPath, "utf8"));

const decisions = ["Первый приоритет", "Можно рассмотреть", "Только как подработка", "Не откликать"];
const counts = Object.fromEntries(decisions.map((decision) => [decision, scored.filter((row) => row.decision === decision).length]));
const topRows = scored
  .slice()
  .sort((a, b) => b.score - a.score)
  .slice(0, 5);

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>HH AI Job Search Ops — Demo Dashboard</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #f7f8fb;
      --card: #ffffff;
      --line: #dbe1ea;
      --text: #111827;
      --muted: #64748b;
      --accent: #2563eb;
      --good: #047857;
      --warn: #b45309;
      --bad: #b91c1c;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Inter, Arial, sans-serif;
      background: var(--bg);
      color: var(--text);
    }
    main {
      max-width: 1120px;
      margin: 0 auto;
      padding: 40px 24px;
    }
    h1 {
      margin: 0 0 8px;
      font-size: 32px;
      line-height: 1.15;
    }
    p {
      margin: 0;
      color: var(--muted);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
      margin: 28px 0;
    }
    .metric {
      border: 1px solid var(--line);
      border-radius: 8px;
      background: var(--card);
      padding: 16px;
    }
    .metric strong {
      display: block;
      margin-top: 8px;
      font-size: 30px;
      line-height: 1;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      overflow: hidden;
      border-radius: 8px;
      background: var(--card);
      border: 1px solid var(--line);
    }
    th, td {
      padding: 12px 14px;
      text-align: left;
      border-bottom: 1px solid var(--line);
      vertical-align: top;
      font-size: 14px;
    }
    th {
      color: var(--muted);
      font-weight: 700;
      background: #f1f5f9;
    }
    tr:last-child td { border-bottom: 0; }
    .score {
      font-weight: 700;
      color: var(--accent);
      white-space: nowrap;
    }
    .priority { color: var(--good); font-weight: 700; }
    .review { color: var(--warn); font-weight: 700; }
    .reject { color: var(--bad); font-weight: 700; }
    @media (max-width: 760px) {
      .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      main { padding: 28px 16px; }
      table { display: block; overflow-x: auto; }
    }
  </style>
</head>
<body>
  <main>
    <h1>HH AI Job Search Ops</h1>
    <p>Синтетический dashboard: скоринг вакансий, решения, риски и очередь на ручное подтверждение.</p>

    <section class="grid" aria-label="Summary metrics">
      ${decisions.map((decision) => `<div class="metric"><span>${escapeHtml(decision)}</span><strong>${counts[decision]}</strong></div>`).join("\n      ")}
    </section>

    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Вакансия</th>
          <th>Score</th>
          <th>Решение</th>
          <th>Резюме</th>
          <th>Риск</th>
        </tr>
      </thead>
      <tbody>
        ${topRows.map((row) => {
          const className = row.decision === "Первый приоритет" ? "priority" : row.decision === "Не откликать" ? "reject" : "review";
          return `<tr>
          <td>${escapeHtml(row.id)}</td>
          <td>${escapeHtml(row.title)}<br><small>${escapeHtml(row.company)}</small></td>
          <td class="score">${escapeHtml(row.score)}</td>
          <td class="${className}">${escapeHtml(row.decision)}</td>
          <td>${escapeHtml(row.recommended_resume)}</td>
          <td>${escapeHtml(row.main_risk)}</td>
        </tr>`;
        }).join("\n        ")}
      </tbody>
    </table>
  </main>
</body>
</html>
`;

await writeFile(outputPath, html, "utf8");
console.log(`Dashboard written -> ${path.relative(rootDir, outputPath)}`);
