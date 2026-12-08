// Troque pelo IP local da sua máquina (ex: http://192.168.0.10:3000) ao testar no Expo Go
export const API_BASE_URL = 'http://10.0.2.2:3000';

export async function apiRequest(endpoint, { method = 'GET', body, query } = {}) {
  let url = `${API_BASE_URL}${endpoint}`;

  if (query && typeof query === 'object') {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([chave, valor]) => {
      if (valor !== undefined && valor !== null && valor !== '') {
        params.append(chave, String(valor));
      }
    });
    const queryString = params.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  const config = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  if (body !== undefined && method !== 'GET') {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(url, config);
  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const mensagemErro =
      (data && (data.erro || data.mensagem)) ||
      `Erro na requisição (${response.status})`;
    throw new Error(mensagemErro);
  }

  return data;
}