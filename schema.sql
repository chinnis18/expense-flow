CREATE TABLE IF NOT EXISTS expenses (
 id TEXT PRIMARY KEY,
 title TEXT NOT NULL,
 merchant TEXT NOT NULL,
 expense_date TEXT NOT NULL,
 amount_paise INTEGER NOT NULL CHECK(amount_paise > 0),
 category TEXT NOT NULL,
 employee TEXT NOT NULL,
 notes TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending','Approved','Rejected')),
 source TEXT NOT NULL CHECK(source IN ('Manual','MCP','Sample')),
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL
);
