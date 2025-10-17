import type { Card } from '../types';

const placeholder = (text: string, bg: string) => `https://placehold.co/600x800/${bg}/FFFFFF/png?text=${encodeURIComponent(text)}&font=roboto`;

export const vipperCards: Card[] = [
  { id: 'V1', name: 'Naja Sombria', description: 'Ataque venenoso que paralisa o oponente.', image: placeholder('Naja Sombria', '4A0251') },
  { id: 'V2', name: 'Mamba Veloz', description: 'Esquiva-se de qualquer ataque com sua velocidade.', image: placeholder('Mamba Veloz', '4A0251') },
  { id: 'V3', name: 'Víbora Ancestral', description: 'Sua sabedoria milenar prevê o próximo movimento.', image: placeholder('Víbora Ancestral', '4A0251') },
  { id: 'V4', name: 'Cascavel do Deserto', description: 'O som de seu chocalho hipnotiza os fracos.', image: placeholder('Cascavel', '4A0251') },
  { id: 'V5', name: 'Cobra-Rei Imperial', description: 'Comanda todas as outras serpentes do clã Vipper.', image: placeholder('Cobra-Rei', '4A0251') },
];

export const tecnoTCards: Card[] = [
  { id: 'T1', name: 'Androide de Batalha', description: 'Equipado com laser de plasma e escudo de energia.', image: placeholder('Androide', '024A51') },
  { id: 'T2', name: 'Sentinela I.A.', description: 'Sistema de defesa autônomo com precisão cirúrgica.', image: placeholder('Sentinela I.A.', '024A51') },
  { id: 'T3', name: 'Cyborg Infiltrador', description: 'Capaz de se camuflar e hackear sistemas inimigos.', image: placeholder('Cyborg', '024A51') },
  { id: 'T4', name: 'Mecha Colossal', description: 'Um titã de metal com poder de fogo devastador.', image: placeholder('Mecha Colossal', '024A51') },
  { id: 'T5', name: 'Nano-Enxame', description: 'Um enxame de robôs microscópicos que desintegra a matéria.', image: placeholder('Nano-Enxame', '024A51') },
];

export const dragonioCards: Card[] = [
  { id: 'D1', name: 'Dragão de Fogo', description: 'Seu sopro incinera tudo em seu caminho.', image: placeholder('Dragão de Fogo', '8B0000') },
  { id: 'D2', name: 'Dragão de Gelo', description: 'Congela o campo de batalha com uma nevasca.', image: placeholder('Dragão de Gelo', '8B0000') },
  { id: 'D3', name: 'Dragão Elétrico', description: 'Invoca tempestades e dispara relâmpagos mortais.', image: placeholder('Dragão Elétrico', '8B0000') },
  { id: 'D4', name: 'Dragão de Cristal', description: 'Sua pele de cristal reflete qualquer feitiço.', image: placeholder('Dragão Cristal', '8B0000') },
  { id: 'D5', name: 'Bahamut, O Rei', description: 'O mais antigo e poderoso de todos os dragões.', image: placeholder('Bahamut', '8B0000') },
];

export const inseptorsCards: Card[] = [
  { id: 'I1', name: 'Louva-a-deus Samurai', description: 'Suas lâminas cortam aço como se fosse papel.', image: placeholder('Samurai', '045102') },
  { id: 'I2', name: 'Formiga-Leão Titã', description: 'Cria armadilhas mortais no subsolo.', image: placeholder('Formiga-Leão', '045102') },
  { id: 'I3', name: 'Vespa Sônica', description: 'Seu zumbido pode estilhaçar rochas e ensurdecer inimigos.', image: placeholder('Vespa Sônica', '045102') },
  { id: 'I4', name: 'Escaravelho Blindado', description: 'Uma fortaleza viva, imune a ataques físicos.', image: placeholder('Escaravelho', '045102') },
  { id: 'I5', name: 'Abelha-Rainha Genética', description: 'Controla um exército infinito de zangões mutantes.', image: placeholder('Abelha-Rainha', '045102') },
];

export const PREDEFINED_COLLECTIONS: Record<string, Card[]> = {
  'Vipper': vipperCards,
  'Tecno T': tecnoTCards,
  'Dragonio': dragonioCards,
  'Inseptors': inseptorsCards,
};
