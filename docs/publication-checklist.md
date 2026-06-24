# Publication Checklist

## Перед публикацией

1. Запустить проверку:

   ```bash
   npm run check
   ```

2. Убедиться, что репозиторий содержит только публичную папку, а не рабочую HH-директорию.

3. Проверить приватные следы:

   ```bash
   npm run privacy
   ```

4. Открыть вручную:

   - `README.md`
   - `docs/case-study.md`
   - `examples/sample_apply_report.md`
   - `examples/sample_dashboard.html`
   - `config/agents.example.json`

5. Убедиться, что нигде нет:

   - реального email/Telegram/телефона;
   - реальных ссылок на HH-резюме;
   - Google Docs/Sheets private links;
   - локальных путей;
   - токенов, cookies, browser profiles;
   - реальных HR-контактов.

## GitHub settings

Рекомендуемое имя репозитория:

```text
hh-ai-job-search-ops
```

Описание:

```text
AI Operations case study: structured HH.ru job search workflow with vacancy scoring, tracker logic, prompts, reports and human-in-the-loop safety.
```

Topics:

```text
ai-operations
workflow-automation
job-search
multi-agent
human-in-the-loop
nodejs
portfolio
```

## После публикации

1. Проверить, что README корректно отображает Mermaid diagram.
2. Открыть Actions и убедиться, что CI прошел.
3. Добавить ссылку на репозиторий в портфолио/профиль.
4. Для статьи использовать `docs/case-study.md` как основу.
