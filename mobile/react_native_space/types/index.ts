export interface PontoColeta {
  id: string;
  nome: string;
  endereco: string;
  latitude: number;
  longitude: number;
  tiposAceitos: string[];
  horarioFuncionamento: string;
  telefone: string;
  ativo: boolean;
}

export interface TipoEletronico {
  id: string;
  nome: string;
  descricao: string;
  icone: string;
}

export interface LoginResponse {
  token: string;
  type: string;
  username: string;
  role: string;
}

export interface ApiErrorResponse {
  erro: string;
  campos?: Record<string, string>;
}
