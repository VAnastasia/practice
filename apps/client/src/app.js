import "./styles.css";
import {
  API_BASE_URL,
  USE_MOCKS,
  createComment,
  createRequest,
  deleteComment,
  deleteRequest,
  getComments,
  getHistory,
  getPriorities,
  getRequest,
  getRequests,
  getStatuses,
  updateRequest,
  updateRequestStatus
} from "./api.js";

const state = {
  requests: [],
  selectedRequest: null,
  comments: [],
  history: [],
  statuses: [],
  priorities: [],
  filters: {
    status: "all",
    priority: "all",
    search: ""
  },
  loading: true,
  detailLoading: false,
  error: "",
  toast: ""
};

const app = document.querySelector("#app");

function statusLabel(value) {
  return state.statuses.find((item) => item.value === value)?.label || value;
}

function priorityLabel(value) {
  return state.priorities.find((item) => item.value === value)?.label || value;
}

function formatDate(value) {
  if (!value) {
    return "—";
  }
  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function setToast(message) {
  state.toast = message;
  render();
  window.setTimeout(() => {
    if (state.toast === message) {
      state.toast = "";
      render();
    }
  }, 2600);
}

function filteredRequests() {
  const search = state.filters.search.trim().toLowerCase();
  return state.requests.filter((request) => {
    const matchesStatus = state.filters.status === "all" || request.status === state.filters.status;
    const matchesPriority = state.filters.priority === "all" || request.priority === state.filters.priority;
    const searchable = `${request.client_name} ${request.contact} ${request.title}`.toLowerCase();
    const matchesSearch = !search || searchable.includes(search);
    return matchesStatus && matchesPriority && matchesSearch;
  });
}

function render() {
  app.innerHTML = `
    <header class="topbar">
      <div>
        <p class="eyebrow">Учебное веб-приложение</p>
        <h1>Мини-CRM для клиентских заявок</h1>
      </div>
      <div class="runtime">
        <span class="mode ${USE_MOCKS ? "mock" : "api"}">${USE_MOCKS ? "Mock-данные" : "REST API"}</span>
        <span>${escapeHtml(API_BASE_URL)}</span>
      </div>
    </header>
    <main class="layout">
      <section class="sidebar" aria-label="Список заявок">
        ${renderToolbar()}
        ${renderFilters()}
        ${renderRequestList()}
      </section>
      <section class="details" aria-label="Карточка заявки">
        ${renderDetails()}
      </section>
    </main>
    ${renderDialog()}
    ${state.toast ? `<div class="toast" role="status">${escapeHtml(state.toast)}</div>` : ""}
  `;
  bindEvents();
}

function renderToolbar() {
  return `
    <div class="panel-head">
      <div>
        <h2>Заявки</h2>
        <p>${state.requests.length} всего</p>
      </div>
      <button class="primary" data-action="new-request">Новая заявка</button>
    </div>
  `;
}

function renderFilters() {
  return `
    <form class="filters" data-role="filters">
      <label>
        <span>Статус</span>
        <select name="status">
          <option value="all">Все статусы</option>
          ${state.statuses
            .map((status) => `<option value="${status.value}" ${state.filters.status === status.value ? "selected" : ""}>${status.label}</option>`)
            .join("")}
        </select>
      </label>
      <label>
        <span>Приоритет</span>
        <select name="priority">
          <option value="all">Все приоритеты</option>
          ${state.priorities
            .map(
              (priority) =>
                `<option value="${priority.value}" ${state.filters.priority === priority.value ? "selected" : ""}>${priority.label}</option>`
            )
            .join("")}
        </select>
      </label>
      <label class="wide">
        <span>Поиск</span>
        <input name="search" type="search" value="${escapeHtml(state.filters.search)}" placeholder="ФИО, контакт или тема" />
      </label>
    </form>
  `;
}

function renderRequestList() {
  if (state.loading) {
    return `<div class="state-box">Загрузка заявок...</div>`;
  }

  if (state.error) {
    return `
      <div class="state-box error">
        <strong>Ошибка загрузки данных</strong>
        <span>${escapeHtml(state.error)}</span>
        <button data-action="reload">Повторить</button>
      </div>
    `;
  }

  const requests = filteredRequests();
  if (!requests.length) {
    return `<div class="state-box">Заявок по выбранным условиям нет.</div>`;
  }

  return `
    <div class="request-list">
      ${requests.map(renderRequestItem).join("")}
    </div>
  `;
}

function renderRequestItem(request) {
  const active = state.selectedRequest && String(state.selectedRequest.id) === String(request.id);
  return `
    <button class="request-item ${active ? "active" : ""}" data-action="open-request" data-id="${request.id}">
      <span class="request-title">${escapeHtml(request.title)}</span>
      <span class="request-client">${escapeHtml(request.client_name)} · ${escapeHtml(request.contact)}</span>
      <span class="request-meta">
        <span class="badge status-${request.status}">${statusLabel(request.status)}</span>
        <span class="badge priority-${request.priority}">${priorityLabel(request.priority)}</span>
      </span>
      <span class="request-date">${formatDate(request.updated_at)}</span>
    </button>
  `;
}

function renderDetails() {
  if (state.detailLoading) {
    return `<div class="empty-detail">Загрузка карточки заявки...</div>`;
  }

  if (!state.selectedRequest) {
    return `<div class="empty-detail">Выберите заявку из списка или создайте новую.</div>`;
  }

  const request = state.selectedRequest;
  return `
    <article class="request-card">
      <div class="card-head">
        <div>
          <p class="muted">Заявка #${request.id}</p>
          <h2>${escapeHtml(request.title)}</h2>
        </div>
        <div class="actions">
          <button data-action="edit-request">Редактировать</button>
          <button class="danger" data-action="delete-request">Удалить</button>
        </div>
      </div>

      <div class="status-row">
        <label>
          <span>Текущий статус</span>
          <select data-action="change-status">
            ${state.statuses
              .map((status) => `<option value="${status.value}" ${request.status === status.value ? "selected" : ""}>${status.label}</option>`)
              .join("")}
          </select>
        </label>
        <div>
          <span>Приоритет</span>
          <strong class="badge priority-${request.priority}">${priorityLabel(request.priority)}</strong>
        </div>
      </div>

      <dl class="info-grid">
        <div>
          <dt>Клиент</dt>
          <dd>${escapeHtml(request.client_name)}</dd>
        </div>
        <div>
          <dt>Контакт</dt>
          <dd>${escapeHtml(request.contact)}</dd>
        </div>
        <div>
          <dt>Создана</dt>
          <dd>${formatDate(request.created_at)}</dd>
        </div>
        <div>
          <dt>Обновлена</dt>
          <dd>${formatDate(request.updated_at)}</dd>
        </div>
      </dl>

      <section class="text-section">
        <h3>Описание</h3>
        <p>${escapeHtml(request.description)}</p>
      </section>

      <section class="columns">
        ${renderComments()}
        ${renderHistory()}
      </section>
    </article>
  `;
}

function renderComments() {
  return `
    <div class="subpanel">
      <h3>Комментарии</h3>
      <form class="comment-form" data-role="comment-form">
        <input name="author" placeholder="Автор" />
        <textarea name="text" placeholder="Комментарий" rows="3"></textarea>
        <button class="primary" type="submit">Добавить</button>
      </form>
      <div class="timeline">
        ${
          state.comments.length
            ? state.comments.map(renderComment).join("")
            : `<div class="muted-box">Комментариев пока нет.</div>`
        }
      </div>
    </div>
  `;
}

function renderComment(comment) {
  return `
    <div class="timeline-item">
      <div>
        <strong>${escapeHtml(comment.author)}</strong>
        <span>${formatDate(comment.created_at)}</span>
      </div>
      <p>${escapeHtml(comment.text)}</p>
      <button class="link-danger" data-action="delete-comment" data-id="${comment.id}">Удалить</button>
    </div>
  `;
}

function renderHistory() {
  return `
    <div class="subpanel">
      <h3>История изменений</h3>
      <div class="timeline">
        ${
          state.history.length
            ? state.history.map(renderHistoryItem).join("")
            : `<div class="muted-box">История изменений пуста.</div>`
        }
      </div>
    </div>
  `;
}

function renderHistoryItem(item) {
  return `
    <div class="timeline-item">
      <div>
        <strong>${escapeHtml(item.changed_by)}</strong>
        <span>${formatDate(item.changed_at)}</span>
      </div>
      <p>${statusLabel(item.old_status)} → ${statusLabel(item.new_status)}</p>
    </div>
  `;
}

function renderDialog() {
  return `
    <dialog class="dialog" data-role="request-dialog">
      <form method="dialog" class="request-form" data-role="request-form">
        <div class="dialog-head">
          <h2 data-role="dialog-title">Новая заявка</h2>
          <button type="button" class="icon-button" data-action="close-dialog" aria-label="Закрыть">×</button>
        </div>
        <input type="hidden" name="id" />
        <label>
          <span>ФИО клиента</span>
          <input name="client_name" required />
        </label>
        <label>
          <span>Контакт</span>
          <input name="contact" required />
        </label>
        <label>
          <span>Тема заявки</span>
          <input name="title" required />
        </label>
        <label>
          <span>Описание</span>
          <textarea name="description" rows="5" required></textarea>
        </label>
        <div class="form-grid">
          <label>
            <span>Статус</span>
            <select name="status">
              ${state.statuses.map((status) => `<option value="${status.value}">${status.label}</option>`).join("")}
            </select>
          </label>
          <label>
            <span>Приоритет</span>
            <select name="priority">
              ${state.priorities.map((priority) => `<option value="${priority.value}">${priority.label}</option>`).join("")}
            </select>
          </label>
        </div>
        <p class="form-error" data-role="form-error"></p>
        <div class="dialog-actions">
          <button type="button" data-action="close-dialog">Отмена</button>
          <button class="primary" type="submit">Сохранить</button>
        </div>
      </form>
    </dialog>
  `;
}

function bindEvents() {
  app.querySelector('[data-action="new-request"]')?.addEventListener("click", () => openRequestDialog());
  app.querySelector('[data-action="reload"]')?.addEventListener("click", loadInitialData);
  app.querySelector('[data-action="edit-request"]')?.addEventListener("click", () => openRequestDialog(state.selectedRequest));
  app.querySelector('[data-action="delete-request"]')?.addEventListener("click", handleDeleteRequest);
  app.querySelector('[data-action="change-status"]')?.addEventListener("change", handleStatusChange);

  app.querySelectorAll('[data-action="open-request"]').forEach((button) => {
    button.addEventListener("click", () => openRequest(button.dataset.id));
  });

  app.querySelectorAll('[data-action="delete-comment"]').forEach((button) => {
    button.addEventListener("click", () => handleDeleteComment(button.dataset.id));
  });

  app.querySelectorAll('[data-action="close-dialog"]').forEach((button) => {
    button.addEventListener("click", closeDialog);
  });

  app.querySelector('[data-role="filters"]')?.addEventListener("input", handleFilters);
  app.querySelector('[data-role="request-form"]')?.addEventListener("submit", handleRequestSubmit);
  app.querySelector('[data-role="comment-form"]')?.addEventListener("submit", handleCommentSubmit);
}

async function loadInitialData() {
  state.loading = true;
  state.error = "";
  render();

  try {
    const [statuses, priorities, requests] = await Promise.all([getStatuses(), getPriorities(), getRequests()]);
    state.statuses = normalizeDirectory(statuses);
    state.priorities = normalizeDirectory(priorities);
    state.requests = requests;
    state.selectedRequest = null;
    state.comments = [];
    state.history = [];
  } catch (error) {
    state.error = error.message || "Не удалось загрузить данные";
  } finally {
    state.loading = false;
    render();
  }
}

function normalizeDirectory(items) {
  return items.map((item) => ({
    value: item.value ?? item.id ?? item.code,
    label: item.label ?? item.name ?? item.title ?? item.value
  }));
}

async function openRequest(id) {
  state.detailLoading = true;
  render();

  try {
    const [request, comments, history] = await Promise.all([getRequest(id), getComments(id), getHistory(id)]);
    state.selectedRequest = request;
    state.comments = comments;
    state.history = history;
  } catch (error) {
    state.selectedRequest = null;
    state.comments = [];
    state.history = [];
    setToast(error.message || "Заявка не найдена");
  } finally {
    state.detailLoading = false;
    render();
  }
}

function handleFilters(event) {
  const form = event.currentTarget;
  const data = new FormData(form);
  state.filters.status = data.get("status");
  state.filters.priority = data.get("priority");
  state.filters.search = data.get("search");
  render();
}

function openRequestDialog(request = null) {
  const dialog = app.querySelector('[data-role="request-dialog"]');
  const form = app.querySelector('[data-role="request-form"]');
  form.reset();
  form.elements.id.value = request?.id ?? "";
  form.elements.client_name.value = request?.client_name ?? "";
  form.elements.contact.value = request?.contact ?? "";
  form.elements.title.value = request?.title ?? "";
  form.elements.description.value = request?.description ?? "";
  form.elements.status.value = request?.status ?? "new";
  form.elements.priority.value = request?.priority ?? "medium";
  app.querySelector('[data-role="dialog-title"]').textContent = request ? "Редактирование заявки" : "Новая заявка";
  app.querySelector('[data-role="form-error"]').textContent = "";
  dialog.showModal();
}

function closeDialog() {
  app.querySelector('[data-role="request-dialog"]')?.close();
}

async function handleRequestSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const error = app.querySelector('[data-role="form-error"]');
  const payload = Object.fromEntries(new FormData(form));
  const id = payload.id;
  delete payload.id;

  if (!payload.client_name.trim() || !payload.contact.trim() || !payload.title.trim() || !payload.description.trim()) {
    error.textContent = "Заполните все обязательные поля.";
    return;
  }

  try {
    const saved = id ? await updateRequest(id, payload) : await createRequest(payload);
    state.requests = await getRequests();
    closeDialog();
    await openRequest(saved.id);
    setToast("Заявка сохранена.");
  } catch (requestError) {
    error.textContent = requestError.message || "Ошибка сохранения.";
  }
}

async function handleStatusChange(event) {
  if (!state.selectedRequest) {
    return;
  }

  const nextStatus = event.currentTarget.value;
  const previousStatus = state.selectedRequest.status;
  if (nextStatus === previousStatus) {
    return;
  }

  try {
    const updated = await updateRequestStatus(state.selectedRequest.id, {
      status: nextStatus,
      changed_by: "Frontend"
    });
    state.selectedRequest = updated;
    state.requests = await getRequests();
    state.history = await getHistory(updated.id);
    setToast("Статус обновлен.");
  } catch (error) {
    event.currentTarget.value = previousStatus;
    setToast(error.message || "Ошибка сохранения статуса.");
  }
}

async function handleDeleteRequest() {
  if (!state.selectedRequest) {
    return;
  }

  const confirmed = window.confirm("Удалить выбранную заявку?");
  if (!confirmed) {
    return;
  }

  try {
    await deleteRequest(state.selectedRequest.id);
    state.requests = await getRequests();
    state.selectedRequest = null;
    state.comments = [];
    state.history = [];
    setToast("Заявка удалена.");
    render();
  } catch (error) {
    setToast(error.message || "Ошибка удаления заявки.");
  }
}

async function handleCommentSubmit(event) {
  event.preventDefault();
  if (!state.selectedRequest) {
    return;
  }

  const form = event.currentTarget;
  const payload = Object.fromEntries(new FormData(form));
  if (!payload.author.trim() || !payload.text.trim()) {
    setToast("Заполните автора и текст комментария.");
    return;
  }

  try {
    await createComment(state.selectedRequest.id, payload);
    state.comments = await getComments(state.selectedRequest.id);
    form.reset();
    setToast("Комментарий добавлен.");
    render();
  } catch (error) {
    setToast(error.message || "Ошибка сохранения комментария.");
  }
}

async function handleDeleteComment(id) {
  if (!state.selectedRequest) {
    return;
  }

  try {
    await deleteComment(id);
    state.comments = await getComments(state.selectedRequest.id);
    setToast("Комментарий удален.");
    render();
  } catch (error) {
    setToast(error.message || "Ошибка удаления комментария.");
  }
}

loadInitialData();
