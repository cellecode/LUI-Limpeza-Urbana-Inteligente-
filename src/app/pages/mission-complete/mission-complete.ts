import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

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
  constructor(private router: Router) {}

  readonly particles = gerarParticulas(18);
  readonly stars = [1, 2, 3, 4, 5];

  readonly visible = signal(false);
  readonly showStats = signal(false);

  // TODO: substituir por dados reais da jornada (vindos do JourneyFlow / de um serviço)
  // quando o backend/estado global estiver disponível.
  readonly nomeAgente = 'Josenildo';
  readonly xpGanho = 200;
  readonly xpTotal = 2540;
  readonly avaliacao = 5;

  readonly stats: StatCard[] = [
    { label: 'Pontos Coletados', value: '4/4', color: '#39ff14' },
    { label: 'Tempo de Jornada', value: '7h 32m', color: '#f0c020' },
    { label: 'Sem Infrações', value: '100%', color: '#39ff14' },
  ];

  ngOnInit() {
    setTimeout(() => this.visible.set(true), 100);
    setTimeout(() => this.showStats.set(true), 800);
  }

  goHome() {
    this.router.navigate(['/home']);
  }
}
