import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { JornadaService, MISSAO } from '../../../core/data/jornada.service';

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
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly jornada = inject(JornadaService);

  readonly missao = MISSAO;
  readonly emAndamento = this.jornada.emAndamento;

  readonly nome = computed(() => this.auth.usuario()?.nome.split(' ')[0] ?? '');
  readonly iniciais = computed(() =>
    (this.auth.usuario()?.nome ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(p => p[0])
      .join('')
      .toUpperCase(),
  );
  readonly cargo = computed(() => this.auth.usuario()?.cargo ?? '');
  readonly nivel = computed(() => this.auth.usuario()?.nivel ?? 1);
  readonly xpAtual = computed(() => this.auth.usuario()?.xp ?? 0);
  readonly xpProximo = computed(() => this.auth.usuario()?.xpProximoNivel ?? 500);

  // Navegação inferior
  activeTab = signal('inicio');

  // Modais
  escalaOpen = signal(false);
  acidenteOpen = signal(false);
  atrasoOpen = signal(false);

  // XP
  xpPercent = computed(() => Math.min(100, Math.round((this.xpAtual() / this.xpProximo()) * 100)));
  xpRestante = computed(() => Math.max(0, this.xpProximo() - this.xpAtual()));

  openEscala() {
    this.escalaOpen.set(true);
  }

  closeEscala() {
    this.escalaOpen.set(false);
  }

  onLogout() {
    void this.auth.logout();
  }

  onStartJourney() {
    this.router.navigate(['/motorista/journey-flow']);
  }

  onNavChange(tabId: string) {
    this.activeTab.set(tabId);

    if (tabId === 'acidente') {
      this.acidenteOpen.set(true);
    } else if (tabId === 'atraso') {
      this.atrasoOpen.set(true);
    } else if (tabId === 'chat') {
      this.router.navigate(['/motorista/chat']);
    } else if (tabId === 'perfil') {
      this.router.navigate(['/motorista/perfil']);
    }
    // 'inicio': já estamos na Home, nada a fazer.
  }

  confirmarAcidente() {
    void this.jornada.enviarAlerta('acidente');
    this.acidenteOpen.set(false);
    this.activeTab.set('inicio');
  }

  cancelarAcidente() {
    this.acidenteOpen.set(false);
    this.activeTab.set('inicio');
  }

  confirmarAtraso() {
    void this.jornada.enviarAlerta('atraso');
    this.atrasoOpen.set(false);
    this.activeTab.set('inicio');
  }

  cancelarAtraso() {
    this.atrasoOpen.set(false);
    this.activeTab.set('inicio');
  }
}
