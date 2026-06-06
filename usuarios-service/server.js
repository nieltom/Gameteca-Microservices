const express = require('express');
const app = express();
const PORT = 3002;

// Middleware to parse JSON bodies
app.use(express.json());

// In-memory users database
let usuarios = [
  { id: 1, nome: "Ana", email: "ana@email.com" },
  { id: 2, nome: "Bruno", email: "bruno@email.com" },
  { id: 3, nome: "Carlos", email: "carlos@email.com" }
];

// Helper to find next ID
const getNextId = () => {
  if (usuarios.length === 0) return 1;
  return Math.max(...usuarios.map(u => u.id)) + 1;
};

// GET /usuarios - List all users
app.get('/usuarios', (req, res) => {
  res.json(usuarios);
});

// GET /usuarios/:id - Get a specific user
app.get('/usuarios/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const usuario = usuarios.find(u => u.id === id);
  if (!usuario) {
    return res.status(404).json({ error: "Usuário não encontrado" });
  }
  res.json(usuario);
});

// POST /usuarios - Create a new user
app.post('/usuarios', (req, res) => {
  const { nome, email } = req.body;

  // Validation
  if (!nome || !email) {
    return res.status(400).json({ error: "Nome e email são campos obrigatórios." });
  }

  const novoUsuario = {
    id: getNextId(),
    nome,
    email
  };

  usuarios.push(novoUsuario);
  res.status(201).json(novoUsuario);
});

// Start the server
app.listen(PORT, () => {
  console.log(`[usuarios-service] rodando na porta ${PORT}`);
});
