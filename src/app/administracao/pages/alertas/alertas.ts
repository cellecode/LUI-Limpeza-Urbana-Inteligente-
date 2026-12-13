import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideBellRing, LucideCircleCheck, LucideTriangleAlert } from '@lucide/angular';
import { AdministracaoService } from '../../administracao.service';
import { CabecalhoSecao } from '../../ui/cabecalho-secao';
import { LuiBadge, LuiButton } from '../../ui/ui';

@Component({
  selector: 'lui-alertas',
  imports: [
    CabecalhoSecao,
    LuiBadge,
    LuiButton,
    LucideBellRing,
    LucideCircleCheck,
    LucideTriangleAlert,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './alertas.html',
})
export class Alertas {
  protected readonly admin = inject(AdministracaoService);
}
