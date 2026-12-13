import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { LucideCircleCheck, LucidePlus, LucideUsers, LucideX } from '@lucide/angular';
import { AdministracaoService } from '../../administracao.service';
import { SETORES } from '../../dados-admin';
import { CabecalhoSecao } from '../../ui/cabecalho-secao';
import { LuiBadge, LuiButton, LuiInput, LuiLabel } from '../../ui/ui';

type CampoFuncionario = 'name' | 'registration' | 'cpf';

@Component({
  selector: 'lui-usuarios',
  imports: [
    CabecalhoSecao,
    LuiBadge,
    LuiButton,
    LuiInput,
    LuiLabel,
    LucideCircleCheck,
    LucidePlus,
    LucideUsers,
    LucideX,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './usuarios.html',
})
export class Usuarios {
  protected readonly admin = inject(AdministracaoService);

  protected readonly setores = SETORES;
  protected readonly campos: { chave: CampoFuncionario; rotulo: string; exemplo: string }[] = [
    { chave: 'name', rotulo: 'Nome completo', exemplo: 'Ex.: Joana Silva' },
    { chave: 'registration', rotulo: 'Matrícula', exemplo: 'Ex.: 0013120' },
    { chave: 'cpf', rotulo: 'CPF', exemplo: '000.000.000-00' },
  ];

  protected readonly mostrarForm = signal(false);
  protected readonly form = signal({ name: '', registration: '', cpf: '', sector: '' });
  protected readonly ativos = computed(() => this.admin.funcionarios().filter((f) => f.active).length);

  protected alternarForm(): void {
    this.mostrarForm.update((valor) => !valor);
  }

  protected definirCampo(chave: CampoFuncionario, evento: Event): void {
    const valor = (evento.target as HTMLInputElement).value;
    this.form.update((atual) => ({ ...atual, [chave]: valor }));
  }

  protected definirSetor(setor: string): void {
    this.form.update((atual) => ({ ...atual, sector: setor }));
  }

  protected salvar(): void {
    if (!this.admin.adicionarFuncionario(this.form())) return;
    this.form.set({ name: '', registration: '', cpf: '', sector: '' });
    this.mostrarForm.set(false);
  }
}
