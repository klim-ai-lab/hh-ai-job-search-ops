#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const inputPath = process.argv[2] ?? path.join(rootDir, "examples/sample_vacancies.csv");
const outputPath = process.argv[3] ?? path.join(rootDir, "examples/sample_scoring_output.json");

const HARD_STOPS = [
  { label: "Sales / lead generation as core", regex: /\b(sales|cold calls?|lead generation|outbound|account pipeline)\b/i },
  { label: "Support/helpdesk as core", regex: /\b(support queue|helpdesk|chat operator|service desk|incident response)\b/i },
  { label: "Developer role as core", regex: /\b(backend|frontend|developer|production code|ci\/cd|python automation developer)\b/i },
  { label: "24/7 or night shifts", regex: /\b(24\/7|night shifts?|constant online)\b/i },
  { label: "Full ownership / P&L risk", regex: /\b(coo|head of operations|p&l|full business ownership)\b/i },
  { label: "Restricted domain", regex: /\b(igaming|crypto|payments)\b/i }
];

const POSITIVE_SIGNALS = [
  { label: "AI operations", weight: 30, regex: /\b(ai|llm|gpt|automation|no-code|low-code|make|n8n|zapier)\b|\b(ai agents?|ai assistants?)\b/i },
  { label: "Operations", weight: 20, regex: /\b(operations|process|workflow|coordination|contractors?|control)\b/i },
  { label: "Analytics/reporting", weight: 10, regex: /\b(dashboard|reporting|metrics|spreadsheets?|google sheets|unit economics)\b/i },
  { label: "Remote fit", weight: 10, field: "work_format", regex: /\bremote\b/i },
  { label: "Human-in-the-loop", weight: 5, regex: /\b(review|quality|approval|control)\b/i }
];

const RISK_SIGNALS = [
  { label: "Office/hybrid format", penalty: 10, field: "work_format", regex: /\b(office|hybrid)\b/i },
  { label: "Broad ownership risk", penalty: 15, regex: /\b(own all|full ownership|end-to-end business|p&l)\b/i },
  { label: "Possible support drift", penalty: 10, regex: /\b(sla|queue|escalation)\b/i }
];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && quoted && next === '"') {
      cell += '"';
      i += 1;
      continue;
    }

    if (char === '"') {
      quoted = !quoted;
      continue;
    }

    if (char === "," && !quoted) {
      row.push(cell);
      cell = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") i += 1;
      row.push(cell);
      if (row.some((value) => value.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
      continue;
    }

    cell += char;
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  const [headers, ...records] = rows;
  return records.map((record) => Object.fromEntries(headers.map((header, index) => [header, record[index] ?? ""])));
}

function textFor(row, signal) {
  if (signal.field) return row[signal.field] ?? "";
  return `${row.title} ${row.description} ${row.requirements}`;
}

function salaryFit(row) {
  const salaryMin = Number(row.salary_min || 0);
  if (salaryMin >= 150000) return { label: "Salary fit", weight: 10 };
  if (salaryMin >= 120000) return { label: "Salary compromise", weight: 0 };
  return { label: "Low salary", weight: -20 };
}

function recommendResume(row, hardStops) {
  if (hardStops.length > 0) return "Не откликать";
  const title = row.title.toLowerCase();
  const text = `${row.title} ${row.description} ${row.requirements}`.toLowerCase();
  if (/\b(assistant|founder office|ceo)\b/.test(title)) return "Assistant";
  if (/\b(ai|no-code|low-code|automation specialist)\b/.test(title)) return "AI Automation";
  if (/\b(ai agents?|ai assistants?|n8n|make|zapier|workflow automation)\b/.test(text)) return "AI Automation";
  return "Operations Manager";
}

function buildKeywords(row, signals) {
  const text = `${row.title} ${row.description} ${row.requirements}`.toLowerCase();
  const keywords = [];

  if (/\b(ai|llm|gpt)\b|\b(ai agents?|ai assistants?)\b/.test(text)) keywords.push("AI operations");
  if (/\b(automation|workflow|workflows)\b/.test(text)) keywords.push("workflow automation");
  if (/\b(no-code|low-code|n8n|make|zapier)\b/.test(text)) keywords.push("no-code automation");
  if (/\b(dashboard|dashboards|report|reports|reporting|metric|metrics|spreadsheet|spreadsheets|google sheets)\b/.test(text)) keywords.push("dashboards");
  if (/\b(process|processes|coordination|operations)\b/.test(text)) keywords.push("process control");
  if (/\b(contractor|contractors|cost|unit economics)\b/.test(text)) keywords.push("cost control");

  for (const signal of signals) {
    if (!keywords.includes(signal)) keywords.push(signal);
  }

  return keywords.slice(0, 6);
}

function decide(row, score, hardStops) {
  if (hardStops.length > 0) return "Не откликать";
  const salaryMin = Number(row.salary_min || 0);
  const isFlexibleSideRole = score >= 40 && salaryMin < 150000 && /\b(remote|flexible)\b/i.test(row.work_format);

  if (score >= 75 && salaryMin >= 150000) return "Первый приоритет";
  if (score >= 55 && salaryMin >= 130000) return "Можно рассмотреть";
  if (score >= 55 && salaryMin < 130000) return "Только как подработка";
  if (score >= 30 && salaryMin >= 150000) return "Можно рассмотреть";
  if (isFlexibleSideRole) return "Только как подработка";
  return "Не откликать";
}

function explain(row, decision, hardStops, risks) {
  if (hardStops.length > 0) {
    return {
      main_plus: "Есть отдельные полезные сигналы, но core роли не совпадает со стратегией.",
      main_risk: hardStops[0]
    };
  }

  if (decision === "Первый приоритет") {
    return {
      main_plus: "Сильное совпадение: AI/automation + operations + измеримый процесс.",
      main_risk: risks[0] ?? "Проверить реальный scope и ожидания по самостоятельности."
    };
  }

  if (decision === "Можно рассмотреть") {
    return {
      main_plus: "Есть полезный operations/process контур.",
      main_risk: risks[0] ?? "Нужно уточнить, насколько роль близка к automation/AI."
    };
  }

  if (decision === "Только как подработка") {
    return {
      main_plus: "Роль может быть спокойной и гибкой.",
      main_risk: "Ниже основной зарплатной стратегии."
    };
  }

  return {
    main_plus: "Слабое совпадение с целевым треком.",
    main_risk: risks[0] ?? "Недостаточно AI/automation/operations сигналов."
  };
}

function scoreVacancy(row) {
  const matchedStops = HARD_STOPS.filter((rule) => rule.regex.test(textFor(row, rule))).map((rule) => rule.label);
  const matchedSignals = [];
  const matchedRisks = [];
  let score = 0;

  for (const signal of POSITIVE_SIGNALS) {
    if (signal.regex.test(textFor(row, signal))) {
      score += signal.weight;
      matchedSignals.push(signal.label);
    }
  }

  const salary = salaryFit(row);
  score += salary.weight;
  matchedSignals.push(salary.label);

  for (const risk of RISK_SIGNALS) {
    if (risk.regex.test(textFor(row, risk))) {
      score -= risk.penalty;
      matchedRisks.push(risk.label);
    }
  }

  score = Math.max(0, Math.min(100, score));
  const decision = decide(row, score, matchedStops);
  const explanation = explain(row, decision, matchedStops, matchedRisks);

  return {
    id: row.id,
    title: row.title,
    company: row.company,
    salary_min: Number(row.salary_min || 0),
    salary_max: Number(row.salary_max || 0),
    work_format: row.work_format,
    score,
    decision,
    recommended_resume: recommendResume(row, matchedStops),
    main_plus: explanation.main_plus,
    main_risk: explanation.main_risk,
    ats_keywords: buildKeywords(row, matchedSignals),
    hard_stops: matchedStops,
    source_url: row.url
  };
}

const csv = await readFile(inputPath, "utf8");
const scored = parseCsv(csv).map(scoreVacancy);

await writeFile(outputPath, `${JSON.stringify(scored, null, 2)}\n`, "utf8");
console.log(`Scored ${scored.length} vacancies -> ${path.relative(rootDir, outputPath)}`);

export { parseCsv, scoreVacancy };
