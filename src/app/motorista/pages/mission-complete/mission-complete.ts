import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { JornadaService } from '../../../core/data/jornada.service';

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  delay: number;
  duration: number;
}

interface StatCard {
  label: string;
  value: string;
  color: string;
}

function gerarParticulas(qtd: number): Particle[] {
  return Array.from({ length: qtd }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    color: i % 3 === 0 ? '#39ff14' : i % 3 === 1 ? '#f0c020' : '#ffffff',
    delay: Math.random() * 2,
    duration: 2 + Math.random() * 2,
  }));
}

@Component({
  selector: 'app-mission-complete',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mission-complete.html',
  styleUrl: './mission-complete.scss',
})
export class MissionComplete implements OnInit {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly resumo = inject(JornadaService).resumo;

  readonly particles = gerarParticulas(18);
  readonly stars = [1, 2, 3, 4, 5];

  readonly visible = signal(false);
  readonly showStats = signal(false);

  readonly nomeAgente = computed(() => this.auth.usuario()?.nome.split(' ')[0] ?? '');
  readonly xpGanho = computed(() => this.resumo()?.xpGanho ?? 0);
  readonly xpTotal = computed(() => this.auth.usuario()?.xp ?? 0);
  readonly avaliacao = 5;

  readonly stats = computed<StatCard[]>(() => {
    const r = this.resumo();
    return [
      { label: 'Pontos Coletados', value: `${r?.pontos ?? 0}/4`, color: '#39ff14' },
      { label: 'Tempo de Jornada', value: r?.duracao ?? '—', color: '#f0c020' },
      {
        label: 'Defeitos Registrados',
        value: String(r?.defeitos ?? 0),
        color: r?.defeitos ? '#ff4d4d' : '#39ff14',
      },
    ];
  });

  ngOnInit() {
    // Sem resumo (abriu o endereço direto ou recarregou): volta para o início.
    if (!this.resumo()) {
      this.router.navigate(['/motorista']);
      return;
    }
    setTimeout(() => this.visible.set(true), 100);
    setTimeout(() => this.showStats.set(true), 800);
  }

  goHome() {
    this.router.navigate(['/motorista']);
  }
}
