const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const db = new sqlite3.Database('./contacts.db', (err) => {
    if (err) console.error('Ошибка БД:', err);
});

db.run(`CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    notes TEXT
)`);
app.get('/api/contacts', (req, res) => {
    const search = req.query.search || '';
    const query = `SELECT * FROM contacts WHERE full_name LIKE ? OR phone LIKE ? ORDER BY full_name ASC`;
    db.all(query, [`%${search}%`, `%${search}%`], (err, rows) => {
        res.json(rows);
    });
});

app.post('/api/contacts', (req, res) => {
    const { full_name, phone, email, notes } = req.body;
    db.run(`INSERT INTO contacts (full_name, phone, email, notes) VALUES (?, ?, ?, ?)`, 
        [full_name, phone, email, notes], function(err) {
        res.json({ id: this.lastID, full_name, phone, email, notes });
    });
});

app.put('/api/contacts/:id', (req, res) => {
    const { full_name, phone, email, notes } = req.body;
    db.run(`UPDATE contacts SET full_name = ?, phone = ?, email = ?, notes = ? WHERE id = ?`, 
        [full_name, phone, email, notes, req.params.id], function(err) {
        res.json({ id: req.params.id, full_name, phone, email, notes });
    });
});

app.delete('/api/contacts/:id', (req, res) => {
    db.run(`DELETE FROM contacts WHERE id = ?`, req.params.id, function(err) {
        res.json({ message: 'Удалено' });
    });
});

app.listen(PORT, () => console.log(`Сервер запущен: http://localhost:${PORT}`));