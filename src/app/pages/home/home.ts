import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

// Componentes compartilhados (reutilizáveis em outras páginas)
import { IconComponent } from '../../components/icon/icon.component';
import { BottomNavComponent } from '../../components/bottom-nav/bottom-nav.component';
import { AlertAcidenteModalComponent } from '../../components/alert-acidente-modal/alert-acidente-modal.component';
import { AlertAtrasoModalComponent } from '../../components/alert-atraso-modal/alert-atraso-modal.component';

// Componentes exclusivos da Home
import { QuickCardComponent } from './quick-card/quick-card.component';
import { RankingCarouselComponent } from './ranking-carousel/ranking-carousel.component';
import { EscalaModalComponent } from './escala-modal/escala-modal.component';

@Component({
  selector: 'lui-home',
  standalone: true,
  imports: [
    CommonModule,
    IconComponent,
    BottomNavComponent,
    AlertAcidenteModalComponent,
    AlertAtrasoModalComponent,
    QuickCardComponent,
    RankingCarouselComponent,
    EscalaModalComponent,
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  constructor(private router: Router) {}

  // Navegação inferior
  activeTab = signal('inicio');

  // Modais
  escalaOpen = signal(false);
  acidenteOpen = signal(false);
  atrasoOpen = signal(false);

  // XP
  xpAtual = 2340;
  xpProximo = 3000;

  xpPercent = computed(() => Math.round((this.xpAtual / this.xpProximo) * 100));
  xpRestante = computed(() => this.xpProximo - this.xpAtual);

  openEscala() {
    this.escalaOpen.set(true);
  }

  closeEscala() {
    this.escalaOpen.set(false);
  }

  onLogout() {
    // TODO: se houver um AuthService com token/sessão, limpar aqui antes de navegar
    this.router.navigate(['/login']);
  }

  onStartJourney() {
    // TODO: apontar para a rota real da jornada/rota de coleta quando existir
    this.router.navigate(['/journey-flow']);
  }

  onNavChange(tabId: string) {
    this.activeTab.set(tabId);

    if (tabId === 'acidente') {
      this.acidenteOpen.set(true);
    } else if (tabId === 'atraso') {
      this.atrasoOpen.set(true);
    } else if (tabId === 'chat') {
      this.router.navigate(['/chat']);
    } else if (tabId === 'perfil') {
      this.router.navigate(['/perfil']);
    }
    // 'inicio': já estamos na Home, nada a fazer.
  }

  confirmarAcidente() {
    // TODO: integrar com o serviço/endpoint de notificação de acidente
    this.acidenteOpen.set(false);
    this.activeTab.set('inicio');
  }

  cancelarAcidente() {
    this.acidenteOpen.set(false);
    this.activeTab.set('inicio');
  }

  confirmarAtraso() {
    // TODO: integrar com o serviço/endpoint de notificação de atraso
    this.atrasoOpen.set(false);
    this.activeTab.set('inicio');
  }

  cancelarAtraso() {
    this.atrasoOpen.set(false);
    this.activeTab.set('inicio');
  }
}
