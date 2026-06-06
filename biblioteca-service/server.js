const express = require('express');
const axios = require('axios');
const app = express();
const PORT = 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Service URLs
const USUARIOS_SERVICE_URL = 'http://localhost:3002';
const CATALOGO_SERVICE_URL = 'http://localhost:3001';

// In-memory library database (usuarioId -> list of jogoId)
let biblioteca = [
  { usuarioId: 1, jogoId: 1 },
  { usuarioId: 1, jogoId: 2 }
];

// Helper to fetch user details
async function fetchUsuario(usuarioId) {
  try {
    const response = await axios.get(`${USUARIOS_SERVICE_URL}/usuarios/${usuarioId}`);
    return response.data;
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return null;
    }
    // If the error code indicates connection refusal, throw a specific error
    if (error.code === 'ECONNREFUSED') {
      const err = new Error("Serviço de Usuários indisponível");
      err.status = 503;
      throw err;
    }
    throw error;
  }
}

// Helper to fetch game details
async function fetchJogo(jogoId) {
  try {
    const response = await axios.get(`${CATALOGO_SERVICE_URL}/jogos/${jogoId}`);
    return response.data;
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return null; // Return null if the game is registered in the library but doesn't exist in catalog
    }
    if (error.code === 'ECONNREFUSED') {
      const err = new Error("Serviço de Catálogo de Jogos indisponível");
      err.status = 503;
      throw err;
    }
    throw error;
  }
}

// POST /biblioteca - Add a game to a user's library
app.post('/biblioteca', async (req, res) => {
  const usuarioId = parseInt(req.body.usuarioId, 10);
  const jogoId = parseInt(req.body.jogoId, 10);

  if (isNaN(usuarioId) || isNaN(jogoId)) {
    return res.status(400).json({ error: "usuarioId e jogoId devem ser números válidos." });
  }

  try {
    // 1. Verify if user exists
    const usuario = await fetchUsuario(usuarioId);
    if (!usuario) {
      return res.status(404).json({ error: `Usuário com ID ${usuarioId} não existe.` });
    }

    // 2. Verify if game exists
    const jogo = await fetchJogo(jogoId);
    if (!jogo) {
      return res.status(404).json({ error: `Jogo com ID ${jogoId} não existe.` });
    }

    // 3. Verify if relationship already exists to prevent duplicates
    const existe = biblioteca.some(rel => rel.usuarioId === usuarioId && rel.jogoId === jogoId);
    if (existe) {
      return res.status(409).json({ error: "Este jogo já está na biblioteca deste usuário." });
    }

    // 4. Add association
    biblioteca.push({ usuarioId, jogoId });
    res.status(201).json({
      message: "Jogo adicionado à biblioteca com sucesso.",
      relacao: { usuarioId, jogoId }
    });

  } catch (error) {
    if (error.status === 503) {
      return res.status(503).json({ error: error.message });
    }
    console.error("Erro ao adicionar à biblioteca:", error.message);
    res.status(500).json({ error: "Erro interno do servidor ao processar requisição." });
  }
});

// GET /biblioteca/:usuarioId - Get user library with full details of games
app.get('/biblioteca/:usuarioId', async (req, res) => {
  const usuarioId = parseInt(req.params.usuarioId, 10);

  if (isNaN(usuarioId)) {
    return res.status(400).json({ error: "usuarioId inválido." });
  }

  try {
    // 1. Fetch user info
    const usuario = await fetchUsuario(usuarioId);
    if (!usuario) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    // 2. Filter games for this user
    const usuarioRelacoes = biblioteca.filter(rel => rel.usuarioId === usuarioId);
    
    // 3. Fetch details for each game in parallel
    const jogosPromises = usuarioRelacoes.map(rel => fetchJogo(rel.jogoId));
    const jogosResultados = await Promise.all(jogosPromises);

    // Filter out nulls in case any game in the relation was deleted/not found in the catalog
    const jogosCompletos = jogosResultados.filter(jogo => jogo !== null);

    // 4. Build response
    res.json({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      jogos: jogosCompletos
    });

  } catch (error) {
    if (error.status === 503) {
      return res.status(503).json({ error: error.message });
    }
    console.error("Erro ao carregar biblioteca do usuário:", error.message);
    res.status(500).json({ error: "Erro interno do servidor ao processar requisição." });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`[biblioteca-service] rodando na porta ${PORT}`);
});
