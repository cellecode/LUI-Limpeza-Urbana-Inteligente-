import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ChatMotoristaService } from '../core/data/chat-motorista.service';
import { JornadaService } from '../core/data/jornada.service';

/**
 * Casca do app do motorista. Não desenha nada: cada tela mantém o visual original do app
 * (cabeçalho, barra inferior e modais ficam nas próprias páginas). Aqui só carregam os dados
 * compartilhados com o tráfego e rodam as atualizações em segundo plano.
 */
@Component({
  selector: 'lui-shell-motorista',
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style:
      "display: block; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  },
  template: '<router-outlet />',
})
export class ShellMotorista {
  private readonly jornada = inject(JornadaService);
  private readonly chat = inject(ChatMotoristaService);

  constructor() {
    void this.jornada.carregar();
    this.chat.carregar(true);
    // Recebe respostas do tráfego e alertas resolvidos por ele.
    const intervalo = setInterval(() => {
      this.chat.carregar(true);
      this.jornada.atualizarOperacao();
    }, 8_000);
    inject(DestroyRef).onDestroy(() => clearInterval(intervalo));
  }
}
