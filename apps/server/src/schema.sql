CREATE TABLE statuses (
    value TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    sort_order INTEGER NOT NULL
);

INSERT INTO statuses (value, label, sort_order) VALUES
('new', 'Новая', 1),
('in_progress', 'В работе', 2),
('waiting_client', 'Ожидает ответа клиента', 3),
('completed', 'Завершена', 4),
('cancelled', 'Отменена', 5);

CREATE TABLE priorities (
    value TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    sort_order INTEGER NOT NULL
);

INSERT INTO priorities (value, label, sort_order) VALUES
('low', 'Низкий', 1),
('medium', 'Средний', 2),
('high', 'Высокий', 3);

CREATE TABLE requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_name TEXT NOT NULL,
    contact TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL,
    priority TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (status) REFERENCES statuses(value),
    FOREIGN KEY (priority) REFERENCES priorities(value)
);

-- id: 1,
-- client_name: "Анна Смирнова",
-- contact: "+7 913 555-10-20",
-- title: "Нужна консультация по тарифу",
-- description: "Клиент хочет подобрать тариф для команды из 12 человек и уточнить условия оплаты.",
-- status: "new",
-- priority: "medium",
-- created_at: shiftDate(-5),
-- updated_at: shiftDate(-5)
