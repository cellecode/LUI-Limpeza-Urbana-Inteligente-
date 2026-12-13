import { RespostaChecklist, Viagem } from '../../core/models';
import { baixarArquivo, montarCsv } from '../../shared/util/arquivos';

const dataHora = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

function duracao(v: Viagem): string {
  const min = Math.round((new Date(v.fim).getTime() - new Date(v.inicio).getTime()) / 60000);
  return `${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}`;
}

export function duracaoViagem(v: Viagem): string {
  return duracao(v);
}

const CABECALHO = [
  'Motorista',
  'Placa',
  'Tipo',
  'Rota',
  'Local de encerramento',
  'Início',
  'Fim',
  'Duração',
  'Distância (km)',
  'Peso coletado (kg)',
  'Observações',
];

const linha = (v: Viagem) => [
  v.motorista,
  v.placa,
  v.tipoVeiculo,
  v.rota,
  v.local,
  dataHora(v.inicio),
  dataHora(v.fim),
  duracao(v),
  v.distanciaKm,
  v.pesoColetadoKg,
  v.observacoes,
];

const RESPOSTA: Record<RespostaChecklist, string> = {
  conforme: 'Conforme',
  'nao-conforme': 'Não conforme',
  'nao-se-aplica': 'Não se aplica',
};

export function baixarRelatorioViagem(v: Viagem): void {
  const dia = v.inicio.slice(0, 10);
  const resumo = montarCsv(CABECALHO, [linha(v)]);
  const checklist = montarCsv(
    ['Seção', 'Item', 'Resposta', 'Observação do motorista'],
    v.checklist.flatMap((s) =>
      s.itens.map((i) => [s.titulo, i.pergunta, RESPOSTA[i.resposta], i.observacao]),
    ),
  );
  const fotos = montarCsv(
    ['Foto', 'Enviada em', 'Arquivo'],
    v.fotos.map((f) => [f.legenda, dataHora(f.enviadaEm), new URL(f.url, location.origin).href]),
  );
  baixarArquivo(
    `viagem-${v.placa}-${dia}.csv`,
    [resumo, `Checklist enviado em;${dataHora(v.checklistEnviadoEm)}`, checklist, fotos].join(
      '\r\n\r\n',
    ),
  );
}

export function exportarViagens(lista: Viagem[]): void {
  const hoje = new Date().toISOString().slice(0, 10);
  baixarArquivo(`historico-viagens-${hoje}.csv`, montarCsv(CABECALHO, lista.map(linha)));
}

export function textoCompartilhamento(v: Viagem): string {
  return `Viagem ${v.placa} — ${v.motorista}, rota ${v.rota}, ${dataHora(v.inicio)} a ${dataHora(v.fim)} (${v.distanciaKm} km).`;
}
