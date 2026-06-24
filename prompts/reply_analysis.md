# Reply Analysis Prompt

Проанализируй ответ работодателя и предложи следующий шаг.

## Input

```json
{
  "vacancy_context": {},
  "employer_reply": "",
  "current_status": ""
}
```

## Output

```json
{
  "reply_type": "positive | rejection | test_task | unclear | scheduling",
  "next_action": "",
  "risk": "",
  "draft_response": "",
  "needs_human_confirmation": true
}
```

## Rules

- Не соглашайся на тестовое задание автоматически.
- Не подтверждай созвон автоматически.
- Если ответ содержит новый scope роли, заново проверь hard stops.
- Если работодатель просит персональные данные, пометь риск.
