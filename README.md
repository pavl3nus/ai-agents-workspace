# AI Agents Workspace

![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)
![React](https://img.shields.io/badge/React-19.1-61dafb)
![Vite](https://img.shields.io/badge/Vite-6.3-646cff)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12.38-ff00ff)

---

## О проекте

AI Agents Workspace — это веб-приложение, демонстрирующее работу агентов, которые совместно выполняют задачи пользователя. Пользователь вводит текстовый промпт и/или загружает изображение, после чего система из трёх агентов последовательно обрабатывает запрос:

1. **Initiator** — анализирует задачу и запускает пайплайн
2. **Operator** — универсальный исполнитель (инвертирует текст / применяет сепию к изображению)
3. **Synthesizer** — формирует итоговый результат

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
| Canvas API |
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
│   ├── AgentPipeline.ts       # Пайплайн
│   ├── TextProcessor.ts       # Обработка текста
│   ├── ImageProcessor.ts      # Обработка изображений
│   ├── pipelineUtils.ts       # Утилиты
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
│   ├── PromptPage.css
│   └── TaskInfo.css
│
├── App.tsx                    # Корневой компонент с роутингом
└── main.tsx                   # Точка входа
```


### Как работает пайплайн

1. **Инициализация**: `AgentsPage` создаёт экземпляр `AgentPipeline` и передаёт ему колбэки для обновления состояния нод и анимации рёбер.

2. **Фаза 1 — Initiator**:
   - Задержка 3 сек
   - Статус `working` → имитация прогресса → статус `done`
   - Анимация передачи по ребру `e1` (2 сек)

3. **Фаза 2 — Operator**:
   - Параллельная обработка текста и изображения
   - Прогресс вычисляется как среднее от двух задач
   - `TextProcessor`: инвертирует строку
   - `ImageProcessor`: накладывает сепию через Canvas API
   - Статус `done`

4. **Фаза 3 — Synthesizer**:
   - Анимация по `e2`
   - Имитация работы → статус `done`
   - Отображение результата

---

##  Особенности реализации

### 1. Визуализация графа агентов
- SVG-слой под React-компонентами для анимации передачи данных
- Позиции карточек отслеживаются через `useCardPositions` (ResizeObserver + getBoundingClientRect)
- Анимации рёбер: `growAndFade` + `activePulse`

### 2. Управление прогрессом
- `simulateProgress` — универсальная утилита для имитации загрузки
- `requestAnimationFrame` для плавного обновления

### 3. Архитектурные паттерны
- **Dependency Injection**: `AgentPipeline` получает колбэки через конструктор
- **Strategy Pattern**: `TextProcessor` и `ImageProcessor` взаимозаменяемы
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