export interface LoginCredentials {
  matricula: string;
  senha: string;
  lembrar: boolean;
}

export interface AuthenticatedUser {
  id: string;
  matricula: string;
  nome: string;
  cargo?: string;
}
