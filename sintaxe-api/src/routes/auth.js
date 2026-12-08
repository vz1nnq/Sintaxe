import { Router } from 'express';
import bcrypt from 'bcryptjs';
import pool from '../db.js';

const router = Router();

// POST /auth/register -> Cadastra novo aluno
router.post('/register', async (req, res) => {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({
        erro: 'Preencha nome, e-mail e senha.',
      });
    }

    if (senha.length < 6) {
      return res.status(400).json({
        erro: 'A senha deve ter pelo menos 6 caracteres.',
      });
    }

    const emailLimpo = email.trim().toLowerCase();
    const nomeLimpo = nome.trim();

    // Verifica se já existe usuário com esse e-mail
    const existente = await pool.query(
      'SELECT id FROM usuarios WHERE email = $1',
      [emailLimpo]
    );

    if (existente.rows.length > 0) {
      return res.status(409).json({
        erro: 'Este e-mail já está cadastrado.',
      });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const resultado = await pool.query(
      `INSERT INTO usuarios (nome, email, senha_hash)
       VALUES ($1, $2, $3)
       RETURNING id, nome, email, criado_em`,
      [nomeLimpo, emailLimpo, senhaHash]
    );

    return res.status(201).json({
      mensagem: 'Cadastro realizado com sucesso.',
      usuario: resultado.rows[0],
    });
  } catch (err) {
    console.error('Erro no cadastro (/auth/register):', err);
    return res.status(500).json({
      erro: 'Erro interno ao cadastrar usuário.',
    });
  }
});

// POST /auth/login -> Autentica aluno por e-mail e senha
router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        erro: 'Informe e-mail e senha.',
      });
    }

    const emailLimpo = email.trim().toLowerCase();

    const resultado = await pool.query(
      'SELECT id, nome, email, senha_hash, criado_em FROM usuarios WHERE email = $1',
      [emailLimpo]
    );

    if (resultado.rows.length === 0) {
      return res.status(401).json({
        erro: 'E-mail ou senha inválidos.',
      });
    }

    const usuario = resultado.rows[0];
    const senhaValida = await bcrypt.compare(senha, usuario.senha_hash);

    if (!senhaValida) {
      return res.status(401).json({
        erro: 'E-mail ou senha inválidos.',
      });
    }

    return res.json({
      mensagem: 'Login realizado com sucesso.',
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        criado_em: usuario.criado_em,
      },
    });
  } catch (err) {
    console.error('Erro no login (/auth/login):', err);
    return res.status(500).json({
      erro: 'Erro interno ao realizar login.',
    });
  }
});

export default router;