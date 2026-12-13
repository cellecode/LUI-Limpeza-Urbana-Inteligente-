import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../../components/icon/icon.component';

interface Posicao {
  nome: string;
  subtitle: string;
  img: string;
  medal: string;
  medalLabel: string;
  xp: string;
}

@Component({
  selector: 'lui-ranking-carousel',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './ranking-carousel.component.html',
  styleUrl: './ranking-carousel.component.scss',
})
export class RankingCarouselComponent {
  // Fotos reais dos coletores fornecidas pelo usuário.
  // Copie-as para src/assets/ mantendo estes nomes (ou ajuste os paths abaixo).
  posicoes: Posicao[] = [
    {
      nome: '1° Lugar',
      subtitle: 'Antônio Ferreira',
      img: '/ranking-1-ouro.png',
      medal: '#f0c020',
      medalLabel: 'Ouro',
      xp: '9.850 XP',
    },
    {
      nome: '2° Lugar',
      subtitle: 'Marcos Souza',
      img: '/ranking-2-prata.png',
      medal: '#c0c0c0',
      medalLabel: 'Prata',
      xp: '8.420 XP',
    },
    {
      nome: '3° Lugar',
      subtitle: 'Rafael Lima',
      img: '/ranking-3-bronze.png',
      medal: '#cd7f32',
      medalLabel: 'Bronze',
      xp: '7.910 XP',
    },
  ];

  // slide 0 = card original + N slides de pódio
  slides = Array(this.posicoes.length + 1).fill(0);
  index = signal(0);

  private get totalSlides() {
    return this.slides.length;
  }

  prev() {
    this.index.update((i) => (i - 1 + this.totalSlides) % this.totalSlides);
  }

  next() {
    this.index.update((i) => (i + 1) % this.totalSlides);
  }

  goTo(i: number) {
    this.index.set(i);
  }
}
