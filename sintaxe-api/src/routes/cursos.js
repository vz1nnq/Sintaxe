import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// GET /cursos -> Lista todos os cursos disponíveis
router.get('/cursos', async (req, res) => {
  try {
    const resultado = await pool.query(
      'SELECT id, titulo, descricao, criado_em FROM cursos ORDER BY id ASC'
    );

    return res.json({
      cursos: resultado.rows,
    });
  } catch (err) {
    console.error('Erro ao buscar cursos (GET /cursos):', err);
    return res.status(500).json({
      erro: 'Erro interno ao buscar cursos.',
    });
  }
});

// GET /cursos/:id/aulas?usuarioId=... -> Lista aulas ordenadas com status de conclusão e bloqueio
router.get('/cursos/:id/aulas', async (req, res) => {
  console.log('[ROTA AULAS] params:', req.params, 'query:', req.query);

  try {
    const cursoId = Number(req.params.id);
    const usuarioId = req.query.usuarioId ? Number(req.query.usuarioId) : null;

    if (!Number.isInteger(cursoId) || cursoId <= 0) {
      return res.status(400).json({
        erro: 'ID do curso inválido.',
      });
    }

    const cursoResult = await pool.query(
      'SELECT id, titulo, descricao FROM cursos WHERE id = $1',
      [cursoId]
    );

    if (cursoResult.rows.length === 0) {
      return res.status(404).json({
        erro: 'Curso não encontrado.',
      });
    }

    const aulasResult = await pool.query(
      `SELECT id, curso_id, ordem, titulo, youtube_video_id, resumo_tema
       FROM aulas
       WHERE curso_id = $1
       ORDER BY ordem ASC`,
      [cursoId]
    );

    const concluidasSet = new Set();

    if (usuarioId && Number.isInteger(usuarioId) && usuarioId > 0) {
      const progressoResult = await pool.query(
        `SELECT aula_id
         FROM progresso_aulas
         WHERE usuario_id = $1 AND concluida_em IS NOT NULL`,
        [usuarioId]
      );

      for (const row of progressoResult.rows) {
        concluidasSet.add(Number(row.aula_id));
      }
    }

    const aulasFormatadas = aulasResult.rows.map((aula, index) => {
      const concluida = concluidasSet.has(Number(aula.id));
      const aulaAnteriorConcluida =
        index === 0 ? true : concluidasSet.has(Number(aulasResult.rows[index - 1].id));

      return {
        ...aula,
        concluida,
        bloqueada: !aulaAnteriorConcluida,
      };
    });

    return res.json({
      curso: cursoResult.rows[0],
      aulas: aulasFormatadas,
    });
  } catch (err) {
    console.error('Erro ao buscar aulas do curso:', err);
    return res.status(500).json({
      erro: 'Erro interno ao buscar aulas do curso.',
    });
  }
});

// POST /aulas/:id/concluir -> Marca aula como concluída respeitando a sequência
router.post('/aulas/:id/concluir', async (req, res) => {
  try {
    const aulaId = Number(req.params.id);
    const usuarioId = Number(req.body.usuarioId);

    if (!Number.isInteger(aulaId) || aulaId <= 0 || !Number.isInteger(usuarioId) || usuarioId <= 0) {
      return res.status(400).json({
        erro: 'Informe um usuarioId e um id de aula válidos.',
      });
    }

    const aulaResult = await pool.query(
      'SELECT id, curso_id, ordem, titulo FROM aulas WHERE id = $1',
      [aulaId]
    );

    if (aulaResult.rows.length === 0) {
      return res.status(404).json({
        erro: 'Aula não encontrada.',
      });
    }

    const aulaAtual = aulaResult.rows[0];

    // Se não for a primeira aula (ordem > 1), confere se a aula anterior está concluída
    if (Number(aulaAtual.ordem) > 1) {
      const aulaAnteriorResult = await pool.query(
        `SELECT id
         FROM aulas
         WHERE curso_id = $1 AND ordem < $2
         ORDER BY ordem DESC
         LIMIT 1`,
        [aulaAtual.curso_id, Number(aulaAtual.ordem)]
      );

      if (aulaAnteriorResult.rows.length > 0) {
        const anteriorId = aulaAnteriorResult.rows[0].id;
        const progressoAnterior = await pool.query(
          `SELECT concluida_em
           FROM progresso_aulas
           WHERE usuario_id = $1 AND aula_id = $2 AND concluida_em IS NOT NULL`,
          [usuarioId, anteriorId]
        );

        if (progressoAnterior.rows.length === 0) {
          return res.status(403).json({
            erro: 'Conclua a aula anterior antes de finalizar esta aula.',
          });
        }
      }
    }

    await pool.query(
      `INSERT INTO progresso_aulas (usuario_id, aula_id, concluida_em)
       VALUES ($1, $2, NOW())
       ON CONFLICT (usuario_id, aula_id)
       DO UPDATE SET concluida_em = COALESCE(progresso_aulas.concluida_em, NOW())`,
      [usuarioId, aulaId]
    );

    return res.json({
      mensagem: 'Aula marcada como concluída!',
      aulaId,
      usuarioId,
      concluida: true,
    });
  } catch (err) {
    console.error('Erro ao concluir aula:', err);
    return res.status(500).json({
      erro: 'Erro interno ao registrar conclusão da aula.',
    });
  }
});

export default router;