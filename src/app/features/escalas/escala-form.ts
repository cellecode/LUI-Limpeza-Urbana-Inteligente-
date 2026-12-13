import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormArray,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ComAlteracoesPendentes } from '../../core/auth/auth.guards';
import { EscalasService } from '../../core/data/escalas.service';
import { mensagemDeErro } from '../../core/data/erros';
import { Escala, LinhaEscala, StatusEscala, TurnoEscala } from '../../core/models';
import { ConfirmacaoService } from '../../core/ui/confirmacao.service';
import { ToastService } from '../../core/ui/toast.service';
import { CabecalhoPagina } from '../../shared/ui/cabecalho-pagina';
import { EstadoErro, EstadoVazio, Esqueleto } from '../../shared/ui/estados';
import { Icone } from '../../shared/ui/icone';
import { hojeISO } from '../../shared/util/datas';
import { TURNOS } from './escala-util';

type LinhaForm = FormGroup<{
  fiscal: FormControl<string>;
  condutor: FormControl<string>;
  placa: FormControl<string>;
  tipoVeiculo: FormControl<string>;
  setor: FormControl<string>;
  destinacao: FormControl<string>;
  saida: FormControl<string>;
  chegada: FormControl<string>;
  peso1: FormControl<number | null>;
  peso2: FormControl<number | null>;
}>;

interface Coluna {
  campo: keyof LinhaEscala;
  rotulo: string;
  largura: string;
  tipo: 'text' | 'time' | 'number' | 'select';
  opcoes?: string[];
}

const PLACA = /^[A-Za-z]{3}-?\d[A-Za-z0-9]\d{2}$/;

/** Criação e edição de escala (rotas /escalas/nova e /escalas/:id/editar). */
@Component({
  selector: 'lui-escala-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CabecalhoPagina,
    EstadoErro,
    EstadoVazio,
    Esqueleto,
    Icone,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './escala-form.html',
})
export class EscalaForm implements ComAlteracoesPendentes {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly servico = inject(EscalasService);
  private readonly router = inject(Router);
  private readonly confirmacao = inject(ConfirmacaoService);
  private readonly toast = inject(ToastService);

  /** Presente apenas na edição. */
  readonly id = input<string>();

  protected readonly turnos = TURNOS;
  protected readonly colunas: Coluna[] = [
    { campo: 'fiscal', rotulo: 'Fiscal', largura: 'w-32', tipo: 'text' },
    { campo: 'condutor', rotulo: 'Condutor', largura: 'w-40', tipo: 'text' },
    { campo: 'placa', rotulo: 'Placa', largura: 'w-28', tipo: 'text' },
    {
      campo: 'tipoVeiculo',
      rotulo: 'Veículo/equip.',
      largura: 'w-36',
      tipo: 'select',
      opcoes: ['Truck 12t', 'Toco 8t', 'Agilix 4t', 'Compactador 15m³', 'Basculante 6m³'],
    },
    { campo: 'setor', rotulo: 'Setor', largura: 'w-32', tipo: 'text' },
    { campo: 'destinacao', rotulo: 'Destinação', largura: 'w-48', tipo: 'text' },
    { campo: 'saida', rotulo: 'Saída', largura: 'w-28', tipo: 'time' },
    { campo: 'chegada', rotulo: 'Chegada', largura: 'w-28', tipo: 'time' },
    { campo: 'peso1', rotulo: 'Peso 1 (kg)', largura: 'w-28', tipo: 'number' },
    { campo: 'peso2', rotulo: 'Peso 2 (kg)', largura: 'w-28', tipo: 'number' },
  ];

  protected readonly form = this.fb.group({
    data: [hojeISO(), Validators.required],
    turno: ['Diurno' as TurnoEscala, Validators.required],
    linhas: this.fb.array<LinhaForm>([]),
  });

  protected readonly estado = signal<'carregando' | 'pronto' | 'nao-encontrada' | 'erro'>('pronto');
  protected readonly erroCarga = signal('');
  protected readonly original = signal<Escala | null>(null);
  protected readonly salvando = signal<StatusEscala | null>(null);
  protected readonly erroPublicar = signal<string | null>(null);
  private salvo = false;

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => (id ? this.carregar(id) : this.iniciarNova()));
    });
  }

  get linhas(): FormArray<LinhaForm> {
    return this.form.controls.linhas;
  }

  protected textoControl(linha: LinhaForm, c: keyof LinhaEscala): FormControl<string> {
    return linha.controls[c] as FormControl<string>;
  }

  protected numeroControl(linha: LinhaForm, c: keyof LinhaEscala): FormControl<number | null> {
    return linha.controls[c] as FormControl<number | null>;
  }

  protected carregar(id: string): void {
    this.estado.set('carregando');
    this.servico.obter(id).subscribe({
      next: (e) => {
        this.original.set(e);
        this.form.controls.data.setValue(e.data);
        this.form.controls.turno.setValue(e.turno);
        this.linhas.clear();
        e.linhas.forEach((l) => this.linhas.push(this.novaLinha(l)));
        if (this.linhas.length === 0) this.adicionarLinha();
        this.form.markAsPristine();
        this.estado.set('pronto');
      },
      error: (e: unknown) => {
        if (e instanceof HttpErrorResponse && e.status === 404) this.estado.set('nao-encontrada');
        else {
          this.erroCarga.set(mensagemDeErro(e, 'Não foi possível carregar a escala.'));
          this.estado.set('erro');
        }
      },
    });
  }

  private iniciarNova(): void {
    this.original.set(null);
    this.linhas.clear();
    for (let i = 0; i < 3; i++) this.adicionarLinha();
    this.form.markAsPristine();
  }

  private novaLinha(l?: Partial<LinhaEscala>): LinhaForm {
    const turno = this.form?.controls.turno.value ?? 'Diurno';
    return this.fb.group({
      fiscal: [l?.fiscal ?? ''],
      condutor: [l?.condutor ?? ''],
      placa: [l?.placa ?? '', Validators.pattern(PLACA)],
      tipoVeiculo: [l?.tipoVeiculo ?? 'Truck 12t'],
      setor: [l?.setor ?? ''],
      destinacao: [l?.destinacao ?? ''],
      saida: [l?.saida ?? (turno === 'Noturno' ? '19:00' : '06:00')],
      chegada: [l?.chegada ?? (turno === 'Noturno' ? '01:00' : '12:00')],
      peso1: this.fb.control<number | null>(l?.peso1 ?? null, Validators.min(0)),
      peso2: this.fb.control<number | null>(l?.peso2 ?? null, Validators.min(0)),
    });
  }

  protected adicionarLinha(): void {
    const ultima = this.linhas.at(this.linhas.length - 1);
    // Repete o fiscal da linha anterior para agilizar o preenchimento.
    this.linhas.push(this.novaLinha({ fiscal: ultima?.controls.fiscal.value ?? '' }));
    this.linhas.markAsDirty();
  }

  protected removerLinha(i: number): void {
    this.linhas.removeAt(i);
    this.linhas.markAsDirty();
    if (this.linhas.length === 0) this.adicionarLinha();
  }

  protected formatarPlaca(linha: LinhaForm, evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    let v = campo.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 7);
    if (v.length > 3) v = `${v.slice(0, 3)}-${v.slice(3)}`;
    if (v !== campo.value) linha.controls.placa.setValue(v);
  }

  protected linhaIncompleta(linha: LinhaForm): boolean {
    const { condutor, placa } = linha.getRawValue();
    const preenchida = Object.values(linha.getRawValue()).some(
      (v) => v !== null && v !== '' && v !== 'Truck 12t',
    );
    return this.erroPublicar() !== null && preenchida && (!condutor.trim() || !placa.trim());
  }

  protected async salvar(status: StatusEscala): Promise<void> {
    this.erroPublicar.set(null);
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.toast.erro('Revise os campos destacados antes de salvar.');
      return;
    }
    const valor = this.form.getRawValue();
    const linhas: LinhaEscala[] = valor.linhas
      .map((l) => ({
        ...l,
        placa: l.placa.toUpperCase().trim(),
        condutor: l.condutor.trim(),
        fiscal: l.fiscal.trim(),
      }))
      .filter((l) => l.condutor || l.placa);

    if (status === 'publicada') {
      const completas = linhas.filter((l) => l.condutor && l.placa);
      if (completas.length === 0 || completas.length !== linhas.length) {
        this.erroPublicar.set(
          completas.length === 0
            ? 'Inclua ao menos um veículo com condutor e placa para publicar.'
            : 'Todas as linhas preenchidas precisam de condutor e placa para publicar.',
        );
        return;
      }
    }

    this.salvando.set(status);
    try {
      const escala = await this.servico.salvar(this.original()?.id ?? null, {
        data: valor.data,
        turno: valor.turno,
        status,
        linhas,
      });
      this.salvo = true;
      await this.router.navigate(['/escalas', escala.id]);
    } catch {
      // erro exibido em toast
    } finally {
      this.salvando.set(null);
    }
  }

  async podeSair(): Promise<boolean> {
    if (this.salvo || !this.form.dirty) return true;
    return this.confirmacao.perguntar({
      titulo: 'Descartar alterações?',
      mensagem: 'Há informações preenchidas que ainda não foram salvas.',
      confirmar: 'Descartar',
      perigo: true,
    });
  }
}
