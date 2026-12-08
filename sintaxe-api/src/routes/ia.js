import { Router } from 'express';
import { responderDuvidaAula, gerarAtividadeAula } from '../services/gemini.js';

const router = Router();

// POST /ia/duvida -> Responde dúvida restrita à aula atual
router.post('/duvida', async (req, res) => {
  try {
    const { cursoTitulo, aulaTitulo, resumoTema, pergunta } = req.body;

    if (!pergunta || !String(pergunta).trim()) {
      return res.status(400).json({
        erro: 'Envie uma pergunta para o assistente.',
      });
    }

    if (!aulaTitulo && !resumoTema) {
      return res.status(400).json({
        erro: 'Informe o contexto da aula (aulaTitulo ou resumoTema).',
      });
    }

    const resposta = await responderDuvidaAula({
      cursoTitulo,
      aulaTitulo,
      resumoTema,
      pergunta: String(pergunta).trim(),
    });

    return res.json({
      resposta,
    });
  } catch (err) {
    console.error('Erro em POST /ia/duvida:', err);
    return res.status(500).json({
      erro: 'Não foi possível consultar o assistente de IA no momento.',
    });
  }
});

// POST /ia/atividade -> Gera questões baseadas no tema da aula
router.post('/atividade', async (req, res) => {
  try {
    const { cursoTitulo, aulaTitulo, resumoTema, nivel, quantidade } = req.body;

    if (!aulaTitulo && !resumoTema) {
      return res.status(400).json({
        erro: 'Informe o contexto da aula (aulaTitulo ou resumoTema) para gerar a atividade.',
      });
    }

    const questoes = await gerarAtividadeAula({
      cursoTitulo,
      aulaTitulo,
      resumoTema,
      nivel,
      quantidade,
    });

    return res.json({
      questoes,
    });
  } catch (err) {
    console.error('Erro em POST /ia/atividade:', err);
    return res.status(500).json({
      erro: 'Não foi possível gerar a atividade no momento.',
    });
  }
});

export default router;