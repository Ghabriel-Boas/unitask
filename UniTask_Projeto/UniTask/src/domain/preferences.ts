export const DESTAQUES = ['Violeta', 'Azul', 'Verde', 'Rosa'] as const;
export type Destaque = typeof DESTAQUES[number];

export const SECOES = [
  { valor: 'avaliacoes', texto: 'Próximas avaliações' },
  { valor: 'trabalhos', texto: 'Próximos trabalhos' },
  { valor: 'aulas', texto: 'Próximas aulas' },
  { valor: 'disciplinas', texto: 'Suas disciplinas' },
] as const;
export type SecaoPainel = typeof SECOES[number]['valor'];
export type Preferencias = { destaque: Destaque; aulasPrimeiro: boolean; ocultas: SecaoPainel[] };

export function preferenciasDe(valor?: Partial<Preferencias> | null): Preferencias {
  return {
    destaque: DESTAQUES.find(cor => cor === valor?.destaque) ?? 'Violeta',
    aulasPrimeiro: valor?.aulasPrimeiro === true,
    ocultas: SECOES.map(s => s.valor).filter(id => Array.isArray(valor?.ocultas) && valor.ocultas.includes(id)),
  };
}
export function secoesVisiveis(preferencias: Preferencias) {
  const ordem = SECOES.map(s => s.valor);
  const ordenadas: SecaoPainel[] = preferencias.aulasPrimeiro ? ['aulas', ...ordem.filter(id => id !== 'aulas')] : ordem;
  return ordenadas.filter(id => !preferencias.ocultas.includes(id));
}
