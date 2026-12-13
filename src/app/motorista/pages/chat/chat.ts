import {
  Component,
  DestroyRef,
  ElementRef,
  ViewChild,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ChatMotoristaService } from '../../../core/data/chat-motorista.service';
import { IconComponent } from '../../components/icon/icon.component';

interface Message {
  id: string;
  text: string;
  /** Alertas do sistema aparecem como mensagens do setor de tráfego. */
  sender: 'motorista' | 'traffic';
  timestamp: Date;
}

@Component({
  selector: 'lui-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  templateUrl: './chat.html',
  styleUrl: './chat.scss',
})
export class Chat {
  @ViewChild('messagesEnd') messagesEnd?: ElementRef<HTMLDivElement>;

  private readonly chat = inject(ChatMotoristaService);
  private readonly router = inject(Router);

  readonly messages = computed<Message[]>(() =>
    this.chat.mensagens().map(m => ({
      id: m.id,
      text: m.texto,
      sender: m.autor === 'motorista' ? 'motorista' : 'traffic',
      timestamp: new Date(m.enviadaEm),
    })),
  );

  inputValue = signal('');
  hasInput = computed(() => this.inputValue().trim().length > 0);

  constructor() {
    this.chat.carregar();
    // Recebe as respostas do tráfego sem recarregar a página.
    const intervalo = setInterval(() => this.chat.carregar(true), 4_000);
    inject(DestroyRef).onDestroy(() => clearInterval(intervalo));

    effect(() => {
      // Mensagem nova: marca como lida e rola até o fim.
      this.messages();
      this.chat.marcarLido();
      this.scrollToBottom();
    });
  }

  onBack() {
    this.router.navigate(['/motorista']);
  }

  private scrollToBottom() {
    // Aguarda o próximo ciclo de render para o DOM já ter a nova mensagem
    setTimeout(() => {
      this.messagesEnd?.nativeElement?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  formatHora(data: Date): string {
    return data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  async handleSendMessage() {
    const texto = this.inputValue().trim();
    if (!texto) return;
    this.inputValue.set('');
    try {
      await this.chat.enviar(texto);
    } catch {
      this.inputValue.set(texto); // devolve o texto para reenviar
    }
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault();
      void this.handleSendMessage();
    }
  }
}
