import { Component, ElementRef, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IconComponent } from '../../components/icon/icon.component';

interface Badge {
  id: number;
  icon: string;
  label: string;
  desc: string;
}

interface Jornada {
  id: number;
  data: string;
  distancia: string;
  xpGanho: number;
  status: string;
}

const MOTORISTA_DADOS = {
  nome: 'Josenildo Silva',
  matricula: '00123456',
  nivelXP: 7,
  xpAtual: 1840,
  xpProximo: 2000,
  viagensRealizadas: 34,
  pontuacao: 2840,
  fotoPadrao: '/profile-avatar.png',
  ocorrencias: {
    advertencias: 1,
    suspensoes: 0,
  },
  historicoJornadas: [
    { id: 1, data: '08 de Jul', distancia: '45.2 km', xpGanho: 150, status: 'concluída' },
    { id: 2, data: '07 de Jul', distancia: '38.5 km', xpGanho: 120, status: 'concluída' },
    { id: 3, data: '06 de Jul', distancia: '52.1 km', xpGanho: 180, status: 'concluída' },
  ] as Jornada[],
  badges: [
    { id: 1, icon: '🚀', label: 'Rápido', desc: 'Completou 25 viagens' },
    { id: 2, icon: '⭐', label: 'Top Rated', desc: 'Mantém 5 estrelas' },
    { id: 3, icon: '🎯', label: 'Pontual', desc: 'Zero atrasos' },
  ] as Badge[],
};

@Component({
  selector: 'lui-perfil',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './perfil.html',
  styleUrl: './perfil.scss',
})
export class Perfil {
  @ViewChild('fileInput') fileInput?: ElementRef<HTMLInputElement>;

  dados = MOTORISTA_DADOS;

  foto = signal(MOTORISTA_DADOS.fotoPadrao);
  editandoFoto = signal(false);

  xpPercent = Math.round((MOTORISTA_DADOS.xpAtual / MOTORISTA_DADOS.xpProximo) * 100);

  constructor(private router: Router) {}

  onBack() {
    this.router.navigate(['/home']);
  }

  onLogout() {
    // TODO: se houver um AuthService com token/sessão, limpar aqui antes de navegar
    this.router.navigate(['/login']);
  }

  toggleEditandoFoto() {
    this.editandoFoto.update(v => !v);
  }

  abrirSeletorDeArquivo() {
    this.fileInput?.nativeElement.click();
  }

  onFotoChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = e => {
      const result = e.target?.result as string;
      this.foto.set(result);
      this.editandoFoto.set(false);
    };
    reader.readAsDataURL(file);
  }
}
