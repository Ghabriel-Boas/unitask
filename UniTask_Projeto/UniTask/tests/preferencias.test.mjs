import test from 'node:test';
import assert from 'node:assert/strict';
import { preferenciasDe, secoesVisiveis } from '../src/domain/preferences.ts';

test('contas antigas recebem a cor e a ordem originais', () => {
  const preferencias = preferenciasDe();
  assert.equal(preferencias.destaque, 'Violeta');
  assert.deepEqual(secoesVisiveis(preferencias), ['avaliacoes', 'trabalhos', 'aulas', 'disciplinas']);
});

test('prioriza aulas e oculta seções escolhidas', () => {
  const preferencias = preferenciasDe({ destaque: 'Verde', aulasPrimeiro: true, ocultas: ['trabalhos'] });
  assert.equal(preferencias.destaque, 'Verde');
  assert.deepEqual(secoesVisiveis(preferencias), ['aulas', 'avaliacoes', 'disciplinas']);
});

test('ignora valores incompatíveis e remove duplicatas', () => {
  assert.deepEqual(preferenciasDe({ destaque: 'Inválida', aulasPrimeiro: 'sim', ocultas: ['aulas', 'aulas', 'inexistente'] }),
    { destaque: 'Violeta', aulasPrimeiro: false, ocultas: ['aulas'] });
});
