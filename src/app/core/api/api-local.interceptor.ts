import {
  HttpErrorResponse,
  HttpEvent,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Observable, delay, dematerialize, materialize, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Conversa,
  DadosEscala,
  Escala,
  FimJornada,
  Mensagem,
  NovaJornada,
  NovaTarefa,
  NovoVeiculoManutencao,
  Operacao,
  PerfilUsuario,
  SecaoChecklist,
  Sessao,
  Tarefa,
  TipoDefeito,
  VeiculoManutencao,
  Viagem,
} from '../models';
import {
  BancoLocal,
  VERSAO_BANCO,
  criarBancoInicial,
  hashSenha,
  novoRegistroUsuario,
} from './dados-iniciais';

/**
 * API local do LUI.
 *
 * Atende as rotas `/api/*` dentro do navegador, com persistência em localStorage,
 * latência de rede e respostas de erro HTTP reais (400/401/404). O app conversa com
 * ela exatamente como conversaria com um backend — basta desligar
 * `environment.usarApiLocal` para apontar para um servidor de verdade.
 */

const CHAVE_BANCO = 'lui.api.banco';
const DURACAO_SESSAO_MS = 8 * 60 * 60 * 1000;

class Banco {
  private dados: BancoLocal = this.ler();
  private bruto: string | null = null;

  /**
   * Relê o localStorage a cada requisição: motorista e agente de tráfego podem estar em
   * abas diferentes do mesmo navegador e enxergam as alterações um do outro.
   */
  get(): BancoLocal {
    try {
      const atual = localStorage.getItem(CHAVE_BANCO);
      if (atual !== null && atual !== this.bruto) {
        const banco = JSON.parse(atual) as BancoLocal;
        if (banco.versao === VERSAO_BANCO) {
          this.dados = banco;
          this.bruto = atual;
        }
      }
    } catch {
      // Mantém a cópia em memória.
    }
    return this.dados;
  }

  salvar(): void {
    try {
      this.bruto = JSON.stringify(this.dados);
      localStorage.setItem(CHAVE_BANCO, this.bruto);
    } catch {
      // Armazenamento cheio ou indisponível (modo privado): mantém só em memória.
    }
  }

  private ler(): BancoLocal {
    try {
      const bruto = localStorage.getItem(CHAVE_BANCO);
      if (bruto) {
        const banco = JSON.parse(bruto) as BancoLocal;
        if (banco.versao === VERSAO_BANCO) return banco;
      }
    } catch {
      // Dados corrompidos: recria a base.
    }
    const novo = criarBancoInicial();
    localStorage.setItem(CHAVE_BANCO, JSON.stringify(novo));
    return novo;
  }
}

const banco = new Banco();

class ErroApi extends Error {
  constructor(
    readonly status: number,
    mensagem: string,
  ) {
    super(mensagem);
  }
}

const agora = () => new Date().toISOString();
const novoId = (prefixo: string) => `${prefixo}-${crypto.randomUUID().slice(0, 8)}`;
const texto = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

function exigir(condicao: unknown, mensagem: string): asserts condicao {
  if (!condicao) throw new ErroApi(400, mensagem);
}

function encontrar<T extends { id: string }>(lista: T[], id: string, nome: string): T {
  const item = lista.find((x) => x.id === id);
  if (!item) throw new ErroApi(404, `${nome} não encontrado(a).`);
  return item;
}

function usuarioDaRequisicao(req: HttpRequest<unknown>) {
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  const db = banco.get();
  const sessao = db.sessoes.find((s) => s.token === token);
  if (!sessao || new Date(sessao.expiraEm).getTime() < Date.now()) {
    throw new ErroApi(401, 'Sessão expirada. Entre novamente.');
  }
  const registro = db.usuarios.find((u) => u.usuario.id === sessao.usuarioId);
  if (!registro) throw new ErroApi(401, 'Usuário não encontrado.');
  return registro;
}

type Corpo = Record<string, unknown>;

function rotear(req: HttpRequest<unknown>, caminho: string): unknown {
  const db = banco.get();
  const m = req.method;
  const corpo = (req.body ?? {}) as Corpo;
  const partes = caminho.split('/').filter(Boolean);
  const [recurso, id, sub] = partes;

  // ─── Autenticação (pública) ───
  if (recurso === 'auth' && id === 'login' && m === 'POST') {
    // API local: aceita qualquer matrícula/senha não vazias (a validação real
    // das credenciais é responsabilidade do back-end).
    const matricula = texto(corpo['matricula']);
    const senha = texto(corpo['senha']);
    if (!matricula || !senha) throw new ErroApi(400, 'Informe matrícula e senha.');
    let registro = db.usuarios.find((u) => u.usuario.matricula === matricula);
    if (!registro) {
      const pedido = corpo['perfil'];
      const perfil: PerfilUsuario =
        pedido === 'motorista' || pedido === 'administrador' ? pedido : 'agente-trafego';
      registro = novoRegistroUsuario(matricula, senha, perfil);
      db.usuarios.push(registro);
    } else {
      registro.senhaHash = hashSenha(senha);
    }
    const sessao: Sessao = {
      token: crypto.randomUUID() + crypto.randomUUID(),
      expiraEm: new Date(Date.now() + DURACAO_SESSAO_MS).toISOString(),
      usuario: registro.usuario,
    };
    db.sessoes = db.sessoes
      .filter((s) => new Date(s.expiraEm).getTime() > Date.now())
      .concat({ token: sessao.token, usuarioId: registro.usuario.id, expiraEm: sessao.expiraEm });
    banco.salvar();
    return sessao;
  }

  // ─── Daqui em diante, tudo exige token válido ───
  const registro = usuarioDaRequisicao(req);
  const perfil = registro.usuario.perfil;

  // Cada perfil só enxerga os recursos dele (no back-end real: autorização por papel).
  const comum = ['auth', 'usuarios', 'notificacoes'];
  const doMotorista = ['minha-jornada', 'minhas-viagens', 'jornadas', 'alertas', 'minha-conversa'];
  const doMotoristaLeitura = ['escalas'];
  if (perfil === 'motorista') {
    const liberado =
      comum.includes(recurso ?? '') ||
      doMotorista.includes(recurso ?? '') ||
      (doMotoristaLeitura.includes(recurso ?? '') && m === 'GET');
    if (!liberado) throw new ErroApi(403, 'Sem permissão para acessar este recurso.');
  } else if (perfil === 'administrador') {
    // A área de administração ainda não usa a API (dados de exemplo no front-end).
    if (!comum.includes(recurso ?? '')) {
      throw new ErroApi(403, 'Sem permissão para acessar este recurso.');
    }
  } else if (doMotorista.includes(recurso ?? '')) {
    throw new ErroApi(403, 'Recurso exclusivo do motorista.');
  }

  if (recurso === 'auth') {
    if (id === 'me' && m === 'GET') return registro.usuario;
    if (id === 'logout' && m === 'POST') {
      const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
      db.sessoes = db.sessoes.filter((s) => s.token !== token);
      banco.salvar();
      return { ok: true };
    }
  }

  if (recurso === 'usuarios' && id === 'me') {
    if (!sub && m === 'PATCH') {
      if ('nome' in corpo) {
        const nome = texto(corpo['nome']);
        exigir(nome.length >= 3, 'O nome deve ter pelo menos 3 caracteres.');
        registro.usuario.nome = nome;
        for (const c of db.conversas) {
          if (c.matricula === registro.usuario.matricula) c.motorista = nome;
        }
      }
      if ('foto' in corpo) {
        const foto = corpo['foto'];
        exigir(
          foto === null || (typeof foto === 'string' && foto.startsWith('data:image/')),
          'Imagem inválida.',
        );
        registro.usuario.foto = foto;
      }
      banco.salvar();
      return registro.usuario;
    }
    if (sub === 'senha' && m === 'POST') {
      const atual = texto(corpo['senhaAtual']);
      const nova = texto(corpo['novaSenha']);
      const atualConfere =
        registro.senhaHash === hashSenha(atual) ||
        registro.senhaHash === hashSenha(atual.replace(/\D/g, ''));
      if (!atualConfere) throw new ErroApi(400, 'A senha atual está incorreta.');
      exigir(nova.length >= 6, 'A nova senha deve ter pelo menos 6 caracteres.');
      registro.senhaHash = hashSenha(nova);
      banco.salvar();
      return { ok: true };
    }
    if (sub === 'estatisticas' && m === 'GET') return registro.estatisticas;
  }

  // ─── Tarefas ───
  if (recurso === 'tarefas') {
    if (!id && m === 'GET') return db.tarefas;
    if (!id && m === 'POST') {
      const dados = corpo as Partial<NovaTarefa>;
      exigir(texto(dados.titulo), 'Informe a descrição da tarefa.');
      exigir(texto(dados.responsavel), 'Informe o responsável.');
      exigir(/^\d{4}-\d{2}-\d{2}$/.test(texto(dados.prazo)), 'Informe um prazo válido.');
      const tarefa: Tarefa = {
        id: novoId('t'),
        titulo: texto(dados.titulo),
        responsavel: texto(dados.responsavel),
        prazo: texto(dados.prazo),
        status: 'pendente',
        criadaEm: agora(),
      };
      db.tarefas.push(tarefa);
      banco.salvar();
      return tarefa;
    }
    if (id && m === 'PATCH') {
      const tarefa = encontrar(db.tarefas, id, 'Tarefa');
      Object.assign(tarefa, filtrar(corpo, ['titulo', 'responsavel', 'prazo', 'status']));
      banco.salvar();
      return tarefa;
    }
    if (id && m === 'DELETE') {
      encontrar(db.tarefas, id, 'Tarefa');
      db.tarefas = db.tarefas.filter((t) => t.id !== id);
      banco.salvar();
      return { ok: true };
    }
  }

  if (recurso === 'prioridades') {
    if (!id && m === 'GET') return db.prioridades;
    if (id && m === 'PATCH') {
      const prioridade = encontrar(db.prioridades, id, 'Prioridade');
      const responsavel = texto(corpo['responsavel']);
      exigir(responsavel, 'Informe o responsável.');
      exigir(responsavel.length <= 60, 'O nome do responsável pode ter no máximo 60 caracteres.');
      prioridade.responsavel = responsavel;
      banco.salvar();
      return prioridade;
    }
  }

  // ─── Frota (manutenção) ───
  if (recurso === 'frota') {
    if (!id && m === 'GET') return db.veiculos;
    if (!id && m === 'POST') {
      const dados = corpo as Partial<NovoVeiculoManutencao>;
      exigir(
        /^[A-Z]{3}-?\d[A-Z0-9]\d{2}$/.test(texto(dados.placa).toUpperCase()),
        'Placa inválida.',
      );
      exigir(texto(dados.equipamento), 'Informe o veículo/equipamento.');
      exigir(texto(dados.defeito), 'Descreva o defeito.');
      const veiculo: VeiculoManutencao = {
        id: novoId('v'),
        placa: texto(dados.placa).toUpperCase(),
        equipamento: texto(dados.equipamento),
        defeito: texto(dados.defeito),
        gravidade: dados.gravidade ?? 'medio',
        status: 'pendente',
        registradoEm: texto(dados.registradoEm) || agora().slice(0, 10),
      };
      db.veiculos.push(veiculo);
      banco.salvar();
      return veiculo;
    }
    if (id && m === 'PATCH') {
      const v = encontrar(db.veiculos, id, 'Veículo');
      Object.assign(
        v,
        filtrar(corpo, ['placa', 'equipamento', 'defeito', 'gravidade', 'status', 'registradoEm']),
      );
      banco.salvar();
      return v;
    }
    if (id && m === 'DELETE') {
      encontrar(db.veiculos, id, 'Veículo');
      db.veiculos = db.veiculos.filter((v) => v.id !== id);
      banco.salvar();
      return { ok: true };
    }
  }

  // ─── Viagens ───
  if (recurso === 'viagens' && m === 'GET') {
    if (!id) return [...db.viagens].sort((a, b) => b.inicio.localeCompare(a.inicio));
    return encontrar(db.viagens, id, 'Viagem');
  }

  // ─── Escalas ───
  if (recurso === 'escalas') {
    if (!id && m === 'GET') return [...db.escalas].sort((a, b) => b.data.localeCompare(a.data));
    if (id && m === 'GET') return encontrar(db.escalas, id, 'Escala');
    if (!id && m === 'POST') {
      const dados = validarEscala(corpo);
      const escala: Escala = {
        id: novoId('e'),
        ...dados,
        criadaEm: agora(),
        publicadaEm: dados.status === 'publicada' ? agora() : null,
      };
      db.escalas.push(escala);
      if (escala.status === 'publicada') notificarEscala(db, escala);
      banco.salvar();
      return escala;
    }
    if (id && m === 'PUT') {
      const escala = encontrar(db.escalas, id, 'Escala');
      const dados = validarEscala(corpo);
      const publicouAgora = escala.status !== 'publicada' && dados.status === 'publicada';
      Object.assign(escala, dados);
      if (publicouAgora) {
        escala.publicadaEm = agora();
        notificarEscala(db, escala);
      }
      banco.salvar();
      return escala;
    }
    if (id && m === 'DELETE') {
      encontrar(db.escalas, id, 'Escala');
      db.escalas = db.escalas.filter((e) => e.id !== id);
      banco.salvar();
      return { ok: true };
    }
  }

  // ─── Chat ───
  if (recurso === 'conversas') {
    if (!id && m === 'GET')
      return [...db.conversas].sort((a, b) => b.atualizadaEm.localeCompare(a.atualizadaEm));
    if (!id && m === 'POST') {
      const motorista = texto(corpo['motorista']);
      exigir(motorista, 'Informe o motorista.');
      const existente = db.conversas.find(
        (c) => c.motorista.toLowerCase() === motorista.toLowerCase(),
      );
      if (existente) return existente;
      const conversa: Conversa = {
        id: novoId('c'),
        motorista,
        matricula: `TR-${String(Math.floor(1000 + Math.random() * 8999))}`,
        online: false,
        alerta: false,
        naoLidas: 0,
        ultimaMensagem: '',
        atualizadaEm: agora(),
      };
      db.conversas.push(conversa);
      banco.salvar();
      return conversa;
    }
    const conversa = encontrar(db.conversas, id ?? '', 'Conversa');
    if (sub === 'mensagens' && m === 'GET') {
      return db.mensagens
        .filter((x) => x.conversaId === conversa.id)
        .sort((a, b) => a.enviadaEm.localeCompare(b.enviadaEm));
    }
    if (sub === 'mensagens' && m === 'POST') {
      const conteudo = texto(corpo['texto']);
      exigir(conteudo, 'A mensagem está vazia.');
      exigir(conteudo.length <= 1000, 'A mensagem pode ter no máximo 1000 caracteres.');
      const msg: Mensagem = {
        id: novoId('m'),
        conversaId: conversa.id,
        autor: 'eu',
        texto: conteudo,
        enviadaEm: agora(),
      };
      db.mensagens.push(msg);
      conversa.ultimaMensagem = conteudo;
      conversa.atualizadaEm = msg.enviadaEm;
      banco.salvar();
      return msg;
    }
    if (sub === 'lida' && m === 'POST') {
      conversa.naoLidas = 0;
      conversa.alerta = false;
      banco.salvar();
      return conversa;
    }
  }

  // ─── Operações ───
  if (recurso === 'operacoes') {
    if (!id && m === 'GET') return db.operacoes;
    if (id && m === 'PATCH') {
      const op = encontrar(db.operacoes, id, 'Operação');
      // Status e progresso são enviados pelo app do motorista; o painel só altera o alerta.
      const alerta = corpo['alerta'];
      exigir(alerta === null || alerta === 'atraso' || alerta === 'acidente', 'Alerta inválido.');
      op.alerta = alerta as Operacao['alerta'];
      banco.salvar();
      return op;
    }
  }

  // ─── Motorista: jornada, alertas e chat com o tráfego ───
  if (perfil === 'motorista') {
    const u = registro.usuario;
    const jornadaAtiva = () =>
      db.operacoes.find((o) => o.matriculaMotorista === u.matricula && o.status !== 'concluido');
    const conversaDoMotorista = (): Conversa => {
      let c =
        db.conversas.find((x) => x.matricula === u.matricula) ??
        db.conversas.find((x) => x.motorista.toLowerCase() === u.nome.toLowerCase());
      if (!c) {
        c = {
          id: novoId('c'),
          motorista: u.nome,
          matricula: u.matricula,
          online: true,
          alerta: false,
          naoLidas: 0,
          ultimaMensagem: '',
          atualizadaEm: agora(),
        };
        db.conversas.push(c);
      }
      c.matricula = u.matricula;
      return c;
    };

    if (recurso === 'minha-jornada' && m === 'GET') return jornadaAtiva() ?? null;
    if (recurso === 'minhas-viagens' && m === 'GET')
      return db.viagens
        .filter((v) => v.motorista === u.nome)
        .sort((a, b) => b.fim.localeCompare(a.fim))
        .map((v) => ({ ...v, fotos: [], checklist: [] }));

    if (recurso === 'jornadas') {
      if (!id && m === 'POST') {
        exigir(!jornadaAtiva(), 'Você já tem uma jornada em andamento.');
        const dados = corpo as Partial<NovaJornada>;
        exigir(texto(dados.placa), 'Informe a placa do veículo.');
        const op: Operacao = {
          id: novoId('o'),
          placa: texto(dados.placa).toUpperCase(),
          tipoVeiculo: dados.tipoVeiculo ?? 'Truck',
          motorista: u.nome,
          rota: texto(dados.rota) || 'Rota não informada',
          horario: texto(dados.horario) || agora().slice(11, 16),
          status: 'checkin',
          alerta: null,
          progresso: 0,
          matriculaMotorista: u.matricula,
          iniciadaEm: agora(),
        };
        db.operacoes.push(op);
        notificar(db, {
          titulo: 'Check-in realizado',
          descricao: `${u.nome} iniciou a jornada (${op.placa} · ${op.rota}).`,
          tipo: 'info',
          link: '/operacoes',
        });
        banco.salvar();
        return op;
      }
      if (id && sub === 'finalizar' && m === 'POST') {
        const op = encontrar(db.operacoes, id, 'Jornada');
        exigir(op.matriculaMotorista === u.matricula, 'Esta jornada não é sua.');
        exigir(op.status !== 'concluido', 'A jornada já foi finalizada.');
        const dados = corpo as Partial<FimJornada>;
        const entrada = dados.checklistEntrada ?? {};
        const retorno = dados.checklistRetorno ?? {};
        const pontos = Array.isArray(dados.pontos) ? dados.pontos : [];
        const fim = agora();
        op.status = 'concluido';
        op.progresso = 100;

        const defeitos = [...new Set([...itensComDefeito(entrada), ...itensComDefeito(retorno)])];
        const viagem: Viagem = {
          id: novoId('vg'),
          motorista: u.nome,
          placa: op.placa,
          tipoVeiculo: op.tipoVeiculo,
          local: pontos[0]?.rua ?? op.rota,
          rota: op.rota,
          inicio: op.iniciadaEm ?? fim,
          fim,
          distanciaKm: 0,
          pesoColetadoKg: 0,
          observacoes:
            pontos
              .filter((p) => texto(p.observacao))
              .map((p) => `${p.nome}: ${texto(p.observacao)}`)
              .join(' · ') || 'Sem observações do motorista.',
          checklist: [
            secaoChecklist('Checklist de entrada', entrada),
            secaoChecklist('Checklist de retorno', retorno),
          ],
          checklistEnviadoEm: fim,
          fotos: pontos
            .filter((p) => typeof p.foto === 'string' && p.foto.startsWith('data:image/'))
            .map((p, i) => ({
              id: `${novoId('f')}-${i + 1}`,
              url: p.foto,
              legenda: `${p.nome} — ${p.rua}`,
              enviadaEm: fim,
            })),
        };
        db.viagens.push(viagem);

        if (defeitos.length) {
          const tipo = dados.tipoDefeito as TipoDefeito | null | undefined;
          db.veiculos.push({
            id: novoId('v'),
            placa: op.placa,
            equipamento: op.tipoVeiculo,
            defeito:
              [tipo ? `Tipo: ${tipo}` : '', texto(dados.descricaoDefeito) || defeitos.join(', ')]
                .filter(Boolean)
                .join(' — ') || defeitos.join(', '),
            gravidade: defeitos.some((d) => d === 'Freios' || d === 'Pneus') ? 'grave' : 'medio',
            status: 'pendente',
            registradoEm: fim.slice(0, 10),
          });
        }
        registro.usuario.xp += 200;
        registro.estatisticas.pontuacao += 200;
        registro.estatisticas.tarefasSemanais += 1;
        while (registro.usuario.xp >= registro.usuario.xpProximoNivel) {
          registro.usuario.xp -= registro.usuario.xpProximoNivel;
          registro.usuario.nivel += 1;
          registro.usuario.xpProximoNivel = Math.round(registro.usuario.xpProximoNivel * 1.4);
        }
        notificar(db, {
          titulo: 'Jornada concluída',
          descricao: defeitos.length
            ? `${u.nome} finalizou a jornada com ${defeitos.length} defeito(s) no veículo ${op.placa}.`
            : `${u.nome} finalizou a jornada do veículo ${op.placa} sem pendências.`,
          tipo: defeitos.length ? 'alerta' : 'sucesso',
          link: defeitos.length ? '/frota' : `/historico/${viagem.id}`,
        });
        banco.salvar();
        return { operacao: op, usuario: registro.usuario };
      }
      if (id && !sub && m === 'PATCH') {
        const op = encontrar(db.operacoes, id, 'Jornada');
        exigir(op.matriculaMotorista === u.matricula, 'Esta jornada não é sua.');
        const progresso = Number(corpo['progresso']);
        exigir(Number.isFinite(progresso) && progresso >= 0 && progresso <= 100, 'Progresso inválido.');
        op.progresso = Math.round(progresso);
        if (op.status === 'checkin' && op.progresso > 0) op.status = 'emrota';
        banco.salvar();
        return op;
      }
    }

    if (recurso === 'alertas' && m === 'POST') {
      const tipo = corpo['tipo'];
      exigir(tipo === 'atraso' || tipo === 'acidente', 'Tipo de alerta inválido.');
      const rotulo = tipo === 'acidente' ? 'acidente' : 'atraso';
      const op = jornadaAtiva();
      if (op) op.alerta = tipo;
      const conversa = conversaDoMotorista();
      const texto_ = `Alerta de ${rotulo} enviado por ${u.nome}.`;
      db.mensagens.push({
        id: novoId('m'),
        conversaId: conversa.id,
        autor: 'sistema',
        texto: texto_,
        enviadaEm: agora(),
      });
      conversa.alerta = true;
      conversa.naoLidas += 1;
      conversa.online = true;
      conversa.ultimaMensagem = texto_;
      conversa.atualizadaEm = agora();
      notificar(db, {
        titulo: tipo === 'acidente' ? 'Alerta de acidente' : 'Alerta de atraso',
        descricao: op
          ? `${u.nome} reportou ${rotulo} na rota ${op.rota} (${op.placa}).`
          : `${u.nome} reportou ${rotulo}.`,
        tipo: 'alerta',
        link: `/chat/${conversa.id}`,
      });
      banco.salvar();
      return { ok: true, operacao: op ?? null };
    }

    if (recurso === 'minha-conversa') {
      const conversa = conversaDoMotorista();
      if (!id && m === 'GET') {
        banco.salvar();
        return conversa;
      }
      if (id === 'mensagens' && m === 'GET') {
        return db.mensagens
          .filter((x) => x.conversaId === conversa.id)
          .sort((a, b) => a.enviadaEm.localeCompare(b.enviadaEm));
      }
      if (id === 'mensagens' && m === 'POST') {
        const conteudo = texto(corpo['texto']);
        exigir(conteudo, 'A mensagem está vazia.');
        exigir(conteudo.length <= 1000, 'A mensagem pode ter no máximo 1000 caracteres.');
        const msg: Mensagem = {
          id: novoId('m'),
          conversaId: conversa.id,
          autor: 'motorista',
          texto: conteudo,
          enviadaEm: agora(),
        };
        db.mensagens.push(msg);
        conversa.ultimaMensagem = conteudo;
        conversa.atualizadaEm = msg.enviadaEm;
        conversa.naoLidas += 1;
        conversa.online = true;
        banco.salvar();
        return msg;
      }
    }
  }

  // ─── Notificações ───
  if (recurso === 'notificacoes') {
    if (!id && m === 'GET')
      return [...db.notificacoes].sort((a, b) => b.criadaEm.localeCompare(a.criadaEm));
    if (id === 'lidas' && m === 'POST') {
      db.notificacoes.forEach((n) => (n.lida = true));
      banco.salvar();
      return { ok: true };
    }
    if (id && sub === 'lida' && m === 'POST') {
      const n = encontrar(db.notificacoes, id, 'Notificação');
      n.lida = true;
      banco.salvar();
      return n;
    }
  }

  throw new ErroApi(404, `Rota não encontrada: ${m} /${caminho}`);
}

function filtrar(corpo: Corpo, campos: string[]): Corpo {
  return Object.fromEntries(Object.entries(corpo).filter(([k]) => campos.includes(k)));
}

function validarEscala(corpo: Corpo): DadosEscala {
  const dados = corpo as Partial<DadosEscala>;
  exigir(/^\d{4}-\d{2}-\d{2}$/.test(texto(dados.data)), 'Informe a data da escala.');
  exigir(
    dados.turno && ['Diurno', 'Vespertino', 'Noturno'].includes(dados.turno),
    'Informe o turno.',
  );
  exigir(Array.isArray(dados.linhas), 'Linhas da escala inválidas.');
  const linhas = dados.linhas.filter((l) => texto(l.condutor) || texto(l.placa));
  if (dados.status === 'publicada') {
    exigir(linhas.length > 0, 'Inclua pelo menos um veículo para publicar a escala.');
    exigir(
      linhas.every((l) => texto(l.condutor) && texto(l.placa)),
      'Todas as linhas precisam de condutor e placa para publicar.',
    );
  }
  return {
    data: texto(dados.data),
    turno: dados.turno,
    status: dados.status === 'publicada' ? 'publicada' : 'rascunho',
    linhas,
  };
}

const ROTULOS_CHECKLIST: Record<string, string> = {
  freios: 'Freios',
  pneus: 'Pneus',
  iluminacao: 'Iluminação',
  compactador: 'Compactador',
  hidraulico: 'Sistema hidráulico',
  espelhos: 'Espelhos retrovisores',
  cinto: 'Cinto de segurança',
  extintor: 'Extintor de incêndio',
  lataria: 'Lataria / carroceria',
  oleo: 'Nível de óleo',
};

function itensComDefeito(checklist: Record<string, string>): string[] {
  return Object.entries(checklist)
    .filter(([, v]) => v === 'defeito')
    .map(([id]) => ROTULOS_CHECKLIST[id] ?? id);
}

function secaoChecklist(titulo: string, respostas: Record<string, string>): SecaoChecklist {
  return {
    titulo,
    itens: Object.entries(ROTULOS_CHECKLIST).map(([id, pergunta]) => {
      const r = respostas[id];
      return {
        pergunta,
        resposta: r === 'defeito' ? 'nao-conforme' : r === 'ok' ? 'conforme' : 'nao-se-aplica',
        observacao: '',
      };
    }),
  };
}

function notificar(
  db: BancoLocal,
  n: { titulo: string; descricao: string; tipo: 'alerta' | 'info' | 'sucesso'; link: string },
): void {
  db.notificacoes.push({ id: novoId('n'), lida: false, criadaEm: agora(), ...n });
}

function notificarEscala(db: BancoLocal, escala: Escala): void {
  const [a, mm, d] = escala.data.split('-');
  db.notificacoes.push({
    id: novoId('n'),
    titulo: 'Escala publicada',
    descricao: `Escala ${escala.turno.toLowerCase()} de ${d}/${mm}/${a} publicada com ${escala.linhas.length} veículo(s).`,
    tipo: 'sucesso',
    lida: false,
    criadaEm: agora(),
    link: `/escalas/${escala.id}`,
  });
}

/** Latência de rede realista (300–650 ms). */
const latencia = () => 300 + Math.round(Math.random() * 350);

export const apiLocalInterceptor: HttpInterceptorFn = (
  req,
  next,
): Observable<HttpEvent<unknown>> => {
  const prefixo = environment.apiUrl.replace(/\/$/, '') + '/';
  const url = req.url.split('?')[0] ?? '';
  if (!environment.usarApiLocal || !url.startsWith(prefixo)) return next(req);

  const caminho = url.slice(prefixo.length);
  let resposta: Observable<HttpEvent<unknown>>;
  try {
    const corpo = rotear(req, caminho);
    resposta = of(new HttpResponse({ status: 200, body: structuredClone(corpo), url: req.url }));
  } catch (e) {
    const erro = e instanceof ErroApi ? e : new ErroApi(500, 'Erro interno do servidor.');
    resposta = throwError(
      () =>
        new HttpErrorResponse({
          status: erro.status,
          error: { mensagem: erro.message },
          url: req.url,
        }),
    );
  }
  // materialize/dematerialize aplica a latência também às respostas de erro.
  return resposta.pipe(materialize(), delay(latencia()), dematerialize());
};
