import express from 'express';
import sqlite3 from 'sqlite3';

const app = express();
app.use(express.json());

const db = new sqlite3.Database('./database.db')

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS produtoras (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        cnpj TEXT NOT NULL UNIQUE,
        website TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS jogos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        preco REAL NOT NULL,
        id_produtora INTEGER NOT NULL,
        FOREIGN KEY (id_produtora) REFERENCES produtoras(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        cpf TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS biblioteca (
        id_usuario INTEGER NOT NULL,
        id_jogo INTEGER NOT NULL,
        horas_jogadas INTEGER NOT NULL,
        PRIMARY KEY (id_usuario, id_jogo),
        FOREIGN KEY (id_usuario) REFERENCES usuarios(id),
        FOREIGN KEY (id_jogo) REFERENCES jogos(id)
    )`);

    db.get("SELECT COUNT(*) as total FROM produtoras", (err, row) => {
        if (row.total === 0) {
            db.run("INSERT INTO produtoras (nome, cnpj, website) VALUES ('Fábrica de Software', '12345678901234', 'fabricadesoftware.com'), ('Ulbra', '98765432109876', 'ulbra.com'), ('Marianne LTDA', '11223344556677', 'marianneltda.com')");
            db.run("INSERT INTO jogos (titulo, preco, id_produtora) VALUES ('Minecraft', 99.90, 1), ('Far Cry', 150.00, 2), ('God of War', 200.00, 3)");
            db.run("INSERT INTO usuarios (nome, cpf, email) VALUES ('Beto Bolado', '11122233344', 'betobolado@email.com'), ('Ana Bacana', '55566677788', 'anabacana@email.com'), ('Pedro Pedroca', '99900011122', 'pedropedroca@email.com')");
            db.run("INSERT INTO biblioteca (id_usuario, id_jogo, horas_jogadas) VALUES (1, 1, 10), (2, 2, 5), (3, 3, 50)");
        }
    });
});

// Funcionalidades Produtoras: Cadastrar e Listar todas as produtoras
app.post('/produtoras', (req, res) => {
    const {nome, cnpj, website} = req.body;

    db.run ('INSERT INTO produtoras (nome, cnpj, website) VALUES (?, ?, ?)', [nome, cnpj, website], function (err) {
    if (err) {
            res.status(500).json({ erro: err.message});
        } else {
            res.status(201).json({ id: this.lastID, nome, cnpj, website});
        }
    });
});

app.get('/produtoras', (req, res) => {
    db.all('SELECT * FROM produtoras', [], (err, rows) => {
        if (err) {
            res.status(500).json({ erro: err.message });
        } else {
            res.status(200).json(rows);
        }
    });
});


// Funcionalidades Jogos: Cadastrar, Atualizar preço, Listar todos e Buscar por preço (todos os resultados abaixo de um valor X).
app.post('/jogos', (req, res) => {
    const {titulo, preco, id_produtora} = req.body;

    db.run ('INSERT INTO produtoras (titulo, preco, id_produtora) VALUES (?, ?, ?)', [titulo, preco, id_produtora], function (err) {
    if (err) {
            res.status(500).json({ erro: err.message});
        } else {
            res.status(201).json({ id: this.lastID, titulo, preco, id_produtora});
        }
    });
});

app.get('/jogos', (req, res) => {
    db.all('SELECT * FROM jogos', [], (err, rows) => {
        if (err) {
            res.status(500).json({ erro: err.message });
        } else {
            res.status(200).json(rows);
        }
    });
});

app.get('/jogos/:preco', (req, res) => {
    const preco = req.params.preco;
    
    db.get('SELECT * FROM jogos WHERE preco = ?', [preco], (err, rows) => {

        if (err) {
            res.status(500).json({ erro: err.message });
        } else if (!row) {
            res.status(404).json({ erro: "Produto não encontrado" });
        } else {
            res.status(200).json(rows);
        }
    });
});

app.listen(3000, () => {
    console.log("Servidor rodando na porta 3000")
});