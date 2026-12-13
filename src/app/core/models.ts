/** Modelos de domínio do LUI — contrato entre o app e a API. */

// ─── Sessão / usuário ──────────────────────────────────────────────────
/** Perfil de acesso: define o layout e as rotas que o usuário enxerga. */
export type PerfilUsuario = 'agente-trafego' | 'motorista' | 'administrador';

export interface Usuario {
  id: string;
  nome: string;
  matricula: string;
  perfil: PerfilUsuario;
  cargo: string;
  foto: string | null;
  nivel: number;
  xp: number;
  xpProximoNivel: number;
}

export interface Sessao {
  token: string;
  /** ISO 8601 */
  expiraEm: string;
  usuario: Usuario;
}

export interface CredenciaisLogin {
  matricula: string;
  senha: string;
  /**
   * Só a API local usa: define o perfil de uma matrícula nova.
   * No back-end real o perfil vem do cadastro do usuário.
   */
  perfil?: PerfilUsuario;
}

export interface Conquista {
  id: string;
  titulo: string;
  descricao: string;
  icone: string;
  cor: string;
}

export interface EstatisticasUsuario {
  tarefasSemanais: number;
  pontuacao: number;
  conquistas: Conquista[];
}

// ─── Tarefas (Demanda do dia) ──────────────────────────────────────────
export type StatusTarefa = 'pendente' | 'progresso' | 'concluido';

export interface Tarefa {
  id: string;
  titulo: string;
  responsavel: string;
  /** yyyy-mm-dd */
  prazo: string;
  status: StatusTarefa;
  criadaEm: string;
}

export type NovaTarefa = Pick<Tarefa, 'titulo' | 'responsavel' | 'prazo'>;

export type NivelPrioridade = 'imediato' | 'urgente' | 'pouco-urgente';

export interface Prioridade {
  id: string;
  titulo: string;
  responsavel: string;
  prazo: string;
  nivel: NivelPrioridade;
}

// ─── Frota / manutenção ────────────────────────────────────────────────
export type TipoVeiculo = 'Truck' | 'Toco' | 'Agilix';
export type GravidadeDefeito = 'grave' | 'medio' | 'simples';
export type StatusManutencao = 'pendente' | 'analise' | 'resolvido';

export interface VeiculoManutencao {
  id: string;
  placa: string;
  equipamento: string;
  defeito: string;
  gravidade: GravidadeDefeito;
  status: StatusManutencao;
  /** yyyy-mm-dd */
  registradoEm: string;
}

export type NovoVeiculoManutencao = Omit<VeiculoManutencao, 'id' | 'status'>;

// ─── Viagens ───────────────────────────────────────────────────────────
export type RespostaChecklist = 'conforme' | 'nao-conforme' | 'nao-se-aplica';

export interface ItemChecklist {
  pergunta: string;
  resposta: RespostaChecklist;
  /** Observação escrita pelo motorista (vazia quando não houver). */
  observacao: string;
}

export interface SecaoChecklist {
  titulo: string;
  itens: ItemChecklist[];
}

export interface FotoViagem {
  id: string;
  /** URL da imagem enviada pelo motorista. */
  url: string;
  legenda: string;
  /** ISO 8601 */
  enviadaEm: string;
}

export interface Viagem {
  id: string;
  motorista: string;
  placa: string;
  tipoVeiculo: TipoVeiculo;
  local: string;
  rota: string;
  /** ISO 8601 */
  inicio: string;
  /** ISO 8601 */
  fim: string;
  distanciaKm: number;
  pesoColetadoKg: number;
  observacoes: string;
  /** Respostas do checklist preenchido pelo motorista no app. */
  checklist: SecaoChecklist[];
  /** ISO 8601 — envio do checklist. */
  checklistEnviadoEm: string;
  fotos: FotoViagem[];
}

// ─── Escalas ───────────────────────────────────────────────────────────
export type StatusEscala = 'rascunho' | 'publicada';
export type TurnoEscala = 'Diurno' | 'Vespertino' | 'Noturno';

export interface LinhaEscala {
  fiscal: string;
  condutor: string;
  placa: string;
  tipoVeiculo: string;
  setor: string;
  destinacao: string;
  /** HH:mm */
  saida: string;
  /** HH:mm */
  chegada: string;
  peso1: number | null;
  peso2: number | null;
}

export interface Escala {
  id: string;
  /** yyyy-mm-dd */
  data: string;
  turno: TurnoEscala;
  status: StatusEscala;
  linhas: LinhaEscala[];
  criadaEm: string;
  publicadaEm: string | null;
}

export type DadosEscala = Pick<Escala, 'data' | 'turno' | 'status' | 'linhas'>;

// ─── Chat ──────────────────────────────────────────────────────────────
export type AutorMensagem = 'eu' | 'motorista' | 'sistema';

export interface Conversa {
  id: string;
  motorista: string;
  matricula: string;
  online: boolean;
  alerta: boolean;
  naoLidas: number;
  ultimaMensagem: string;
  atualizadaEm: string;
}

export interface Mensagem {
  id: string;
  conversaId: string;
  autor: AutorMensagem;
  texto: string;
  enviadaEm: string;
}

// ─── Operações ─────────────────────────────────────────────────────────
export type StatusOperacao = 'checkin' | 'emrota' | 'concluido';
export type AlertaOperacao = 'atraso' | 'acidente';

export interface Operacao {
  id: string;
  placa: string;
  tipoVeiculo: TipoVeiculo;
  motorista: string;
  rota: string;
  /** HH:mm previsto de saída */
  horario: string;
  status: StatusOperacao;
  alerta: AlertaOperacao | null;
  /** 0–100 */
  progresso: number;
  /** Matrícula do motorista quando a operação foi aberta pelo app do motorista. */
  matriculaMotorista?: string;
  /** ISO 8601 — momento do check-in feito pelo motorista. */
  iniciadaEm?: string;
}

/** Tipo de alerta que o motorista envia ao tráfego. */
export type TipoAlerta = AlertaOperacao;

// ─── Jornada do motorista ──────────────────────────────────────────────
export type StatusChecklistItem = 'ok' | 'defeito';
export type TipoDefeito = 'mecanica' | 'eletrica' | 'hidraulico' | 'lataria' | 'outro';

/** Dados enviados quando o motorista inicia a jornada (check-in). */
export interface NovaJornada {
  placa: string;
  tipoVeiculo: TipoVeiculo;
  rota: string;
  /** HH:mm */
  horario: string;
}

/** Dados enviados quando o motorista finaliza a jornada. */
export interface FimJornada {
  checklistEntrada: Record<string, StatusChecklistItem>;
  checklistRetorno: Record<string, StatusChecklistItem>;
  pontos: { nome: string; rua: string; observacao: string; /** data URL reduzida */ foto: string }[];
  tipoDefeito: TipoDefeito | null;
  descricaoDefeito: string;
  comprovanteBafometro: string;
}

// ─── Notificações ──────────────────────────────────────────────────────
export type TipoNotificacao = 'alerta' | 'info' | 'sucesso';

export interface Notificacao {
  id: string;
  titulo: string;
  descricao: string;
  tipo: TipoNotificacao;
  lida: boolean;
  criadaEm: string;
  /** Rota interna relacionada, ex.: "/chat/c-kelvin" */
  link: string | null;
}
