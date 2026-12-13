import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';
import {
  FimJornada,
  NovaJornada,
  Operacao,
  StatusChecklistItem,
  TipoAlerta,
  TipoDefeito,
  Usuario,
  Viagem,
} from '../models';
import { ToastService } from '../ui/toast.service';
import { mensagemDeErro } from './erros';
import { RegistroEstadoService } from './registro-estado.service';

export interface ItemChecklist {
  id: string;
  label: string;
  icone: string;
}

export interface PontoColeta {
  id: number;
  nome: string;
  rua: string;
}

export const ITENS_CHECKLIST: ItemChecklist[] = [
  { id: 'freios', label: 'Freios', icone: '🔴' },
  { id: 'pneus', label: 'Pneus', icone: '⚫' },
  { id: 'iluminacao', label: 'Iluminação', icone: '💡' },
  { id: 'compactador', label: 'Compactador', icone: '🔩' },
  { id: 'hidraulico', label: 'Sistema hidráulico', icone: '💧' },
  { id: 'espelhos', label: 'Espelhos retrovisores', icone: '🔲' },
  { id: 'cinto', label: 'Cinto de segurança', icone: '🔗' },
  { id: 'extintor', label: 'Extintor de incêndio', icone: '🧯' },
  { id: 'lataria', label: 'Lataria / carroceria', icone: '🚛' },
  { id: 'oleo', label: 'Nível de óleo', icone: '🛢️' },
];

export const TIPOS_DEFEITO: { id: TipoDefeito; label: string }[] = [
  { id: 'mecanica', label: 'Mecânica' },
  { id: 'eletrica', label: 'Elétrica' },
  { id: 'hidraulico', label: 'Hidráulico' },
  { id: 'lataria', label: 'Lataria' },
  { id: 'outro', label: 'Outro' },
];

export const ETAPAS = ['Check-in', 'Bafômetro', 'Checklist', 'Coleta', 'Retorno', 'Manutenção'];

/**
 * Missão do dia. Dados de exemplo: quando a escala publicada pelo tráfego passar a
 * indicar veículo e rota por motorista, estes valores virão dela.
 */
export const MISSAO = {
  titulo: 'Rota Norte',
  zona: 'Zona 3',
  turno: 'Matutino',
  horario: '6h às 14h',
  veiculo: 'Cam. Comp. #447',
  equipe: '4 agentes',
  novaJornada: {
    placa: 'CC-447',
    tipoVeiculo: 'Truck',
    rota: 'Norte — Zona 3',
    horario: '06:00',
  } satisfies NovaJornada,
  pontos: [
    { id: 1, nome: 'Ponto Norte A', rua: 'Av. Brasil, 1200' },
    { id: 2, nome: 'Ponto Norte B', rua: 'Rua das Flores, 45' },
    { id: 3, nome: 'Praça Central', rua: 'Praça da República, s/n' },
    { id: 4, nome: 'Ponto Sul C', rua: 'Rua Ipiranga, 302' },
  ] as PontoColeta[],
};

export interface EstadoPonto {
  coletado: boolean;
  /** data URL reduzida da foto da caçamba */
  foto: string | null;
  observacao: string;
}

export interface EstadoJornada {
  etapa: number;
  bafometro: string | null;
  entrada: Record<string, StatusChecklistItem>;
  pontos: Record<number, EstadoPonto>;
  retorno: Record<string, StatusChecklistItem>;
  tipoDefeito: TipoDefeito | null;
  descricaoDefeito: string;
}

export interface ResumoJornada {
  xpGanho: number;
  xpTotal: number;
  pontos: number;
  duracao: string;
  defeitos: number;
}

const vazio = (): EstadoJornada => ({
  etapa: 0,
  bafometro: null,
  entrada: {},
  pontos: {},
  retorno: {},
  tipoDefeito: null,
  descricaoDefeito: '',
});

const respondidos = (r: Record<string, StatusChecklistItem>) =>
  ITENS_CHECKLIST.every((i) => r[i.id] != null);

function duracao(inicioIso: string | undefined): string {
  if (!inicioIso) return '—';
  const min = Math.max(1, Math.round((Date.now() - new Date(inicioIso).getTime()) / 60000));
  return min >= 60 ? `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m` : `${min} min`;
}

/**
 * Jornada do motorista: check-in, checklists, coleta e encerramento.
 * O progresso é enviado ao tráfego (Operação) a cada ponto coletado; ao finalizar, o tráfego
 * recebe a viagem no histórico e, se houver defeito, o veículo entra em manutenção.
 */
@Injectable({ providedIn: 'root' })
export class JornadaService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly url = environment.apiUrl;

  readonly operacao = signal<Operacao | null>(null);
  readonly estado = signal<EstadoJornada>(vazio());
  readonly carregando = signal(false);
  readonly enviando = signal(false);
  readonly resumo = signal<ResumoJornada | null>(null);
  /** Viagens concluídas pelo próprio motorista (mais recentes primeiro). */
  readonly historico = signal<Viagem[]>([]);
  private pronto = false;

  readonly emAndamento = computed(() => this.operacao() !== null);
  readonly pontosColetados = computed(
    () => MISSAO.pontos.filter((p) => this.estado().pontos[p.id]?.coletado).length,
  );
  readonly defeitos = computed(() => {
    const e = this.estado();
    const lista: { id: string; label: string; origem: 'entrada' | 'retorno' }[] = [];
    for (const item of ITENS_CHECKLIST) {
      if (e.entrada[item.id] === 'defeito')
        lista.push({ id: item.id, label: item.label, origem: 'entrada' });
      else if (e.retorno[item.id] === 'defeito')
        lista.push({ id: item.id, label: item.label, origem: 'retorno' });
    }
    return lista;
  });
  readonly podeAvancar = computed(() => {
    const e = this.estado();
    switch (e.etapa) {
      case 0:
        return this.emAndamento();
      case 1:
        return e.bafometro !== null;
      case 2:
        return respondidos(e.entrada);
      case 3:
        return this.pontosColetados() === MISSAO.pontos.length;
      case 4:
        return respondidos(e.retorno);
      default:
        // Manutenção: sem bloqueio (como no app do motorista original).
        return true;
    }
  });

  constructor() {
    inject(RegistroEstadoService).registrar(() => {
      this.operacao.set(null);
      this.estado.set(vazio());
      this.resumo.set(null);
      this.historico.set([]);
      this.pronto = false;
    });
    // Guarda o andamento da jornada para não perder o preenchimento ao recarregar a página.
    effect(() => {
      const estado = this.estado();
      if (this.pronto && this.operacao()) this.guardar(estado);
    });
  }

  private get chaveSalva(): string {
    return `lui.jornada.${this.auth.usuario()?.matricula ?? ''}`;
  }

  private guardar(estado: EstadoJornada): void {
    try {
      localStorage.setItem(this.chaveSalva, JSON.stringify(estado));
    } catch {
      // Armazenamento cheio: a jornada segue só em memória.
    }
  }

  private lerSalvo(): EstadoJornada | null {
    try {
      const bruto = localStorage.getItem(this.chaveSalva);
      return bruto ? { ...vazio(), ...(JSON.parse(bruto) as EstadoJornada) } : null;
    } catch {
      return null;
    }
  }

  /** Busca a jornada aberta no servidor e restaura o preenchimento salvo. */
  async carregar(): Promise<void> {
    this.carregando.set(true);
    try {
      const op = await firstValueFrom(this.http.get<Operacao | null>(`${this.url}/minha-jornada`));
      this.operacao.set(op);
      if (op) this.estado.set(this.lerSalvo() ?? { ...vazio(), etapa: 1 });
      else {
        this.estado.set(vazio());
        localStorage.removeItem(this.chaveSalva);
      }
      this.pronto = true;
    } catch (e) {
      this.toast.erro(mensagemDeErro(e, 'Não foi possível carregar sua jornada.'));
    } finally {
      this.carregando.set(false);
    }
  }

  carregarHistorico(): void {
    this.http.get<Viagem[]>(`${this.url}/minhas-viagens`).subscribe({
      next: (lista) => this.historico.set(lista),
      error: () => undefined,
    });
  }

  /** Atualização silenciosa (ex.: o tráfego resolveu um alerta). */
  atualizarOperacao(): void {
    this.http.get<Operacao | null>(`${this.url}/minha-jornada`).subscribe({
      next: (op) => {
        if (op && this.operacao()) this.operacao.set(op);
      },
      error: () => undefined,
    });
  }

  async fazerCheckin(): Promise<void> {
    if (this.emAndamento() || this.enviando()) return;
    this.enviando.set(true);
    try {
      const op = await firstValueFrom(
        this.http.post<Operacao>(`${this.url}/jornadas`, MISSAO.novaJornada),
      );
      this.operacao.set(op);
      this.estado.set(vazio());
      this.pronto = true;
    } catch (e) {
      this.toast.erro(mensagemDeErro(e, 'Não foi possível fazer o check-in.'));
    } finally {
      this.enviando.set(false);
    }
  }

  private mudar(parcial: Partial<EstadoJornada>): void {
    this.estado.update((e) => ({ ...e, ...parcial }));
  }

  avancar(): void {
    this.mudar({ etapa: Math.min(this.estado().etapa + 1, ETAPAS.length - 1) });
  }

  voltar(): void {
    this.mudar({ etapa: Math.max(this.estado().etapa - 1, 0) });
  }

  definirBafometro(nome: string): void {
    this.mudar({ bafometro: nome });
  }

  responder(lista: 'entrada' | 'retorno', id: string, valor: StatusChecklistItem): void {
    this.mudar({ [lista]: { ...this.estado()[lista], [id]: valor } });
  }

  definirFoto(pontoId: number, foto: string): void {
    this.mudarPonto(pontoId, { foto });
  }

  definirObservacao(pontoId: number, observacao: string): void {
    this.mudarPonto(pontoId, { observacao });
  }

  alternarColeta(pontoId: number): void {
    const atual = this.estado().pontos[pontoId];
    this.mudarPonto(pontoId, { coletado: !atual?.coletado });
    this.sincronizarProgresso();
  }

  /** Substitui o checklist inteiro (os passos emitem o objeto completo). */
  definirChecklist(lista: 'entrada' | 'retorno', valor: Record<string, StatusChecklistItem | null>): void {
    const limpo: Record<string, StatusChecklistItem> = {};
    for (const [id, v] of Object.entries(valor)) if (v) limpo[id] = v;
    this.mudar({ [lista]: limpo });
  }

  /** Recebe o conjunto de pontos coletados e informa o progresso ao tráfego. */
  definirColetados(ids: Set<number>): void {
    const pontos = { ...this.estado().pontos };
    for (const p of MISSAO.pontos) {
      const atual = pontos[p.id] ?? { coletado: false, foto: null, observacao: '' };
      pontos[p.id] = { ...atual, coletado: ids.has(p.id) };
    }
    this.mudar({ pontos });
    this.sincronizarProgresso();
  }

  definirFotos(fotos: Record<number, string>): void {
    for (const [id, foto] of Object.entries(fotos)) {
      if (this.estado().pontos[+id]?.foto !== foto) this.definirFoto(+id, foto);
    }
  }

  definirObservacoes(obs: Record<number, string>): void {
    for (const [id, texto] of Object.entries(obs)) {
      if ((this.estado().pontos[+id]?.observacao ?? '') !== texto) this.definirObservacao(+id, texto);
    }
  }

  definirDefeito(tipo: TipoDefeito | null, descricao?: string): void {
    this.mudar({
      tipoDefeito: tipo,
      ...(descricao !== undefined ? { descricaoDefeito: descricao } : {}),
    });
  }

  private mudarPonto(id: number, parcial: Partial<EstadoPonto>): void {
    const atual = this.estado().pontos[id] ?? { coletado: false, foto: null, observacao: '' };
    this.mudar({ pontos: { ...this.estado().pontos, [id]: { ...atual, ...parcial } } });
  }

  /** Informa ao tráfego quantos pontos já foram coletados. */
  private sincronizarProgresso(): void {
    const op = this.operacao();
    if (!op) return;
    const progresso = Math.round((this.pontosColetados() / MISSAO.pontos.length) * 100);
    this.http.patch<Operacao>(`${this.url}/jornadas/${op.id}`, { progresso }).subscribe({
      next: (atualizada) => this.operacao.set(atualizada),
      error: () => this.toast.erro('Não foi possível atualizar o progresso para o tráfego.'),
    });
  }

  async finalizar(): Promise<boolean> {
    const op = this.operacao();
    if (!op || this.enviando()) return false;
    const e = this.estado();
    const corpo: FimJornada = {
      checklistEntrada: e.entrada,
      checklistRetorno: e.retorno,
      pontos: MISSAO.pontos.map((p) => ({
        nome: p.nome,
        rua: p.rua,
        observacao: e.pontos[p.id]?.observacao ?? '',
        foto: e.pontos[p.id]?.foto ?? '',
      })),
      tipoDefeito: e.tipoDefeito,
      descricaoDefeito: e.descricaoDefeito,
      comprovanteBafometro: e.bafometro ?? '',
    };
    this.enviando.set(true);
    try {
      const r = await firstValueFrom(
        this.http.post<{ operacao: Operacao; usuario: Usuario }>(
          `${this.url}/jornadas/${op.id}/finalizar`,
          corpo,
        ),
      );
      const xpAnterior = this.auth.usuario()?.xp ?? 0;
      this.resumo.set({
        xpGanho: 200,
        xpTotal: r.usuario.xp > xpAnterior ? r.usuario.xp : xpAnterior + 200,
        pontos: this.pontosColetados(),
        duracao: duracao(op.iniciadaEm),
        defeitos: this.defeitos().length,
      });
      this.auth.atualizarUsuario(r.usuario);
      localStorage.removeItem(this.chaveSalva);
      this.operacao.set(null);
      this.estado.set(vazio());
      return true;
    } catch (err) {
      this.toast.erro(mensagemDeErro(err, 'Não foi possível finalizar a jornada.'));
      return false;
    } finally {
      this.enviando.set(false);
    }
  }

  /** Alerta de acidente ou atraso: chega ao tráfego como alerta na operação, notificação e chat. */
  async enviarAlerta(tipo: TipoAlerta): Promise<void> {
    try {
      const r = await firstValueFrom(
        this.http.post<{ ok: boolean; operacao: Operacao | null }>(`${this.url}/alertas`, { tipo }),
      );
      if (r.operacao) this.operacao.set(r.operacao);
      this.toast.sucesso(
        tipo === 'acidente'
          ? 'Acidente informado. O tráfego vai entrar em contato.'
          : 'Atraso informado ao tráfego.',
      );
    } catch (e) {
      this.toast.erro(mensagemDeErro(e, 'Não foi possível enviar o alerta.'));
    }
  }
}
