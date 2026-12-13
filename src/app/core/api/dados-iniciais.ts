import {
  Conversa,
  Escala,
  LinhaEscala,
  Mensagem,
  Notificacao,
  Operacao,
  PerfilUsuario,
  Prioridade,
  Tarefa,
  TurnoEscala,
  Usuario,
  VeiculoManutencao,
  Viagem,
  EstatisticasUsuario,
  FotoViagem,
  RespostaChecklist,
  SecaoChecklist,
} from '../models';

/** Registro de usuário no banco local (inclui o hash da senha, nunca enviado ao app). */
export interface RegistroUsuario {
  usuario: Usuario;
  senhaHash: string;
  estatisticas: EstatisticasUsuario;
}

export interface RegistroSessao {
  token: string;
  usuarioId: string;
  expiraEm: string;
}

export interface BancoLocal {
  versao: number;
  usuarios: RegistroUsuario[];
  sessoes: RegistroSessao[];
  tarefas: Tarefa[];
  prioridades: Prioridade[];
  veiculos: VeiculoManutencao[];
  viagens: Viagem[];
  escalas: Escala[];
  conversas: Conversa[];
  mensagens: Mensagem[];
  operacoes: Operacao[];
  notificacoes: Notificacao[];
}

export const VERSAO_BANCO = 4;

/** Hash simples (FNV-1a) para não guardar a senha em texto puro no navegador. */
export function hashSenha(senha: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < senha.length; i++) {
    h ^= senha.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

const pad = (n: number) => String(n).padStart(2, '0');

/** yyyy-mm-dd de hoje + `dias`. */
function dia(dias = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** ISO de hoje + `dias`, no horário `hhmm`. */
function momento(dias: number, hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date();
  d.setDate(d.getDate() + dias);
  d.setHours(h ?? 0, m ?? 0, 0, 0);
  return d.toISOString();
}

const FISCAIS = ['Luciano', 'Roberto', 'Marcos'];
const CONDUTORES = [
  'Kelvin Santos',
  'Marcos Oliveira',
  'Pedro Alves',
  'Carlos Mendes',
  'José Ribeiro',
  'Francisco Lima',
  'Raimundo Costa',
  'Josenildo Souza',
  'Antônio Reis',
  'Paulo Nunes',
  'Edson Matos',
  'Ivan Rocha',
  'Gilberto Sá',
];
const PLACAS = [
  'ABC-1D23',
  'DEF-4E56',
  'GHI-7F89',
  'JKL-0G12',
  'MNO-3H45',
  'PQR-6I78',
  'STU-5J67',
  'VWX-9K01',
  'YZA-2L34',
  'BCD-5M67',
  'EFG-8N90',
  'HIJ-1O23',
  'KLM-4P56',
];
const TIPOS = ['Truck 12t', 'Toco 8t', 'Agilix 4t'];
const SETORES = ['Centro', 'Pituba', 'Cabula', 'Itapuã', 'Boca do Rio', 'Federação', 'Suburbana'];
const DESTINOS = [
  'Aterro Metropolitano Centro',
  'Transbordo Canabrava',
  'Cooperativa de Recicláveis',
];

function linhas(qtd: number, fiscal: string, turno: TurnoEscala, semente: number): LinhaEscala[] {
  const base = turno === 'Noturno' ? 19 : 6;
  return Array.from({ length: qtd }, (_, i) => {
    const k = (i + semente) % CONDUTORES.length;
    const saida = base + (i % 3);
    return {
      fiscal,
      condutor: CONDUTORES[k] ?? '',
      placa: PLACAS[k] ?? '',
      tipoVeiculo: TIPOS[k % TIPOS.length] ?? '',
      setor: SETORES[(i + semente) % SETORES.length] ?? '',
      destinacao: DESTINOS[i % DESTINOS.length] ?? '',
      saida: `${pad(saida % 24)}:00`,
      chegada: `${pad((saida + 6) % 24)}:30`,
      peso1: 7200 + ((i * 431 + semente * 97) % 3800),
      peso2: 6800 + ((i * 377 + semente * 53) % 3600),
    };
  });
}

function escala(
  id: string,
  dias: number,
  turno: TurnoEscala,
  fiscal: string,
  qtd: number,
  publicada: boolean,
): Escala {
  return {
    id,
    data: dia(dias),
    turno,
    status: publicada ? 'publicada' : 'rascunho',
    linhas: linhas(qtd, fiscal, turno, Math.abs(dias)),
    criadaEm: momento(dias - 1, '17:00'),
    publicadaEm: publicada ? momento(dias - 1, '18:30') : null,
  };
}

/**
 * Cadastro criado no primeiro acesso de uma matrícula à API local.
 * No back-end real, usuários e senhas vêm do cadastro da empresa.
 */
export function novoRegistroUsuario(
  matricula: string,
  senha: string,
  perfil: PerfilUsuario = 'agente-trafego',
): RegistroUsuario {
  const rotulos: Record<PerfilUsuario, { nome: string; cargo: string }> = {
    motorista: { nome: 'Motorista', cargo: 'Motorista Coletor' },
    'agente-trafego': { nome: 'Agente de Tráfego', cargo: 'Agente de Tráfego' },
    administrador: { nome: 'Administrador', cargo: 'Administrador' },
  };
  return {
    usuario: {
      id: `u-${matricula}`,
      // O nome real virá do cadastro no back-end; pode ser editado em "Meu perfil".
      nome: `${rotulos[perfil].nome} ${matricula}`,
      matricula,
      perfil,
      cargo: rotulos[perfil].cargo,
      foto: null,
      nivel: 1,
      xp: 0,
      xpProximoNivel: 500,
    },
    senhaHash: hashSenha(senha),
    estatisticas: {
      tarefasSemanais: 0,
      pontuacao: 0,
      conquistas: [],
    },
  };
}

// ─── Checklist de viagem (modelo de exemplo) ──────────────────────────
const PERGUNTAS: [string, string[]][] = [
  [
    'Documentação e segurança',
    [
      'CRLV do veículo a bordo',
      'Extintor de incêndio dentro da validade',
      'Triângulo de sinalização',
      'Cintos de segurança funcionando',
    ],
  ],
  [
    'Pneus e rodas',
    [
      'Calibragem dos pneus',
      'Estado da banda de rodagem',
      'Estepe em condições de uso',
      'Porcas e parafusos das rodas',
    ],
  ],
  [
    'Iluminação e sinalização',
    ['Faróis', 'Lanternas e luz de freio', 'Setas', 'Giroflex e alarme sonoro de ré'],
  ],
  [
    'Mecânica',
    ['Nível do óleo do motor', 'Nível da água do radiador', 'Freios', 'Vazamentos aparentes'],
  ],
  [
    'Equipamento de coleta',
    [
      'Compactador / caçamba operando',
      'Botões de parada de emergência',
      'Estribos e alças traseiras',
    ],
  ],
  ['Encerramento da viagem', ['Hodômetro de chegada registrado', 'Veículo entregue limpo']],
];

/**
 * Monta o checklist de uma viagem. `excecoes` marca respostas diferentes de "conforme",
 * no formato { 'Pergunta': ['nao-conforme', 'observação'] }.
 */
function checklist(excecoes: Record<string, [RespostaChecklist, string]> = {}): SecaoChecklist[] {
  return PERGUNTAS.map(([titulo, perguntas]) => ({
    titulo,
    itens: perguntas.map((pergunta) => {
      const [resposta, observacao] = excecoes[pergunta] ?? ['conforme', ''];
      return { pergunta, resposta, observacao };
    }),
  }));
}

function fotos(prefixo: string, inicio: string, lista: [string, string][]): FotoViagem[] {
  const base = new Date(inicio).getTime();
  return lista.map(([arquivo, legenda], i) => ({
    id: `${prefixo}-f${i + 1}`,
    url: `assets/checklist/${arquivo}.jpg`,
    legenda,
    enviadaEm: new Date(base - (lista.length - i) * 4 * 60000).toISOString(),
  }));
}

export function criarBancoInicial(): BancoLocal {
  return {
    versao: VERSAO_BANCO,
    // Nenhum usuário pré-cadastrado: as credenciais serão definidas pelo back-end.
    usuarios: [],
    sessoes: [],
    tarefas: [
      {
        id: 't-1',
        titulo: 'Lançar escala de veículos',
        responsavel: 'Marina',
        prazo: dia(0),
        status: 'pendente',
        criadaEm: momento(-1, '08:00'),
      },
      {
        id: 't-2',
        titulo: 'Controle de IMAVE',
        responsavel: 'João',
        prazo: dia(1),
        status: 'pendente',
        criadaEm: momento(-1, '08:10'),
      },
      {
        id: 't-3',
        titulo: 'Conferir frequência da semana',
        responsavel: 'Aline',
        prazo: dia(2),
        status: 'pendente',
        criadaEm: momento(-1, '08:20'),
      },
      {
        id: 't-4',
        titulo: 'Controle de coleta',
        responsavel: 'Carlos',
        prazo: dia(0),
        status: 'progresso',
        criadaEm: momento(-2, '09:00'),
      },
      {
        id: 't-5',
        titulo: 'Nota de entulho',
        responsavel: 'Kelvin',
        prazo: dia(1),
        status: 'progresso',
        criadaEm: momento(-2, '09:30'),
      },
      {
        id: 't-6',
        titulo: 'Lançamento de nota fiscal',
        responsavel: 'Bianca',
        prazo: dia(-1),
        status: 'concluido',
        criadaEm: momento(-3, '10:00'),
      },
      {
        id: 't-7',
        titulo: 'Escala de funcionários',
        responsavel: 'Aline',
        prazo: dia(-1),
        status: 'concluido',
        criadaEm: momento(-3, '10:30'),
      },
    ],
    prioridades: [
      {
        id: 'p-1',
        titulo: 'Acionar S.O.S. para o veículo JKL-3456',
        responsavel: 'Kelvin',
        prazo: dia(0),
        nivel: 'imediato',
      },
      {
        id: 'p-2',
        titulo: 'Liberar veículo reserva',
        responsavel: 'Marina',
        prazo: dia(0),
        nivel: 'imediato',
      },
      {
        id: 'p-3',
        titulo: 'Fechar escala de veículos',
        responsavel: 'João',
        prazo: dia(1),
        nivel: 'urgente',
      },
      {
        id: 'p-4',
        titulo: 'Fechar escala de funcionários',
        responsavel: 'Aline',
        prazo: dia(1),
        nivel: 'urgente',
      },
      {
        id: 'p-5',
        titulo: 'Conferir indicadores da semana',
        responsavel: 'Bianca',
        prazo: dia(3),
        nivel: 'pouco-urgente',
      },
    ],
    veiculos: [
      {
        id: 'v-1',
        placa: 'ABC-1D23',
        equipamento: 'Truck 12t',
        defeito: 'Vazamento hidráulico',
        gravidade: 'grave',
        status: 'pendente',
        registradoEm: dia(0),
      },
      {
        id: 'v-2',
        placa: 'DEF-4E56',
        equipamento: 'Toco 8t',
        defeito: 'Freios desgastados',
        gravidade: 'grave',
        status: 'pendente',
        registradoEm: dia(-1),
      },
      {
        id: 'v-3',
        placa: 'GHI-7F89',
        equipamento: 'Agilix 4t',
        defeito: 'Farol dianteiro queimado',
        gravidade: 'medio',
        status: 'analise',
        registradoEm: dia(0),
      },
      {
        id: 'v-4',
        placa: 'JKL-0G12',
        equipamento: 'Truck 12t',
        defeito: 'Pneu com desgaste irregular',
        gravidade: 'medio',
        status: 'analise',
        registradoEm: dia(-2),
      },
      {
        id: 'v-5',
        placa: 'MNO-3H45',
        equipamento: 'Toco 8t',
        defeito: 'Retrovisores riscados',
        gravidade: 'simples',
        status: 'resolvido',
        registradoEm: dia(0),
      },
    ],
    viagens: [
      {
        id: 'vg-1',
        motorista: 'Kelvin Santos',
        placa: 'ABC-1D23',
        tipoVeiculo: 'Truck',
        local: 'Av. Paralela, km 4 — CAB',
        rota: 'Centro Sul',
        inicio: momento(-1, '06:10'),
        fim: momento(-1, '14:22'),
        distanciaKm: 86,
        pesoColetadoKg: 11840,
        observacoes: 'Pneu traseiro esquerdo com baixa calibragem registrado no checklist.',
        checklist: checklist({
          'Calibragem dos pneus': ['nao-conforme', 'Pneu traseiro esquerdo com baixa calibragem.'],
          'Giroflex e alarme sonoro de ré': [
            'conforme',
            'Alarme de ré com volume baixo, mas funcionando.',
          ],
        }),
        checklistEnviadoEm: momento(-1, '06:08'),
        fotos: fotos('vg-1', momento(-1, '06:10'), [
          ['frente', 'Frente do veículo'],
          ['pneu', 'Pneu traseiro esquerdo'],
          ['painel', 'Hodômetro na saída'],
          ['compactador', 'Compactador traseiro'],
        ]),
      },
      {
        id: 'vg-2',
        motorista: 'Marcos Oliveira',
        placa: 'GHI-7F89',
        tipoVeiculo: 'Agilix',
        local: 'Rua das Flores, 120 — Pituba',
        rota: 'Pituba',
        inicio: momento(-1, '06:00'),
        fim: momento(-1, '12:15'),
        distanciaKm: 54,
        pesoColetadoKg: 3920,
        observacoes: '',
        checklist: checklist({
          'Estepe em condições de uso': [
            'nao-se-aplica',
            'Veículo leve sem estepe; usa kit de reparo.',
          ],
        }),
        checklistEnviadoEm: momento(-1, '05:58'),
        fotos: fotos('vg-2', momento(-1, '06:00'), [
          ['frente', 'Frente do veículo'],
          ['painel', 'Hodômetro na saída'],
        ]),
      },
      {
        id: 'vg-3',
        motorista: 'Pedro Alves',
        placa: 'DEF-4E56',
        tipoVeiculo: 'Toco',
        local: 'Praça da Sé — Centro Histórico',
        rota: 'Centro',
        inicio: momento(-1, '05:30'),
        fim: momento(-1, '10:05'),
        distanciaKm: 41,
        pesoColetadoKg: 7310,
        observacoes: 'Rota interrompida por obra na Rua Chile; desvio pela Av. Sete.',
        checklist: checklist({
          'Lanternas e luz de freio': ['nao-conforme', 'Luz de freio direita queimada.'],
          'Veículo entregue limpo': [
            'nao-conforme',
            'Caçamba com resíduos de obra; lavagem agendada.',
          ],
        }),
        checklistEnviadoEm: momento(-1, '05:27'),
        fotos: fotos('vg-3', momento(-1, '05:30'), [
          ['frente', 'Frente do veículo'],
          ['compactador', 'Caçamba no encerramento'],
          ['painel', 'Hodômetro na chegada'],
        ]),
      },
      {
        id: 'vg-4',
        motorista: 'Carlos Mendes',
        placa: 'JKL-0G12',
        tipoVeiculo: 'Truck',
        local: 'Rua Oito de Dezembro — Boca do Rio',
        rota: 'Boca do Rio',
        inicio: momento(-2, '05:00'),
        fim: momento(-2, '08:40'),
        distanciaKm: 37,
        pesoColetadoKg: 9650,
        observacoes: '',
        checklist: checklist(),
        checklistEnviadoEm: momento(-2, '04:57'),
        fotos: fotos('vg-4', momento(-2, '05:00'), [
          ['frente', 'Frente do veículo'],
          ['painel', 'Hodômetro na saída'],
        ]),
      },
      {
        id: 'vg-5',
        motorista: 'Kelvin Santos',
        placa: 'ABC-1D23',
        tipoVeiculo: 'Truck',
        local: 'Av. Luís Viana — Imbuí',
        rota: 'Centro Sul',
        inicio: momento(-3, '06:05'),
        fim: momento(-3, '13:48'),
        distanciaKm: 79,
        pesoColetadoKg: 11210,
        observacoes: '',
        checklist: checklist({
          'Extintor de incêndio dentro da validade': [
            'nao-conforme',
            'Extintor vence este mês; solicitada a troca.',
          ],
        }),
        checklistEnviadoEm: momento(-3, '06:02'),
        fotos: fotos('vg-5', momento(-3, '06:05'), [
          ['frente', 'Frente do veículo'],
          ['pneu', 'Pneus dianteiros'],
          ['painel', 'Hodômetro na saída'],
        ]),
      },
      {
        id: 'vg-6',
        motorista: 'José Ribeiro',
        placa: 'MNO-7890',
        tipoVeiculo: 'Toco',
        local: 'Av. Dorival Caymmi — Itapuã',
        rota: 'Itapuã',
        inicio: momento(-3, '05:00'),
        fim: momento(-3, '11:30'),
        distanciaKm: 62,
        pesoColetadoKg: 8120,
        observacoes: '',
        checklist: checklist({ 'Estribos e alças traseiras': ['nao-se-aplica', ''] }),
        checklistEnviadoEm: momento(-3, '04:56'),
        fotos: fotos('vg-6', momento(-3, '05:00'), [
          ['frente', 'Frente do veículo'],
          ['compactador', 'Compactador traseiro'],
        ]),
      },
    ],
    escalas: [
      escala('e-4', 0, 'Diurno', 'Luciano', 13, true),
      escala('e-3', -1, 'Noturno', 'Roberto', 9, true),
      escala('e-2', -2, 'Diurno', 'Luciano', 12, true),
      escala('e-1', 1, 'Noturno', 'Marcos', 8, false),
    ],
    conversas: [
      {
        id: 'c-kelvin',
        motorista: 'Kelvin Santos',
        matricula: 'TR-0842',
        online: true,
        alerta: true,
        naoLidas: 1,
        ultimaMensagem: 'Ok! Continuando a rota com cuidado.',
        atualizadaEm: momento(0, '09:20'),
      },
      {
        id: 'c-marcos',
        motorista: 'Marcos Oliveira',
        matricula: 'TR-0615',
        online: true,
        alerta: false,
        naoLidas: 0,
        ultimaMensagem: 'Chegando no transbordo em 10 min.',
        atualizadaEm: momento(0, '08:02'),
      },
      {
        id: 'c-pedro',
        motorista: 'Pedro Alves',
        matricula: 'TR-0233',
        online: false,
        alerta: false,
        naoLidas: 0,
        ultimaMensagem: 'Rota finalizada, veículo na garagem.',
        atualizadaEm: momento(-1, '10:07'),
      },
    ],
    mensagens: [
      {
        id: 'm-1',
        conversaId: 'c-kelvin',
        autor: 'motorista',
        texto: 'Bom dia! Saí da garagem às 06:10.',
        enviadaEm: momento(0, '06:10'),
      },
      {
        id: 'm-2',
        conversaId: 'c-kelvin',
        autor: 'eu',
        texto: 'Ok Kelvin! Boa viagem. Atualize sobre a rota.',
        enviadaEm: momento(0, '06:12'),
      },
      {
        id: 'm-3',
        conversaId: 'c-kelvin',
        autor: 'motorista',
        texto: 'Cheguei no setor 3. Iniciando coleta.',
        enviadaEm: momento(0, '08:30'),
      },
      {
        id: 'm-4',
        conversaId: 'c-kelvin',
        autor: 'sistema',
        texto:
          'ALERTA — PLACA ABC-1D23\nO motorista Kelvin adicionou uma observação no checklist:\n"Pneu traseiro esquerdo com baixa calibragem"',
        enviadaEm: momento(0, '09:15'),
      },
      {
        id: 'm-5',
        conversaId: 'c-kelvin',
        autor: 'eu',
        texto: 'Entendido! Já acionei a borracharia. Fique atento.',
        enviadaEm: momento(0, '09:17'),
      },
      {
        id: 'm-6',
        conversaId: 'c-kelvin',
        autor: 'motorista',
        texto: 'Ok! Continuando a rota com cuidado.',
        enviadaEm: momento(0, '09:20'),
      },
      {
        id: 'm-7',
        conversaId: 'c-marcos',
        autor: 'eu',
        texto: 'Marcos, qual a previsão para o transbordo?',
        enviadaEm: momento(0, '07:55'),
      },
      {
        id: 'm-8',
        conversaId: 'c-marcos',
        autor: 'motorista',
        texto: 'Chegando no transbordo em 10 min.',
        enviadaEm: momento(0, '08:02'),
      },
      {
        id: 'm-9',
        conversaId: 'c-pedro',
        autor: 'motorista',
        texto: 'Rota finalizada, veículo na garagem.',
        enviadaEm: momento(-1, '10:07'),
      },
    ],
    operacoes: [
      {
        id: 'o-1',
        placa: 'ABC-1234',
        tipoVeiculo: 'Truck',
        motorista: 'Josenildo Souza',
        rota: 'Centro Sul',
        horario: '06:00',
        status: 'checkin',
        alerta: null,
        progresso: 0,
      },
      {
        id: 'o-2',
        placa: 'DEF-5678',
        tipoVeiculo: 'Toco',
        motorista: 'Marcos Oliveira',
        rota: 'Suburbana',
        horario: '06:30',
        status: 'checkin',
        alerta: 'atraso',
        progresso: 0,
      },
      {
        id: 'o-3',
        placa: 'GHI-9012',
        tipoVeiculo: 'Agilix',
        motorista: 'Pedro Alves',
        rota: 'Pituba',
        horario: '06:00',
        status: 'emrota',
        alerta: null,
        progresso: 65,
      },
      {
        id: 'o-4',
        placa: 'JKL-3456',
        tipoVeiculo: 'Truck',
        motorista: 'Carlos Mendes',
        rota: 'Boca do Rio',
        horario: '05:30',
        status: 'emrota',
        alerta: 'acidente',
        progresso: 40,
      },
      {
        id: 'o-5',
        placa: 'MNO-7890',
        tipoVeiculo: 'Toco',
        motorista: 'José Ribeiro',
        rota: 'Itapuã',
        horario: '05:00',
        status: 'emrota',
        alerta: null,
        progresso: 80,
      },
      {
        id: 'o-6',
        placa: 'STU-5678',
        tipoVeiculo: 'Truck',
        motorista: 'Francisco Lima',
        rota: 'Cabula',
        horario: '05:00',
        status: 'concluido',
        alerta: null,
        progresso: 100,
      },
      {
        id: 'o-7',
        placa: 'VWX-9012',
        tipoVeiculo: 'Toco',
        motorista: 'Raimundo Costa',
        rota: 'Federação',
        horario: '04:30',
        status: 'concluido',
        alerta: null,
        progresso: 100,
      },
    ],
    notificacoes: [
      {
        id: 'n-1',
        titulo: 'Alerta de checklist — ABC-1D23',
        descricao: 'Kelvin informou pneu traseiro esquerdo com baixa calibragem.',
        tipo: 'alerta',
        lida: false,
        criadaEm: momento(0, '09:15'),
        link: '/chat/c-kelvin',
      },
      {
        id: 'n-2',
        titulo: 'Acidente na rota Boca do Rio',
        descricao: 'Veículo JKL-3456 reportou acidente. Verifique o painel de operações.',
        tipo: 'alerta',
        lida: false,
        criadaEm: momento(0, '07:48'),
        link: '/operacoes',
      },
      {
        id: 'n-3',
        titulo: 'Atraso no check-in',
        descricao: 'DEF-5678 (Suburbana) ainda não iniciou a rota prevista para 06:30.',
        tipo: 'info',
        lida: false,
        criadaEm: momento(0, '06:45'),
        link: '/operacoes',
      },
      {
        id: 'n-4',
        titulo: 'Escala publicada',
        descricao: 'A escala diurna de hoje foi publicada para 13 veículos.',
        tipo: 'sucesso',
        lida: true,
        criadaEm: momento(-1, '18:30'),
        link: '/escalas/e-4',
      },
    ],
  };
}
