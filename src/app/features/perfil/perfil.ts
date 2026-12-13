import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { PerfilService } from '../../core/data/perfil.service';
import { ConfirmacaoService } from '../../core/ui/confirmacao.service';
import { ToastService } from '../../core/ui/toast.service';
import { Avatar } from '../../shared/ui/avatar';
import { CabecalhoPagina } from '../../shared/ui/cabecalho-pagina';
import { EstadoErro, Esqueleto } from '../../shared/ui/estados';
import { Icone } from '../../shared/ui/icone';
import { redimensionar } from '../../shared/util/imagem';

const TAMANHO_MAX_BYTES = 5 * 1024 * 1024;

function senhasIguais(grupo: AbstractControl): ValidationErrors | null {
  const nova = grupo.get('novaSenha')?.value as string | undefined;
  const confirmar = grupo.get('confirmar')?.value as string | undefined;
  return nova && confirmar && nova !== confirmar ? { diferentes: true } : null;
}

@Component({
  selector: 'lui-perfil',
  imports: [
    ReactiveFormsModule,
    DecimalPipe,
    Avatar,
    CabecalhoPagina,
    EstadoErro,
    Esqueleto,
    Icone,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './perfil.html',
})
export class Perfil {
  protected readonly auth = inject(AuthService);
  protected readonly perfil = inject(PerfilService);
  private readonly toast = inject(ToastService);
  private readonly confirmacao = inject(ConfirmacaoService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly formNome = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
  });
  protected readonly formSenha = this.fb.group(
    {
      senhaAtual: ['', Validators.required],
      novaSenha: ['', [Validators.required, Validators.minLength(6)]],
      confirmar: ['', Validators.required],
    },
    { validators: senhasIguais },
  );

  protected readonly salvandoNome = signal(false);
  protected readonly salvandoSenha = signal(false);
  protected readonly enviandoFoto = signal(false);
  protected readonly mostrarSenhas = signal(false);
  /** Bloco "Alterar dados pessoais" começa recolhido. */
  protected readonly dadosAbertos = signal(false);

  protected readonly progressoXp = computed(() => {
    const u = this.auth.usuario();
    return u ? Math.min(100, Math.round((u.xp / u.xpProximoNivel) * 100)) : 0;
  });

  constructor() {
    this.perfil.carregarEstatisticas();
    effect(() => {
      const nome = this.auth.usuario()?.nome ?? '';
      if (!this.formNome.dirty) this.formNome.reset({ nome });
    });
  }

  protected async salvarNome(): Promise<void> {
    if (this.formNome.invalid) {
      this.formNome.markAllAsTouched();
      return;
    }
    this.salvandoNome.set(true);
    try {
      const u = await this.perfil.atualizar(
        { nome: this.formNome.getRawValue().nome.trim() },
        'Nome atualizado.',
      );
      this.formNome.reset({ nome: u.nome });
    } catch {
      // toast exibido
    } finally {
      this.salvandoNome.set(false);
    }
  }

  protected async alterarSenha(): Promise<void> {
    if (this.formSenha.invalid) {
      this.formSenha.markAllAsTouched();
      return;
    }
    const { senhaAtual, novaSenha } = this.formSenha.getRawValue();
    this.salvandoSenha.set(true);
    try {
      await this.perfil.alterarSenha(senhaAtual, novaSenha);
      this.formSenha.reset();
    } catch {
      // toast exibido
    } finally {
      this.salvandoSenha.set(false);
    }
  }

  protected async escolherFoto(evento: Event): Promise<void> {
    const input = evento.target as HTMLInputElement;
    const arquivo = input.files?.[0];
    input.value = '';
    if (!arquivo) return;
    if (!arquivo.type.startsWith('image/')) {
      this.toast.erro('Escolha um arquivo de imagem (JPG, PNG ou WEBP).');
      return;
    }
    if (arquivo.size > TAMANHO_MAX_BYTES) {
      this.toast.erro('A imagem deve ter no máximo 5 MB.');
      return;
    }
    this.enviandoFoto.set(true);
    try {
      const foto = await redimensionar(arquivo);
      await this.perfil.atualizar({ foto }, 'Foto atualizada.');
    } catch (e) {
      if (e instanceof Error && (e.message === 'imagem' || e.message === 'canvas'))
        this.toast.erro('Não foi possível ler a imagem.');
    } finally {
      this.enviandoFoto.set(false);
    }
  }

  protected async removerFoto(): Promise<void> {
    const ok = await this.confirmacao.perguntar({
      titulo: 'Remover foto?',
      mensagem: 'Suas iniciais serão exibidas no lugar da foto.',
      confirmar: 'Remover',
      perigo: true,
    });
    if (!ok) return;
    this.enviandoFoto.set(true);
    await this.perfil.atualizar({ foto: null }, 'Foto removida.').catch(() => undefined);
    this.enviandoFoto.set(false);
  }

  protected async sair(): Promise<void> {
    const ok = await this.confirmacao.perguntar({
      titulo: 'Sair da conta?',
      mensagem: 'Você precisará informar matrícula e senha para entrar novamente.',
      confirmar: 'Sair',
      perigo: true,
    });
    if (ok) await this.auth.logout();
  }

  protected erroSenha(campo: 'senhaAtual' | 'novaSenha' | 'confirmar'): boolean {
    const c = this.formSenha.controls[campo];
    return c.invalid && c.touched;
  }
}
