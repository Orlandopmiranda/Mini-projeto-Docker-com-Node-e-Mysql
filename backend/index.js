const express = require("express");
const mysql = require("mysql2");

const app = express();
const port = 3000;

app.use(express.json()); // para ler JSON no body

// Conexão com retry
let db;
function connectWithRetry() {
  db = mysql.createPool({
    host: "db",
    user: "root",
    password: "123",
    database: "testdb",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });

  db.getConnection((err, connection) => {
    if (err) {
      console.error("MySQL ainda não pronto. Tentando de novo em 5s...");
      setTimeout(connectWithRetry, 5000);
    } else {
      console.log("Conectado ao MySQL!");
      connection.release();
    }
  });
}
connectWithRetry();

// Listar todos usuários
app.get("/usuarios", (req, res) => {
  db.query("SELECT * FROM usuarios", (err, results) => {
    if (err) return res.status(500).json({ erro: err });
    res.json(results);
  });
});

// Criar usuário
app.post("/usuarios", (req, res) => {
  const { nome, email } = req.body;
  db.query(
    "INSERT INTO usuarios (nome, email) VALUES (?, ?)",
    [nome, email],
    (err, result) => {
      if (err) return res.status(500).json({ erro: err });
      res.json({ id: result.insertId, nome, email });
    }
  );
});

app.get("/", (req, res) => {
  res.send("API rodando!");
});

// Atualizar usuário
app.put("/usuarios/:id", (req, res) => {
  const { id } = req.params;
  const { nome, email } = req.body;
  db.query(
    "UPDATE usuarios SET nome = ?, email = ? WHERE id = ?",
    [nome, email, id],
    (err) => {
      if (err) return res.status(500).json({ erro: err });
      res.json({ id, nome, email });
    }
  );
});

// Deletar usuário
app.delete("/usuarios/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM usuarios WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ erro: err });
    res.json({ message: "Usuário deletado", id });
  });
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});


