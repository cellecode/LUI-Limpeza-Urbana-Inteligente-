import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Viagem } from '../../core/models';
import { ToastService } from '../../core/ui/toast.service';
import { compartilhar } from '../../shared/util/arquivos';
import { baixarRelatorioViagem, textoCompartilhamento } from './relatorio';

/** Ações comuns à lista e ao detalhe de viagens. */
@Injectable({ providedIn: 'root' })
export class AcoesViagem {
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  baixar(v: Viagem): void {
    baixarRelatorioViagem(v);
    this.toast.sucesso(`Relatório da viagem ${v.placa} baixado.`);
  }

  async compartilhar(v: Viagem): Promise<void> {
    const url = new URL(
      this.router.serializeUrl(this.router.createUrlTree(['/historico', v.id])),
      location.origin,
    ).href;
    const r = await compartilhar({
      titulo: `Viagem ${v.placa}`,
      texto: textoCompartilhamento(v),
      url,
    });
    if (r === 'copiado') this.toast.sucesso('Link da viagem copiado para a área de transferência.');
    if (r === 'indisponivel') this.toast.erro('Não foi possível compartilhar neste dispositivo.');
  }
}
