# AI Agents Workspace

![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)
![React](https://img.shields.io/badge/React-19.1-61dafb)
![Vite](https://img.shields.io/badge/Vite-6.3-646cff)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12.38-ff00ff)

---

## О проекте

AI Agents Workspace — это веб-приложение, демонстрирующее мультиагентную систему 
с вероятностной маршрутизацией. Пользователь вводит запрос и/или загружает файл, 
после чего **6 агентов** выполняют обработку:

1. **Initiator** — анализирует запрос и определяет начальный маршрут
2. **Searcher** — имитирует поиск информации
3. **Filter** — имитирует фильтрацию данных
4. **Enricher** — имитирует обогащение контекста
5. **Validator** — проверяет результаты и может вернуть на доработку
6. **Synthesizer** — собирает итоговый ответ

Ключевая особенность: **маршрут не фиксирован**. Агенты могут работать 
последовательно или параллельно, а Validator может отправлять результаты 
на повторную обработку, создавая циклы в маршруте.

Приложение **не использует реальные AI-модели** — вся логика реализована через имитацию работы с прогресс-барами и задержками.

---


## Технологии

| Технология | Версия |
|------------|--------|
| React | 19.1 |
| TypeScript | 5.8 |
| Vite | 6.3 |
| React Router DOM | 7.14 |
| Framer Motion | 12.38 |
| CSS (БЭМ) |

---

## Установка и запуск

```bash
# 1. Клонировать репозиторий
git clone https://github.com/pavl3nus/ai-agents-workspace.git
cd ai-agents-workspace

# 2. Установить зависимости
npm install

# 3. Запустить в режиме разработки / продакшена
npm run dev / npm run build

# Приложение будет доступно по адресу `http://localhost:5173` / `http://localhost:4173`
```

---

## Архитектура

### Структура проекта

```
src/
├── agents/                    # Логика агентов
│   ├── agentPipeline.ts       # Пайплайн
│   ├── pipelineUtils.ts       # Утилиты
|   ├── router.ts              # Маршрутизация агентов
│   ├── agents.ts              # Типы
│   └── agentsConfig.ts        # Начальная конфигурация
│
├── components/                # React-компоненты
│   ├── AgentCard.tsx          # Карточка агента
│   ├── AgentGraph.tsx         # SVG-слой с линиями связей
│   ├── FileInput.tsx          # Кнопка загрузки файла
│   ├── PipelineResult.tsx     # Блок с результатами
│   ├── PromptSubmitButton.tsx # Кнопка отправки
│   └── TaskInfo.tsx           # Информация о задаче
│
├── hooks/
│   └── useCardPositions.ts    # Отслеживание позиций карточек
│
├── pages/
│   ├── PromptPage.tsx         # Страница ввода задачи
│   └── AgentsPage.tsx         # Страница визуализации агентов
│
├── styles/                    # CSS-файлы (БЭМ)
│   ├── variables.css          # CSS-переменные
│   ├── button.css             # Общие стили кнопок
│   ├── AgentCard.css
│   ├── AgentGraph.css
│   ├── AgentsPage.css
│   ├── PipelineResult.css
│   ├── FileInput.css
│   ├── PromptPage.css
│   └── TaskInfo.css
│
├── App.tsx                    # Корневой компонент с роутингом
└── main.tsx                   # Точка входа
```


### Как работает пайплайн

---

#### Вход
Точкой входа в пайплайн является функция ```execute(prompt, file)```, аргументы которой - текст запроса и приложенный файл.
Если так произошло, что и изображение, и текст отсутствуют, возвращается пустой результат.

Далее формируется контекст, в зависимости от которого слегка модифицируются вероятности участия конкретных агентов в обработке запроса, например, при приложении файла в запросе с большей долей вероятности будет задействован агент ```Enricher```.

####  Принятие решений

**Router** (`decide`) определяет следующих агентов на основе вероятностей:

| Агент | Может перейти к |
|-------|-----------------|
| Initiator | Searcher, Filter, Enricher, или параллельно к 2-3 агентам |
| Searcher | Validator (80%) или Synthesizer (20%) |
| Filter | Validator (80%) или Synthesizer (20%) |
| Enricher | Validator (80%) или Synthesizer (20%) |
| Validator | Enricher, Searcher, Filter, или Synthesizer (равновероятно) |

**Ограничения:**
- ```Validator``` отправляет результат назад максимум 2 раза, затем принудительно к ```Synthesizer```
- При параллельном запуске все агенты идут к ```Validator```

#### Цикл обработки

1. Запускается ```Initiator``` со статусом `working`, прогресс 0→100%
2. ```Router``` определяет следующих агентов
3. Если один агент — запускается последовательно с анимацией ребра
4. Если несколько — запускаются параллельно через `Promise.all`, затем все идут к Validator
5. Каждый агент добавляет свой вклад в `context.contributions`
6. ```Validator``` проверяет результат и решает: завершить или вернуть на доработку
7. Цикл повторяется до достижения ```Synthesizer```
8. ```Synthesizer``` собирает итоговый ответ

#### Результат

```js
{
  summary: "Complex work with parallels.",
  text: "исходный запрос",
  path: "Initiator → Searcher → Validator → Synthesizer",
  contributions: [
    "Initiator: Task requires information retrieval",
    "Searcher: Search results ready for validation",
    "Validator: All checks passed, finalizing result",
    "Synthesizer: Task completed"
  ]
}
```

---

##  Особенности реализации

### 1. Визуализация графа агентов
- SVG-слой под React-компонентами для анимации передачи данных
- Позиции карточек отслеживаются через `useCardPositions` (ResizeObserver + getBoundingClientRect)
- Анимации рёбер: `growAndFade` + `activePulse`

### 2. Управление прогрессом
- `simulateProgress` — универсальная утилита для имитации загрузки

### 3. Архитектурные паттерны
- **Dependency Injection**: `AgentPipeline` получает колбэки через конструктор
- **Observer Pattern**: `onProgress` оповещает UI об изменениях

### 4. CSS-архитектура
- Методология **БЭМ** для именования классов
- CSS-переменные для цветов и градиентов
- Общие стили кнопок вынесены в `button.css`

---

##  Автор

**Павленко Александр**
- GitHub: [@pavl3nus](https://github.com/pavl3nus)
- Telegram: [@pav3nus](https://t.me/pavl3nus)

---
