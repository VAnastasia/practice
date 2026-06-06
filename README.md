# Мини-CRM для учета клиентских заявок

Монорепозиторий для учебного frontend-приложения и пустой backend-заготовки. Frontend готов к подключению REST API, а без backend работает на mock-данных.

## Структура

```text
apps/
  client/
    index.html
    src/
      app.js
      api.js
      mockData.js
      styles.css
  server/
    src/
      app.js
      db.js
      index.js
      routes/
```

Backend-заготовка находится в `apps/server`.

## Запуск frontend

```bash
npm install
npm run dev
```

После запуска Vite покажет локальный URL, обычно `http://localhost:5173`.

## Запуск backend-заготовки

```bash
npm install
npm run dev:server
```

Сервер запускается на `http://localhost:3000`.

Проверочный endpoint:

```text
GET /api/health
```

Ответ:

```json
{
  "status": "ok"
}
```

Настройки находятся в `apps/server/.env`:

```env
PORT=3000
DATABASE_URL=./data/mini-crm.sqlite
```

Backend сейчас является пустой учебной заготовкой. CRUD-логика, таблицы, seed-данные и реальные API endpoint'ы не реализованы.

## Mock-режим

По умолчанию frontend использует mock-данные и не требует backend.

Настройки находятся в `apps/client/.env`:

```env
VITE_USE_MOCKS=true
VITE_API_BASE_URL=http://localhost:3000
```

Чтобы подключить backend:

```env
VITE_USE_MOCKS=false
VITE_API_BASE_URL=http://localhost:3000
```

## Ожидаемые API endpoints

### Заявки

- `GET /api/requests`
- `GET /api/requests/:id`
- `POST /api/requests`
- `PUT /api/requests/:id`
- `PATCH /api/requests/:id/status`
- `DELETE /api/requests/:id`

### Комментарии

- `GET /api/requests/:id/comments`
- `POST /api/requests/:id/comments`
- `DELETE /api/comments/:id`

### История

- `GET /api/requests/:id/history`
- `POST /api/requests/:id/history`

### Справочники

- `GET /api/statuses`
- `GET /api/priorities`

## Форматы данных

### Request

```json
{
  "id": 1,
  "client_name": "Анна Смирнова",
  "contact": "+7 913 555-10-20",
  "title": "Нужна консультация по тарифу",
  "description": "Описание заявки",
  "status": "new",
  "priority": "medium",
  "created_at": "2026-06-06T09:00:00.000Z",
  "updated_at": "2026-06-06T09:00:00.000Z"
}
```

### Comment

```json
{
  "id": 1,
  "request_id": 1,
  "author": "Менеджер",
  "text": "Комментарий",
  "created_at": "2026-06-06T09:00:00.000Z"
}
```

### History

```json
{
  "id": 1,
  "request_id": 1,
  "old_status": "new",
  "new_status": "in_progress",
  "changed_at": "2026-06-06T09:00:00.000Z",
  "changed_by": "Менеджер"
}
```

### Status

```json
{
  "value": "new",
  "label": "Новая"
}
```

Допустимые значения:

- `new` — Новая
- `in_progress` — В работе
- `waiting_client` — Ожидает ответа клиента
- `completed` — Завершена
- `cancelled` — Отменена

### Priority

```json
{
  "value": "medium",
  "label": "Средний"
}
```

Допустимые значения:

- `low` — Низкий
- `medium` — Средний
- `high` — Высокий

## Проверка backend

1. Запустите backend на адресе из `VITE_API_BASE_URL`.
2. Установите `VITE_USE_MOCKS=false`.
3. Перезапустите `npm run dev:client`.
4. Проверьте список заявок, создание, редактирование, смену статуса и комментарии.

Frontend показывает ошибки загрузки и сохранения, поэтому его можно использовать как проверочный клиент для студенческого API.
