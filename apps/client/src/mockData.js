const now = new Date();

export const statusDirectory = [
  { value: "new", label: "Новая" },
  { value: "in_progress", label: "В работе" },
  { value: "waiting_client", label: "Ожидает ответа клиента" },
  { value: "completed", label: "Завершена" },
  { value: "cancelled", label: "Отменена" }
];

export const priorityDirectory = [
  { value: "low", label: "Низкий" },
  { value: "medium", label: "Средний" },
  { value: "high", label: "Высокий" }
];

let requests = [
  {
    id: 1,
    client_name: "Анна Смирнова",
    contact: "+7 913 555-10-20",
    title: "Нужна консультация по тарифу",
    description: "Клиент хочет подобрать тариф для команды из 12 человек и уточнить условия оплаты.",
    status: "new",
    priority: "medium",
    created_at: shiftDate(-5),
    updated_at: shiftDate(-5)
  },
  {
    id: 2,
    client_name: "Иван Петров",
    contact: "ivan.petrov@example.com",
    title: "Проблема с доступом",
    description: "После смены пароля клиент не может войти в личный кабинет.",
    status: "in_progress",
    priority: "high",
    created_at: shiftDate(-3),
    updated_at: shiftDate(-1)
  },
  {
    id: 3,
    client_name: "Мария Волкова",
    contact: "@maria_sales",
    title: "Запрос документов",
    description: "Нужны закрывающие документы за прошлый месяц.",
    status: "waiting_client",
    priority: "low",
    created_at: shiftDate(-2),
    updated_at: shiftDate(-1)
  }
];

let comments = [
  {
    id: 1,
    request_id: 2,
    author: "Менеджер",
    text: "Проверили учетную запись, блокировки нет. Запросили скриншот ошибки.",
    created_at: shiftDate(-1)
  },
  {
    id: 2,
    request_id: 3,
    author: "Бухгалтерия",
    text: "Документы подготовлены, ожидаем подтверждение email для отправки.",
    created_at: shiftDate(-1)
  }
];

let history = [
  {
    id: 1,
    request_id: 2,
    old_status: "new",
    new_status: "in_progress",
    changed_at: shiftDate(-2),
    changed_by: "Менеджер"
  },
  {
    id: 2,
    request_id: 3,
    old_status: "new",
    new_status: "waiting_client",
    changed_at: shiftDate(-1),
    changed_by: "Менеджер"
  }
];

let nextRequestId = 4;
let nextCommentId = 3;
let nextHistoryId = 3;

function shiftDate(days) {
  const date = new Date(now);
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

function clone(value) {
  return structuredClone(value);
}

function findRequest(id) {
  const request = requests.find((item) => String(item.id) === String(id));
  if (!request) {
    throw new Error("Заявка не найдена");
  }
  return request;
}

function delay(value) {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(clone(value)), 180);
  });
}

export async function getStatusesMock() {
  return delay(statusDirectory);
}

export async function getPrioritiesMock() {
  return delay(priorityDirectory);
}

export async function getRequestsMock() {
  return delay([...requests].sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at)));
}

export async function getRequestMock(id) {
  return delay(findRequest(id));
}

export async function createRequestMock(payload) {
  const timestamp = new Date().toISOString();
  const request = {
    id: nextRequestId++,
    client_name: payload.client_name,
    contact: payload.contact,
    title: payload.title,
    description: payload.description,
    status: payload.status || "new",
    priority: payload.priority || "medium",
    created_at: timestamp,
    updated_at: timestamp
  };
  requests = [request, ...requests];
  return delay(request);
}

export async function updateRequestMock(id, payload) {
  const request = findRequest(id);
  const oldStatus = request.status;
  Object.assign(request, {
    client_name: payload.client_name,
    contact: payload.contact,
    title: payload.title,
    description: payload.description,
    status: payload.status,
    priority: payload.priority,
    updated_at: new Date().toISOString()
  });
  if (oldStatus !== request.status) {
    history.unshift({
      id: nextHistoryId++,
      request_id: request.id,
      old_status: oldStatus,
      new_status: request.status,
      changed_at: request.updated_at,
      changed_by: "Frontend mock"
    });
  }
  return delay(request);
}

export async function updateRequestStatusMock(id, payload) {
  const request = findRequest(id);
  const oldStatus = request.status;
  request.status = payload.status;
  request.updated_at = new Date().toISOString();
  history.unshift({
    id: nextHistoryId++,
    request_id: request.id,
    old_status: oldStatus,
    new_status: payload.status,
    changed_at: request.updated_at,
    changed_by: payload.changed_by || "Frontend mock"
  });
  return delay(request);
}

export async function deleteRequestMock(id) {
  findRequest(id);
  requests = requests.filter((item) => String(item.id) !== String(id));
  comments = comments.filter((item) => String(item.request_id) !== String(id));
  history = history.filter((item) => String(item.request_id) !== String(id));
  return delay({ success: true });
}

export async function getCommentsMock(requestId) {
  findRequest(requestId);
  return delay(comments.filter((item) => String(item.request_id) === String(requestId)));
}

export async function createCommentMock(requestId, payload) {
  findRequest(requestId);
  const comment = {
    id: nextCommentId++,
    request_id: Number(requestId),
    author: payload.author,
    text: payload.text,
    created_at: new Date().toISOString()
  };
  comments.push(comment);
  return delay(comment);
}

export async function deleteCommentMock(id) {
  comments = comments.filter((item) => String(item.id) !== String(id));
  return delay({ success: true });
}

export async function getHistoryMock(requestId) {
  findRequest(requestId);
  return delay(history.filter((item) => String(item.request_id) === String(requestId)));
}

export async function createHistoryMock(requestId, payload) {
  findRequest(requestId);
  const entry = {
    id: nextHistoryId++,
    request_id: Number(requestId),
    old_status: payload.old_status,
    new_status: payload.new_status,
    changed_at: payload.changed_at || new Date().toISOString(),
    changed_by: payload.changed_by
  };
  history.unshift(entry);
  return delay(entry);
}
