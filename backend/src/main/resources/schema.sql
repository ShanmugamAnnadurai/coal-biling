CREATE TABLE IF NOT EXISTS bills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    quantity REAL NOT NULL,
    price_per_ton REAL NOT NULL,
    total_amount REAL NOT NULL,
    date_time TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT,
    total_purchases REAL DEFAULT 0,
    total_orders INTEGER DEFAULT 0,
    last_purchase_date TEXT
);

CREATE TABLE IF NOT EXISTS stock_movements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    quantity REAL NOT NULL,
    date TEXT NOT NULL,
    notes TEXT,
    date_time TEXT NOT NULL
);
