# HH AI Job Search Ops

Публичный кейс о том, как можно превратить поиск работы на HH.ru в управляемый AI Operations-процесс: сбор вакансий, скоринг, трекер, аналитика рынка, черновики сопроводительных и контроль качества перед откликом.

Репозиторий не содержит личных данных, реальных ссылок на резюме, cookies, токенов, приватных выгрузок, логов браузера или автоматических действий на внешних сайтах. Все примеры синтетические.

[English summary](README.en.md)

## Что внутри

- rule-based скоринг вакансий с объяснимыми решениями;
- пример воронки: `search -> parse -> score -> review -> draft -> manual approval`;
- конфигурация мультиагентного процесса;
- промпты для оценки вакансий, сопроводительных, разбора ответов и quality review;
- демо-данные и отчеты, которые можно запустить локально;
- privacy/safety правила, чтобы такой проект можно было безопасно показывать публично.

## Архитектура

```mermaid
flowchart LR
    A[Search slots] --> B[Vacancy parsing]
    B --> C[Normalization]
    C --> D[Scoring rules]
    D --> E[Human review]
    E --> F[Cover letter draft]
    F --> G[Manual approval]
    G --> H[External apply action]
    C --> I[Market dashboard]
    D --> I
    E --> J[Feedback loop]
    J --> D
```

Главная идея: AI-агент не “рассылает все подряд”, а работает как операционный слой над рынком вакансий. Он собирает данные, приводит их к структуре, объясняет решение и оставляет финальное действие человеку.

## Быстрый запуск

Требуется Node.js 20+.

```bash
npm run check
```

Отдельные команды:

```bash
npm run score
npm run report
npm run dashboard
```

После запуска обновятся:

- `examples/sample_scoring_output.json`
- `examples/sample_apply_report.md`
- `examples/sample_dashboard.html`

## Структура

```text
docs/       Архитектура, workflow, scoring, safety, выводы
examples/   Синтетические вакансии, отчеты и dashboard
prompts/    Шаблоны промптов для разных этапов процесса
src/        Демо-скрипты скоринга, отчета и dashboard
config/     Примеры конфигурации агентов и графа
scripts/    Проверки перед публикацией
```

## Ограничения демо

Этот репозиторий показывает подход и механику, а не поставляет production-бота для массовых откликов. В публичной версии намеренно нет:

- live-авторизации на HH.ru;
- browser profile/session данных;
- обхода ограничений сайтов;
- реальных контактов работодателей;
- реальных резюме, писем и ID аккаунтов;
- автоматического нажатия финальных кнопок отправки.

## Документация

- [Architecture](docs/architecture.md)
- [Workflow](docs/workflow.md)
- [Scoring model](docs/scoring-model.md)
- [Human in the loop](docs/human-in-the-loop.md)
- [Privacy and safety](docs/privacy-and-safety.md)
- [Case study](docs/case-study.md)
- [Lessons learned](docs/lessons-learned.md)
- [Publication checklist](docs/publication-checklist.md)

## Для чего это можно использовать

- как GitHub-кейс по AI Operations;
- как портфолио-проект по автоматизации личного workflow;
- как основу для статьи на VC.ru/DTF;
- как демонстрацию работы с AI-агентами, таблицами, браузером, правилами и quality gates.

## Лицензия

MIT. Синтетические примеры можно использовать свободно, но при переносе подхода на реальные сайты нужно соблюдать их правила, приватность данных и обязательный human approval перед внешними действиями.
