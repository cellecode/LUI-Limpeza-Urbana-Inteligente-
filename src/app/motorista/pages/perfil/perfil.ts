import { Component, ElementRef, ViewChild, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { JornadaService } from '../../../core/data/jornada.service';
import { PerfilService } from '../../../core/data/perfil.service';
import { ToastService } from '../../../core/ui/toast.service';
import { redimensionar } from '../../../shared/util/imagem';
import { IconComponent } from '../../components/icon/icon.component';
import { signal } from '@angular/core';

interface Badge {
  id: number;
  icon: string;
  label: string;
  desc: string;
}

interface Jornada {
  id: string;
  data: string;
  distancia: string;
  xpGanho: number;
  status: string;
}

const BADGES: Badge[] = [
  { id: 1, icon: '🚀', label: 'Rápido', desc: 'Completou 25 viagens' },
  { id: 2, icon: '⭐', label: 'Top Rated', desc: 'Mantém 5 estrelas' },
  { id: 3, icon: '🎯', label: 'Pontual', desc: 'Zero atrasos' },
];

const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

@Component({
  selector: 'lui-perfil',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './perfil.html',
  styleUrl: './perfil.scss',
})
export class Perfil {
  @ViewChild('fileInput') fileInput?: ElementRef<HTMLInputElement>;

  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly perfil = inject(PerfilService);
  private readonly jornada = inject(JornadaService);
  private readonly toast = inject(ToastService);

  editandoFoto = signal(false);

  readonly foto = computed(() => this.auth.usuario()?.foto ?? null);
  readonly iniciais = computed(() =>
    (this.auth.usuario()?.nome ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(p => p[0])
      .join('')
      .toUpperCase(),
  );

  /** Mesma estrutura do app original, agora com os dados reais do usuário. */
  get dados() {
    const u = this.auth.usuario();
    return {
      nome: u?.nome ?? '',
      matricula: u?.matricula ?? '',
      nivelXP: u?.nivel ?? 1,
      xpAtual: u?.xp ?? 0,
      xpProximo: u?.xpProximoNivel ?? 500,
      viagensRealizadas: this.jornada.historico().length,
      pontuacao: this.perfil.estatisticas()?.pontuacao ?? 0,
      badges: BADGES,
      historicoJornadas: this.jornada.historico().slice(0, 5).map<Jornada>(v => {
        const d = new Date(v.fim);
        return {
          id: v.id,
          data: `${String(d.getDate()).padStart(2, '0')} de ${MESES[d.getMonth()]}`,
          distancia: v.distanciaKm > 0 ? `${v.distanciaKm.toFixed(1)} km` : v.rota,
          xpGanho: 200,
          status: 'concluída',
        };
      }),
    };
  }

  get xpPercent(): number {
    const d = this.dados;
    return Math.min(100, Math.round((d.xpAtual / d.xpProximo) * 100));
  }

  constructor() {
    this.perfil.carregarEstatisticas();
    this.jornada.carregarHistorico();
  }

  onBack() {
    this.router.navigate(['/motorista']);
  }

  onLogout() {
    void this.auth.logout();
  }

  toggleEditandoFoto() {
    this.editandoFoto.update(v => !v);
  }

  abrirSeletorDeArquivo() {
    this.fileInput?.nativeElement.click();
  }

  async onFotoChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.toast.erro('Escolha um arquivo de imagem (JPG, PNG ou WEBP).');
      return;
    }
    try {
      const foto = await redimensionar(file);
      await this.perfil.atualizar({ foto }, 'Foto atualizada.');
      this.editandoFoto.set(false);
    } catch {
      this.toast.erro('Não foi possível usar essa foto. Tente outra.');
    }
  }
}
