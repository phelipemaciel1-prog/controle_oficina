export interface ServiceOrder {
  id: string;
  dataAvaliacao: string;
  dataFinalizacao?: string;
  cdd: string;
  osOrcamento: string;
  rg: string;
  marca: string;
  modelo: string;
  parecerTecnico: string;
  statusChecklist: string;
  osReprocesso: string;
  statusOS: string;
  pecasObservacao: string;
  referenciaAmbev: string;
  pecasSelecionadas: string[];
  resumoPecas: string;
  observacoes: string;
  situacaoAtual: string;
}

export interface AppConfig {
  cdds: string[];
  pareceres: string[];
  statusList: string[];
  statusChecklistList: string[];
  situacoes: string[];
  marcas: string[];
}

export function isOrderCompleted(order: ServiceOrder): boolean {
  const sit = (order.situacaoAtual || '').trim().toUpperCase();
  const st = (order.statusOS || '').trim().toUpperCase();
  return (
    sit === 'CONCLUIDO' ||
    sit === 'CONCLUÍDO' ||
    st === 'ENCERRADA' ||
    st === 'OK' ||
    st === 'CONCLUIDO' ||
    st === 'CONCLUÍDO'
  );
}

export function getTodayFormatted(): string {
  return new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export const DEFAULT_CONFIG: AppConfig = {
  cdds: [
    "CDD GAMA",
    "CDD BRASILIA",
    "CDD GOIANIA",
    "CDD ANAPOLIS"
  ],
  pareceres: [
    "HIGIENIZAÇÃO",
    "PINTURA",
    "PINTURA/PEÇA",
    "TROCA DE PEÇA",
    "SUCATA",
    "HIGIENIZAÇÃO + PINTURA",
    "HIGIENIZAÇÃO + TROCA DE PEÇA",
    "MANUTENÇÃO PREVENTIVA",
    "MANUTENÇÃO CORRETIVA",
    "REVISÃO ELÉTRICA",
    "REOPERAÇÃO DE GÁS",
    "TESTE DE REFRIGERAÇÃO",
    "AGUARDANDO AVALIAÇÃO"
  ],
  statusList: [
    "AG. CHECKLIST",
    "AG. RETORNO MTF",
    "AGUARDANDO PEÇAS",
    "AGUARDANDO APROVAÇÃO",
    "EM HIGIENIZAÇÃO",
    "EM PINTURA",
    "EM MANUTENÇÃO",
    "EM REPROCESSO",
    "TESTE FINAL",
    "OK",
    "ENCERRADA",
    "CONCLUIDO",
    "CANCELADA"
  ],
  statusChecklistList: [
    "OK",
    "AG. CHECKLIST",
    "CHECKLIST FEITO",
    "DADOS INCOMPLETOS",
    "NÃO FAZER"
  ],
  situacoes: [
    "EM ABERTO",
    "AGUARDANDO CHECKLIST",
    "AGUARDANDO RETORNO MTF",
    "AGUARDANDO PEÇAS",
    "EM ANDAMENTO",
    "EM REPROCESSO",
    "CONCLUIDO"
  ],
  marcas: [
    "AMBEV",
    "AMBEV BIMARCA",
    "ANTARCTICA",
    "BECKS",
    "BIMARCA",
    "BIMARCA ALL BLACK",
    "BIMARCA ALL BLACK CONECT",
    "BOHEMIA",
    "BRAHMA",
    "BRAHMA (É UM BEATS)",
    "BRAHMA DUPLO MALTE",
    "BUDWEISER",
    "BUDWEISER VERMELHO",
    "CERV ANTARCTICA",
    "COLORADO",
    "CORONA",
    "CORONA CONECTIVIDADE",
    "FLYING FISH CONECTIVIDADE",
    "FUSION ENERGY",
    "GUAR.ANTARC",
    "GUARANA",
    "GUARANÁ ANTARCTICA",
    "MICHELOB CONECTIVIDADE",
    "ORIGINAL",
    "ORIGINAL CONECTIVIDADE",
    "PATAGONIA",
    "PEPSI",
    "PEPSI ARGENTINA",
    "PEPSI BLACK",
    "PEPSI COLA",
    "SERRAMALTE",
    "SKOL",
    "SKOL BEATS",
    "SKOL BEATS PRETO",
    "SKOL BEATS PRETO CONECTIVIDADE",
    "SKOL OLIMPIADAS",
    "SPATEN",
    "SPATEN CONECTIVIDADE",
    "STELLA ARTOIS",
    "STELLA ARTOIS CONECTIVIDADE",
    "SUCOS DO BEM",
    "TRIMARCA",
    "(Não encontrado)"
  ]
};

export const CHECKLIST_PARTS: string[] = [
  "ADESIVOS / LOGOMARCA",
  "BACKLIGTH / TESTEIRA (POR ITEM) - MTF",
  "BANDEJA",
  "BARRA DE TORÇÃO / MOLA DA PORTA - MTF",
  "CAPACITOR / ELÉTRICOS DO COMPRESSOR",
  "CHICOTE DO GABINETE / SENSOR",
  "COLETOR",
  "COMPRESSOR - VB",
  "COMPRESSOR - VN",
  "CONDENSADOR",
  "CONTROLADOR",
  "DISPLAY - MTF",
  "DOBRADIÇA (Por item)",
  "EVAPORADOR",
  "FILTRO SECADOR E REOPERAÇÃO (GÁS)",
  "FONTE",
  "GAXETA",
  "GRADES (POR UNIDADE)",
  "HELICE",
  "HIGIENIZAÇÃO SEM TROCA DE PEÇAS",
  "ILUMINAÇÃO / LED (POR ITEM)",
  "INTERRUPTOR DE PORTA",
  "LINHA DE SUCÇÃO",
  "MANGUEIRA",
  "MICROMOTOR (MECANICO)",
  "MODULO DO CONTROLADOR",
  "MOLDURA VISOR (Por item)",
  "PÉ NIVELADOR DO GABINETE (Por item)",
  "PINTURA DO GABINETE",
  "PINTURA DO TANQUE",
  "PLAST PLUGUE / CABO DE FORÇA",
  "PROTETOR DO MICRO DA BANDEJA - MTF",
  "PUXADOR",
  "RELE PROTETOR DO COMPRESSOR",
  "RESISTÊNCIA",
  "SENSOR (Por item)",
  "SERPENTINA",
  "SUPORTE (Por item)",
  "TAMPA CANALETA",
  "TAMPA DA PORTA (Por item) - MTF",
  "TAMPA DO BACKLIGHT - MTF (Por item)",
  "TAMPA DO BACKLIGHT OUTRAS MARCAS (Por item)",
  "TERMOSTATO",
  "TUBO",
  "VALVULA SCHRADER",
  "VENEZIANA - MTF (Por Item)",
  "VENEZIANA - OUTRAS MARCAS (Por item)",
  "SUCATA (NÃO ENVIA PEÇA)"
];

export const INITIAL_PARTS = CHECKLIST_PARTS;
