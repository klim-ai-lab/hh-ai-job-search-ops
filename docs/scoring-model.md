# Scoring Model

Скоринг намеренно rule-based. Это делает решения объяснимыми и удобными для ручной настройки.

## Положительные сигналы

| Сигнал | Вес | Пример |
| --- | ---: | --- |
| AI / automation | +30 | AI agents, workflow automation, no-code automation |
| Operations | +20 | processes, reporting, coordination, business operations |
| Data / analytics | +10 | dashboards, spreadsheets, metrics |
| Remote format | +10 | remote-first, distributed team |
| Salary fit | +10 | нижняя граница от 150k RUB |
| Human-in-the-loop context | +5 | review, quality control, approval workflows |

## Риски

| Риск | Штраф | Почему |
| --- | ---: | --- |
| Офис как обязательный формат | -10 | Не соответствует remote-first стратегии |
| Низкая зарплата | -20 | Роль не тянет на основной трек |
| Размытая ответственность | -10 | Сложно понять реальный scope |
| P&L / full ownership | -25 | Это ближе к Head/COO, а не к целевому операционному треку |

## Жесткие стопы

- sales, cold calls, lead generation;
- support, helpdesk, chat operator;
- developer role as core;
- QA automation / test automation as core;
- iGaming / crypto / payments as the main domain;
- 24/7, night shifts, constant online;
- full business ownership / COO / Head of Operations.

## Решение

| Условие | Решение |
| --- | --- |
| Есть жесткий стоп | `Не откликать` |
| Score >= 75 и зарплата подходит | `Первый приоритет` |
| Score >= 55 | `Можно рассмотреть` |
| Score >= 40 и роль гибкая/спокойная | `Только как подработка` |
| Иначе | `Не откликать` |

## Почему не ML

Для такого workflow важнее прозрачность, чем “магия модели”. Rule-based слой легко объяснить, отладить и показать в портфолио. LLM можно использовать поверх него для анализа текста, но финальное решение должно оставаться проверяемым.
