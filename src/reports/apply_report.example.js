#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const inputPath = process.argv[2] ?? path.join(rootDir, "examples/sample_scoring_output.json");
const outputPath = process.argv[3] ?? path.join(rootDir, "examples/sample_apply_report.md");

const scored = JSON.parse(await readFile(inputPath, "utf8"));
const decisions = ["Первый приоритет", "Можно рассмотреть", "Только как подработка", "Не откликать"];
const counts = Object.fromEntries(decisions.map((decision) => [decision, scored.filter((row) => row.decision === decision).length]));
const candidates = scored.filter((row) => row.decision !== "Не откликать");
const rejected = scored.filter((row) => row.decision === "Не откликать");

function tableRow(values) {
  return `| ${values.map((value) => String(value).replaceAll("\n", " ")).join(" | ")} |`;
}

const lines = [
  "# Демо-отчет по очереди вакансий",
  "",
  "Дата: 2026-06-24",
  "",
  "## Сводка",
  "",
  "| Решение | Количество |",
  "| --- | ---: |",
  ...decisions.map((decision) => tableRow([decision, counts[decision]])),
  "",
  "## Очередь на ручное решение",
  "",
  "| ID | Вакансия | Компания | Решение | Резюме | Риск |",
  "| --- | --- | --- | --- | --- | --- |",
  ...candidates.map((row) => tableRow([row.id, row.title, row.company, row.decision, row.recommended_resume, row.main_risk])),
  "",
  "## Не откликать",
  "",
  "| ID | Причина |",
  "| --- | --- |",
  ...rejected.map((row) => tableRow([row.id, row.hard_stops[0] ?? row.main_risk])),
  "",
  "## Следующий шаг",
  "",
  "Проверить вакансии первого приоритета вручную, затем подготовить финальные сопроводительные и только после этого принимать решение об отклике.",
  ""
];

await writeFile(outputPath, lines.join("\n"), "utf8");
console.log(`Report written -> ${path.relative(rootDir, outputPath)}`);
