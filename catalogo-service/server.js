const express = require('express');
const app = express();
const PORT = 3001;

// Middleware to parse JSON bodies
app.use(express.json());

// In-memory games database
let jogos = [
  { id: 1, titulo: "Hollow Knight", plataforma: "PC", genero: "Metroidvania" },
  { id: 2, titulo: "Hades", plataforma: "Switch", genero: "Roguelike" },
  { id: 3, titulo: "The Witcher 3", plataforma: "PC", genero: "RPG" },
  { id: 4, titulo: "Stardew Valley", plataforma: "PC", genero: "Simulação" }
];

// Helper to find next ID
const getNextId = () => {
  if (jogos.length === 0) return 1;
  return Math.max(...jogos.map(j => j.id)) + 1;
};

// GET /jogos - List all games
app.get('/jogos', (req, res) => {
  res.json(jogos);
});

// GET /jogos/:id - Get a specific game
app.get('/jogos/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const jogo = jogos.find(j => j.id === id);
  if (!jogo) {
    return res.status(404).json({ error: "Jogo não encontrado" });
  }
  res.json(jogo);
});

// POST /jogos - Create a new game
app.post('/jogos', (req, res) => {
  const { titulo, plataforma, genero } = req.body;

  // Validation
  if (!titulo || !plataforma || !genero) {
    return res.status(400).json({ error: "Título, plataforma e gênero são campos obrigatórios." });
  }

  const novoJogo = {
    id: getNextId(),
    titulo,
    plataforma,
    genero
  };

  jogos.push(novoJogo);
  res.status(201).json(novoJogo);
});

// DELETE /jogos/:id - Remove a game
app.delete('/jogos/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = jogos.findIndex(j => j.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Jogo não encontrado" });
  }

  const jogoRemovido = jogos.splice(index, 1)[0];
  res.json({ message: "Jogo removido com sucesso", jogo: jogoRemovido });
});

// Start the server
app.listen(PORT, () => {
  console.log(`[catalogo-service] rodando na porta ${PORT}`);
});
