import { useState } from 'react';
import { Switch, View } from 'react-native';
import { useAcademic } from '../contexts/AcademicContext';
import { DESTAQUES, SECOES, preferenciasDe, type Destaque, type Preferencias } from '../domain/preferences';
import { Botao, Card, Mensagem, Progresso, Seletor, Txt, opcoes, styles, useOperacao } from '../ui/components';
import { DestaqueProvider, useTema } from '../ui/theme';

function Previa() {
  const { cores } = useTema();
  return <View style={styles.grupo}>
    <Txt tipo="forte" cor={cores.primario}>Prévia da cor de destaque</Txt>
    <View style={styles.linha}>
      <View style={styles.flex}><Progresso valor={70} /></View>
      <Txt tipo="pequeno" cor={cores.primario}>70%</Txt>
    </View>
  </View>;
}

export default function Personalizacao() {
  const { dados, salvar } = useAcademic();
  const { cores } = useTema();
  const salvo = preferenciasDe(dados.preferencias);
  const [rascunho, editar] = useState<Preferencias>(salvo);
  const op = useOperacao();
  const mudou = JSON.stringify(preferenciasDe(rascunho)) !== JSON.stringify(salvo);
  return <Card>
    <Txt tipo="secao">Personalização</Txt>
    <Seletor rotulo="Cor de destaque" valor={rascunho.destaque} itens={opcoes(DESTAQUES)}
      escolher={(destaque: Destaque) => editar(atual => ({ ...atual, destaque }))} />
    <DestaqueProvider destaque={rascunho.destaque}><Previa /></DestaqueProvider>
    <Seletor rotulo="Mostrar primeiro no início" valor={rascunho.aulasPrimeiro ? 'Aulas' : 'Entregas'}
      itens={opcoes(['Entregas', 'Aulas'])} escolher={valor => editar(atual => ({ ...atual, aulasPrimeiro: valor === 'Aulas' }))} />
    <Txt tipo="forte">Seções visíveis no início</Txt>
    {SECOES.map(({ valor, texto }) => <View key={valor} style={styles.cabecalho}>
      <Txt style={styles.flex}>{texto}</Txt>
      <Switch accessibilityLabel={'Mostrar ' + texto.toLowerCase()} value={!rascunho.ocultas.includes(valor)}
        trackColor={{ true: cores.botao, false: cores.borda }} disabled={op.ocupado}
        onValueChange={visivel => editar(atual => ({ ...atual,
          ocultas: visivel ? atual.ocultas.filter(id => id !== valor) : [...atual.ocultas, valor],
        }))} />
    </View>)}
    <Mensagem texto={op.erro} />
    <Botao titulo="Salvar personalização" icone="checkmark" ocupado={op.ocupado} desativado={!mudou}
      onPress={() => void op.executar(() => salvar(atual => ({ ...atual, preferencias: preferenciasDe(rascunho) })))} />
    <Botao titulo="Usar padrão" variante="secundario" desativado={op.ocupado} onPress={() => editar(preferenciasDe())} />
  </Card>;
}
