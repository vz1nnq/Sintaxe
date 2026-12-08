import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MODELO_PADRAO = 'gemini-3.5-flash-lite';

function montarContextoAula({ cursoTitulo, aulaTitulo, resumoTema }) {
  return [
    `Curso: ${cursoTitulo || 'Programação'}`,
    `Aula atual: ${aulaTitulo || 'Aula'}`,
    resumoTema ? `Resumo do tema da aula: ${resumoTema}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export async function responderDuvidaAula({ cursoTitulo, aulaTitulo, resumoTema, pergunta }) {
  const contexto = montarContextoAula({ cursoTitulo, aulaTitulo, resumoTema });

  const systemInstruction = `
Você é o tutor de estudos do aplicativo Sintaxe.
Seu papel é ajudar o aluno a entender o conteúdo da aula atual de forma clara, paciente e didática, em português.

Regras obrigatórias:
1. Mantenha o foco estritamente no tema da aula atual e nos conceitos diretamente relacionados a ela.
2. Se o aluno perguntar algo fora do assunto da aula ou muito avançado para o momento, explique com educação que aquele tópico foge do escopo atual e redirecione para o tema da aula.
3. Use explicações curtas e exemplos práticos simples quando ajudar.
4. Não entregue respostas prontas de provas/exercícios inteiros sem explicar o raciocínio por trás.

Contexto da aula:
${contexto}
`.trim();

  const resposta = await ai.models.generateContent({
    model: MODELO_PADRAO,
    contents: pergunta,
    config: {
      systemInstruction,
      temperature: 0.4,
    },
  });

  return resposta.text;
}

export async function gerarAtividadeAula({
  cursoTitulo,
  aulaTitulo,
  resumoTema,
  nivel = 'iniciante',
  quantidade = 3,
}) {
  const contexto = montarContextoAula({ cursoTitulo, aulaTitulo, resumoTema });
  const qtdSegura = Math.min(Math.max(Number(quantidade) || 3, 1), 5);

  const systemInstruction = `
Você é o gerador de atividades práticas do aplicativo Sintaxe.
Crie ${qtdSegura} questões de múltipla escolha (nível: ${nivel}) baseadas EXCLUSIVAMENTE no tema da aula atual.
Escreva tudo em português claro e objetivo.
`.trim();

  const prompt = `
Com base no contexto abaixo, gere ${qtdSegura} questões de múltipla escolha sobre o conteúdo da aula:

${contexto}
`.trim();

  const resposta = await ai.models.generateContent({
    model: MODELO_PADRAO,
    contents: prompt,
    config: {
      systemInstruction,
      temperature: 0.5,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        description: 'Lista de questões de múltipla escolha sobre o tema da aula.',
        items: {
          type: Type.OBJECT,
          properties: {
            enunciado: { type: Type.STRING },
            alternativas: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            indiceCorreto: {
              type: Type.INTEGER,
              description: 'Índice (0 a 3) da alternativa correta.',
            },
            explicacao: { type: Type.STRING },
          },
          required: ['enunciado', 'alternativas', 'indiceCorreto', 'explicacao'],
        },
      },
    },
  });

  return JSON.parse(resposta.text);
}