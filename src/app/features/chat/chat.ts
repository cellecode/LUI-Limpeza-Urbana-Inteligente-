import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ChatService } from '../../core/data/chat.service';
import { Mensagem } from '../../core/models';
import { Avatar } from '../../shared/ui/avatar';
import { EstadoErro, EstadoVazio, Esqueleto } from '../../shared/ui/estados';
import { Icone } from '../../shared/ui/icone';
import { normalizar } from '../../shared/util/datas';

interface GrupoDia {
  dia: string;
  mensagens: Mensagem[];
}

@Component({
  selector: 'lui-chat',
  imports: [RouterLink, DatePipe, Avatar, EstadoErro, EstadoVazio, Esqueleto, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './chat.html',
})
export class Chat {
  protected readonly chat = inject(ChatService);

  /** Conversa aberta (rota /chat/:id). */
  readonly id = input<string>();

  protected readonly busca = signal('');
  protected readonly texto = signal('');
  protected readonly enviando = signal(false);
  private readonly rolagem = viewChild<ElementRef<HTMLElement>>('rolagem');
  private readonly campo = viewChild<ElementRef<HTMLTextAreaElement>>('campo');

  protected readonly conversas = computed(() => {
    const termo = normalizar(this.busca());
    return this.chat
      .itens()
      .filter((c) => !termo || normalizar(`${c.motorista} ${c.matricula}`).includes(termo));
  });

  protected readonly atual = computed(
    () => this.chat.itens().find((c) => c.id === this.id()) ?? null,
  );
  protected readonly estadoMsgs = computed(() => {
    const id = this.id();
    return id ? (this.chat.mensagens()[id] ?? null) : null;
  });

  protected readonly grupos = computed<GrupoDia[]>(() => {
    const grupos: GrupoDia[] = [];
    for (const m of this.estadoMsgs()?.lista ?? []) {
      const dia = new Date(m.enviadaEm).toDateString();
      const ultimo = grupos[grupos.length - 1];
      if (ultimo && ultimo.dia === dia) ultimo.mensagens.push(m);
      else grupos.push({ dia, mensagens: [m] });
    }
    return grupos;
  });

  constructor() {
    this.chat.carregar();

    // Recebe as mensagens e alertas do motorista sem precisar recarregar.
    const intervalo = setInterval(() => {
      this.chat.carregar();
      const aberta = this.id();
      if (aberta) this.chat.carregarMensagens(aberta);
    }, 5_000);
    inject(DestroyRef).onDestroy(() => clearInterval(intervalo));

    // Ao abrir uma conversa: carrega mensagens e marca como lida.
    effect(() => {
      const id = this.id();
      if (!id) return;
      untracked(() => {
        this.chat.carregarMensagens(id);
        this.texto.set('');
      });
    });
    effect(() => {
      const conversa = this.atual();
      if (conversa && (conversa.naoLidas > 0 || conversa.alerta))
        untracked(() => this.chat.marcarLida(conversa.id));
    });

    // Rola para a última mensagem sempre que a lista mudar.
    effect(() => {
      this.grupos();
      const el = this.rolagem()?.nativeElement;
      if (el) requestAnimationFrame(() => el.scrollTo({ top: el.scrollHeight }));
    });
  }

  protected rotuloDia(dia: string): string {
    const d = new Date(dia);
    const hoje = new Date();
    const ontem = new Date();
    ontem.setDate(hoje.getDate() - 1);
    if (d.toDateString() === hoje.toDateString()) return 'Hoje';
    if (d.toDateString() === ontem.toDateString()) return 'Ontem';
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' });
  }

  protected aoDigitar(evento: KeyboardEvent): void {
    // Enter envia; Shift+Enter quebra linha.
    if (evento.key === 'Enter' && !evento.shiftKey && !evento.isComposing) {
      evento.preventDefault();
      void this.enviar();
    }
  }

  protected ajustarAltura(el: HTMLTextAreaElement): void {
    this.texto.set(el.value);
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }

  protected async enviar(): Promise<void> {
    const id = this.id();
    const texto = this.texto().trim();
    if (!id || !texto || this.enviando()) return;
    this.enviando.set(true);
    this.texto.set('');
    const el = this.campo()?.nativeElement;
    if (el) {
      el.value = '';
      el.style.height = 'auto';
    }
    try {
      await this.chat.enviar(id, texto);
    } catch {
      this.texto.set(texto); // devolve o texto para reenviar
      if (el) el.value = texto;
    } finally {
      this.enviando.set(false);
      el?.focus();
    }
  }
}
