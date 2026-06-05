import axios from 'axios';
import { API_BASE_URL } from '../constants/config';
import { PontoColeta, TipoEletronico, LoginResponse } from '../types';
import { getSecure } from '../utils/storage';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
  transformRequest: [
    (data: unknown) => {
      if (data && typeof data === 'object' && !(data instanceof FormData)) {
        return JSON.stringify(data);
      }
      return data;
    },
  ],
});

api.interceptors.request.use(async (config) => {
  const url = config?.url ?? '';
  if (url.includes('/api/admin')) {
    try {
      const token = await getSecure('admin_token');
      if (token) {
        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {}
  }
  return config;
});

// --- Public endpoints ---

export async function fetchPontos(): Promise<PontoColeta[]> {
  const response = await api.get<PontoColeta[]>('/api/public/pontos');
  return response?.data ?? [];
}

export async function fetchPontoById(id: string): Promise<PontoColeta> {
  const response = await api.get<PontoColeta>(`/api/public/pontos/${id}`);
  return response?.data;
}

export async function fetchPontosProximos(
  lat: number,
  lng: number,
  raio: number,
): Promise<PontoColeta[]> {
  const response = await api.get<PontoColeta[]>('/api/public/pontos/proximos', {
    params: { lat, lng, raio },
  });
  return response?.data ?? [];
}

export async function fetchTiposEletronicos(): Promise<TipoEletronico[]> {
  const response = await api.get<TipoEletronico[]>('/api/public/tipos-eletronicos');
  return response?.data ?? [];
}

// --- Auth ---

export async function loginAdmin(
  username: string,
  password: string,
): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>('/api/auth/login', {
    username,
    password,
  });
  return response?.data;
}

// --- Admin endpoints ---

export async function createPonto(
  data: Omit<PontoColeta, 'id' | 'ativo'>,
): Promise<PontoColeta> {
  const response = await api.post<PontoColeta>('/api/admin/pontos', data);
  return response?.data;
}

export async function updatePonto(
  id: string,
  data: Omit<PontoColeta, 'id' | 'ativo'>,
): Promise<PontoColeta> {
  const response = await api.put<PontoColeta>(`/api/admin/pontos/${id}`, data);
  return response?.data;
}

export async function deletePonto(
  id: string,
): Promise<{ mensagem: string }> {
  const response = await api.delete<{ mensagem: string }>(
    `/api/admin/pontos/${id}`,
  );
  return response?.data;
}

export async function createTipoEletronico(
  data: Omit<TipoEletronico, 'id'>,
): Promise<TipoEletronico> {
  const response = await api.post<TipoEletronico>(
    '/api/admin/tipos-eletronicos',
    data,
  );
  return response?.data;
}

export async function deleteTipoEletronico(
  id: string,
): Promise<{ mensagem: string }> {
  const response = await api.delete<{ mensagem: string }>(
    `/api/admin/tipos-eletronicos/${id}`,
  );
  return response?.data;
}

export default api;
