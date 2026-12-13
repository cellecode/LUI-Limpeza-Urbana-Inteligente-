export type PaginaAdmin = 'home' | 'users' | 'alerts' | 'maintenance' | 'overtime' | 'tasks';
export type Prioridade = 'Imediata' | 'Urgente' | 'Pouco urgente';
export type StatusTarefa = 'Solicitadas' | 'Em análise' | 'Programadas';
export type StatusTarefaRecebida = 'Solicitadas' | 'Em andamento' | 'Concluídas';

export interface ItemMenu {
  id: PaginaAdmin;
  rota: string;
  label: string;
  curto: string;
}

export const ITENS_MENU: ItemMenu[] = [
  { id: 'home', rota: '/administracao', label: 'Visão geral', curto: 'Início' },
  { id: 'users', rota: '/administracao/usuarios', label: 'Novo usuário', curto: 'Usuários' },
  { id: 'alerts', rota: '/administracao/alertas', label: 'Alertas de acidente', curto: 'Alertas' },
  { id: 'maintenance', rota: '/administracao/custos', label: 'Avarias e custos', curto: 'Custos' },
  { id: 'overtime', rota: '/administracao/horas-extras', label: 'Horas extras', curto: 'Horas' },
  { id: 'tasks', rota: '/administracao/tarefas', label: 'Tarefas para Tráfego', curto: 'Tarefas' },
];

export interface DadoMensal {
  month: string;
  full: string;
  tons: number;
  hours: number;
  breakdowns: number;
  cost: number;
  fleet: number;
}

export const DADOS_MENSAIS: DadoMensal[] = [
  { month: 'Abr', full: 'abril de 2025', tons: 1190, hours: 780, breakdowns: 2, cost: 7200, fleet: 9 },
  { month: 'Mai', full: 'maio de 2025', tons: 1650, hours: 940, breakdowns: 5, cost: 14500, fleet: 8 },
  { month: 'Jun', full: 'junho de 2025', tons: 1720, hours: 880, breakdowns: 3, cost: 9800, fleet: 8 },
  { month: 'Jul', full: 'julho de 2025', tons: 1580, hours: 845, breakdowns: 4, cost: 11200, fleet: 8 },
  { month: 'Ago', full: 'agosto de 2025', tons: 1810, hours: 915, breakdowns: 2, cost: 6400, fleet: 9 },
  { month: 'Set', full: 'setembro de 2025', tons: 1765, hours: 890, breakdowns: 3, cost: 8900, fleet: 9 },
  { month: 'Out', full: 'outubro de 2025', tons: 1880, hours: 928, breakdowns: 4, cost: 12600, fleet: 8 },
  { month: 'Nov', full: 'novembro de 2025', tons: 1940, hours: 950, breakdowns: 2, cost: 7100, fleet: 9 },
  { month: 'Dez', full: 'dezembro de 2025', tons: 1690, hours: 812, breakdowns: 3, cost: 9300, fleet: 8 },
  { month: 'Jan', full: 'janeiro de 2026', tons: 2010, hours: 972, breakdowns: 1, cost: 4800, fleet: 10 },
  { month: 'Fev', full: 'fevereiro de 2026', tons: 1975, hours: 944, breakdowns: 2, cost: 6800, fleet: 9 },
  { month: 'Mar', full: 'março de 2026', tons: 2140, hours: 988, breakdowns: 3, cost: 10400, fleet: 9 },
];

export const DADOS_MANUTENCAO = DADOS_MENSAIS.slice(-6).map((item) => ({
  mes: item.month,
  avarias: item.breakdowns,
  custo: item.cost,
}));

export const DADOS_HORAS_EXTRAS = [
  { setor: 'Centro', anterior: 39, atual: 48 },
  { setor: 'Suburbana', anterior: 31, atual: 27 },
  { setor: 'Boca do Rio', anterior: 44, atual: 62 },
  { setor: 'Itapuã', anterior: 21, atual: 18 },
  { setor: 'Orla', anterior: 28, atual: 35 },
];

export interface Acidente {
  id: number;
  vehicle: string;
  driver: string;
  place: string;
  time: string;
  severity: string;
  read: boolean;
}

export const ACIDENTES_INICIAIS: Acidente[] = [
  { id: 1, vehicle: 'JKL-3456', driver: 'Carlos Souza', place: 'Av. Paralela, km 12', time: 'Hoje, 08:42', severity: 'Alta', read: false },
  { id: 2, vehicle: 'ABC-0011', driver: 'Reinaldo Santos', place: 'Av. ACM, km 3', time: 'Hoje, 06:10', severity: 'Média', read: false },
  { id: 3, vehicle: 'MNO-9087', driver: 'Jorge Lima', place: 'R. Barros Reis', time: 'Ontem, 17:35', severity: 'Baixa', read: true },
];

export interface Funcionario {
  id: number;
  name: string;
  registration: string;
  cpf: string;
  sector: string;
  active: boolean;
}

export const SETORES = ['Agente de tráfego', 'Motorista de coleta'];

export const FUNCIONARIOS_INICIAIS: Funcionario[] = [
  { id: 1, name: 'Aline Oliveira', registration: '0012845', cpf: '453.***.***-22', sector: 'Agente de tráfego', active: true },
  { id: 2, name: 'Carlos Souza', registration: '0012912', cpf: '082.***.***-40', sector: 'Motorista de coleta', active: true },
  { id: 3, name: 'Bianca Santos', registration: '0013027', cpf: '614.***.***-08', sector: 'Agente de tráfego', active: true },
  { id: 4, name: 'Marcos Lima', registration: '0011784', cpf: '197.***.***-61', sector: 'Motorista de coleta', active: false },
  { id: 5, name: 'Helena Costa', registration: '0013108', cpf: '369.***.***-12', sector: 'Agente de tráfego', active: true },
];

export interface Tarefa {
  id: number;
  name: string;
  deadline: string;
  notes: string;
  priority: Prioridade;
  status: StatusTarefa;
}

export const TAREFAS_INICIAIS: Tarefa[] = [
  { id: 1, name: 'Revisar rota da Orla', deadline: '18/03/2026', notes: 'Priorizar pontos com maior acúmulo.', priority: 'Imediata', status: 'Solicitadas' },
  { id: 2, name: 'Planejar apoio no Centro', deadline: '20/03/2026', notes: 'Operação especial no fim de semana.', priority: 'Urgente', status: 'Em análise' },
  { id: 3, name: 'Atualizar rota Suburbana', deadline: '24/03/2026', notes: 'Considerar obras na via principal.', priority: 'Pouco urgente', status: 'Programadas' },
  { id: 4, name: 'Coleta extra na Boca do Rio', deadline: '19/03/2026', notes: 'Aumento de volume reportado.', priority: 'Urgente', status: 'Solicitadas' },
];

export interface TarefaRecebida {
  id: number;
  name: string;
  deadline: string;
  notes: string;
  priority: Prioridade;
  status: StatusTarefaRecebida;
  madeBy: string;
}

export const TAREFAS_RECEBIDAS_INICIAIS: TarefaRecebida[] = [
  { id: 101, name: 'Validar cobertura da rota 18', deadline: '19/03/2026', notes: 'Conferir indicadores de coleta antes da liberação.', priority: 'Imediata', status: 'Solicitadas', madeBy: 'Bianca Santos' },
  { id: 102, name: 'Revisar custo da operação especial', deadline: '21/03/2026', notes: 'Comparar o planejamento com o orçamento aprovado.', priority: 'Urgente', status: 'Em andamento', madeBy: 'João Almeida' },
  { id: 103, name: 'Aprovar reforço de frota', deadline: '22/03/2026', notes: 'Solicitação para o turno noturno da Orla.', priority: 'Urgente', status: 'Em andamento', madeBy: 'Kelvin Santos' },
  { id: 104, name: 'Atualizar meta do setor Centro', deadline: '17/03/2026', notes: 'Meta revisada após fechamento semanal.', priority: 'Pouco urgente', status: 'Concluídas', madeBy: 'Aline Oliveira' },
];

export const ORDEM_PRIORIDADE: Prioridade[] = ['Imediata', 'Urgente', 'Pouco urgente'];

export const COR_PRIORIDADE: Record<Prioridade, string> = {
  Imediata: '#ef4444',
  Urgente: '#f59e0b',
  'Pouco urgente': '#3b82f6',
};

export const COLUNAS_RECEBIDAS: StatusTarefaRecebida[] = ['Solicitadas', 'Em andamento', 'Concluídas'];

/** Formata números como no original (`toLocaleString("pt-BR")`). */
export function numeroBr(valor: number): string {
  return valor.toLocaleString('pt-BR');
}

/** `2026-03-18` (campo date) → `18/03/2026`. */
export function dataBr(iso: string): string {
  const [ano, mes, dia] = iso.split('-');
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : iso;
}
