import { apiRequest } from './api';

export function tirarDuvidaAula({ cursoTitulo, aulaTitulo, resumoTema, pergunta }) {
  return apiRequest('/ia/duvida', {
    method: 'POST',
    body: { cursoTitulo, aulaTitulo, resumoTema, pergunta },
  });
}

export function gerarAtividadeAula({ cursoTitulo, aulaTitulo, resumoTema, nivel = 'iniciante', quantidade = 3 }) {
  return apiRequest('/ia/atividade', {
    method: 'POST',
    body: { cursoTitulo, aulaTitulo, resumoTema, nivel, quantidade },
  });
}