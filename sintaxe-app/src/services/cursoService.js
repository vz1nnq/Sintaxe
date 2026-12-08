import { apiRequest } from './api';

export function listarCursos() {
  return apiRequest('/cursos');
}

export function listarAulasDoCurso(cursoId, usuarioId) {
  return apiRequest(`/cursos/${cursoId}/aulas`, {
    query: { usuarioId },
  });
}

export function concluirAula(aulaId, usuarioId) {
  return apiRequest(`/aulas/${aulaId}/concluir`, {
    method: 'POST',
    body: { usuarioId },
  });
}