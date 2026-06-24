# Vacancy Scoring Prompt

Оцени вакансию для кандидата с фокусом на AI Operations, workflow automation и business operations.

## Input

```json
{
  "title": "",
  "company": "",
  "salary_min": null,
  "salary_max": null,
  "work_format": "",
  "description": "",
  "requirements": "",
  "url": ""
}
```

## Rules

1. Сначала проверь жесткие стопы.
2. Потом найди положительные сигналы.
3. Отдельно оцени salary fit.
4. Отдельно оцени риск того, что роль на самом деле sales/support/development.
5. Если вакансия спорная, выбери более осторожный статус.

## Output

```json
{
  "decision": "Первый приоритет | Можно рассмотреть | Только как подработка | Не откликать",
  "main_plus": "",
  "main_risk": "",
  "recommended_resume": "AI Automation | Operations Manager | Assistant | Не откликать",
  "ats_keywords": [],
  "reasoning": ""
}
```
