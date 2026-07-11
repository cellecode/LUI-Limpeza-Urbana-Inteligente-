import { Component, ElementRef, ViewChild, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IconComponent } from '../../components/icon/icon.component';

interface Message {
  id: string;
  text: string;
  sender: 'motorista' | 'traffic';
  timestamp: Date;
}

const RESPOSTAS_AUTOMATICAS = [
  'Certo! Anotado. Vamos verificar isso.',
  'Entendido. Obrigado pela informação.',
  'Perfeito. Vamos analisar a situação.',
  'Confirmado. Fique à vontade para enviar mais detalhes.',
  'Recebido! Qualquer dúvida, me contacte.',
];

@Component({
  selector: 'lui-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  templateUrl: './chat.html',
  styleUrl: './chat.scss',
})
export class Chat {
  @ViewChild('messagesEnd') messagesEnd?: ElementRef<HTMLDivElement>;

  messages = signal<Message[]>([
    {
      id: '1',
      text: 'Olá! Aqui é o Setor de Tráfego. Como posso ajudá-lo?',
      sender: 'traffic',
      timestamp: new Date(Date.now() - 300000),
    },
  ]);

  inputValue = signal('');
  hasInput = computed(() => this.inputValue().trim().length > 0);

  constructor(private router: Router) {}

  onBack() {
    this.router.navigate(['/home']);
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

  handleSendMessage() {
    const texto = this.inputValue().trim();
    if (!texto) return;

    const novaMensagem: Message = {
      id: `msg-${Date.now()}`,
      text: texto,
      sender: 'motorista',
      timestamp: new Date(),
    };

    this.messages.update(msgs => [...msgs, novaMensagem]);
    this.inputValue.set('');
    this.scrollToBottom();

    // Simula resposta do setor de tráfego após 2 segundos
    setTimeout(() => {
      const resposta =
        RESPOSTAS_AUTOMATICAS[Math.floor(Math.random() * RESPOSTAS_AUTOMATICAS.length)];

      const mensagemTrafego: Message = {
        id: `traffic-${Date.now()}`,
        text: resposta,
        sender: 'traffic',
        timestamp: new Date(),
      };

      this.messages.update(msgs => [...msgs, mensagemTrafego]);
      this.scrollToBottom();
    }, 2000);
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.handleSendMessage();
    }
  }
}
