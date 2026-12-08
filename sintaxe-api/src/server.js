import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './db.js';
import authRoutes from './routes/auth.js';
import cursosRoutes from './routes/cursos.js';
import iaRoutes from './routes/ia.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`[REQ] ${req.method} ${req.originalUrl}`);
  next();
});

// Rota para verificar se o servidor e a conexão com o PostgreSQL estão saudáveis
app.get('/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW() AS agora');
    res.json({
      status: 'ok',
      projeto: 'Sintaxe API',
      banco: 'conectado',
      horario_banco: result.rows[0].agora,
    });
  } catch (err) {
    console.error('Erro ao conectar no banco:', err);
    res.status(500).json({
      status: 'erro',
      mensagem: 'Falha na conexão com o banco',
    });
  }
});

// Rotas da aplicação
app.use('/auth', authRoutes);
app.use('/', cursosRoutes);
app.use('/ia', iaRoutes);

// Tratamento básico para rotas não encontradas (404)
app.use((req, res) => {
  res.status(404).json({
    erro: 'Rota não encontrada na Sintaxe API.',
  });
});

app.listen(PORT, () => {
  console.log(`Servidor Sintaxe rodando em http://localhost:${PORT}`);
});