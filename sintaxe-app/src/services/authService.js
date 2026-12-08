import { apiRequest } from './api';

export function cadastrarUsuario({ nome, email, senha }) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: { nome, email, senha },
  });
}

export function loginUsuario({ email, senha }) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: { email, senha },
  });
}