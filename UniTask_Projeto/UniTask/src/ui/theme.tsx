import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import type { Destaque } from '../domain/preferences';
import { TEMAS } from '../domain/model';
import { gravarJSON, lerJSON } from '../services/storage';

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, block: 32 };
export const radius = { small: 9, medium: 14, card: 22, hero: 26, round: 999 };
export const tipos = {
  titulo: { fontSize: 33, lineHeight: 39, fontWeight: '800', letterSpacing: -1.25 },
  secao: { fontSize: 21, lineHeight: 27, fontWeight: '800', letterSpacing: -0.45 },
  corpo: { fontSize: 15, lineHeight: 21, fontWeight: '500' },
  forte: { fontSize: 15, lineHeight: 21, fontWeight: '700' },
  pequeno: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
  rotulo: { fontSize: 11, lineHeight: 15, fontWeight: '800', letterSpacing: 1.2 },
  numero: { fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.8 },
} as const;
const base = {
  branco: '#FFFFFF', hero: '#312471', heroPainel: '#45368B', heroTexto: '#E1D9FF',
  heroAcento: '#D4F5A7', overlay: '#18132CA8', transparente: 'transparent',
};
const claro = {
  ...base, fundo: '#F7F6FB', card: '#FFFFFF', texto: '#201B34', suave: '#645F76', borda: '#E8E3F0',
  primario: '#5B3DCA', botao: '#5B3DCA', baixo: '#F0EAFF', verde: '#17674D', verdeFundo: '#E5F5EC',
  erro: '#A83251', erroFundo: '#FCEBF0', amarelo: '#8E4B12', amareloFundo: '#FFF1DB',
};
const escuro: typeof claro = {
  ...base, fundo: '#14121C', card: '#201D2D', texto: '#F8F5FF', suave: '#B5ACC9', borda: '#363045',
  primario: '#BAA7FF', botao: '#684CD4', baixo: '#33284F', verde: '#8BE0B8', verdeFundo: '#1D392F',
  erro: '#FFA3BA', erroFundo: '#472639', amarelo: '#FFD18F', amareloFundo: '#463523',
};
export const coresDisciplina = [
  { valor: 'violeta', texto: 'Violeta', hex: '#8767EC' }, { valor: 'menta', texto: 'Menta', hex: '#55B692' },
  { valor: 'azul', texto: 'Azul', hex: '#5196DC' }, { valor: 'rosa', texto: 'Rosa', hex: '#DF7499' },
  { valor: 'ambar', texto: 'Âmbar', hex: '#E9A151' }, { valor: 'ciano', texto: 'Ciano', hex: '#40A5B6' },
];
export const corDisciplina = (valor: string) => coresDisciplina.find(c => c.valor === valor)?.hex ?? coresDisciplina[0].hex;
type Tema = typeof TEMAS[number];
type Theme = { cores: typeof claro; escuro: boolean; tema: Tema; mudar: (valor: Tema) => Promise<void> };
const Contexto = createContext<Theme | null>(null);
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>('Automático');
  const sistema = useColorScheme();
  useEffect(() => {
    let montado = true;
    lerJSON<Tema>('tema').then(valor => {
      if (montado && valor && TEMAS.includes(valor)) setTema(valor);
    }).catch(() => undefined);
    return () => { montado = false; };
  }, []);
  const dark = tema === 'Escuro' || (tema === 'Automático' && sistema === 'dark');
  return <Contexto.Provider value={{ tema, escuro: dark, cores: dark ? escuro : claro, mudar: async valor => {
    await gravarJSON('tema', valor);
    setTema(valor);
  } }}>{children}</Contexto.Provider>;
}
const paletas = {
  Azul: ['#184EA6', '#91C2FF', '#245AC0', '#E5F0FF', '#203453', '#162F59', '#23497E', '#D8E8FF'],
  Verde: ['#17674D', '#8BE0B8', '#226C50', '#E5F5EC', '#1D392F', '#154636', '#23634D', '#D4F4E3'],
  Rosa: ['#9F2C64', '#FFABCF', '#9D3668', '#FCE8F2', '#49273C', '#602343', '#84365F', '#FFE0EF'],
} as const;
export function DestaqueProvider({ destaque, children }: { destaque: Destaque; children: ReactNode }) {
  const tema = useTema();
  const coresBase = tema.escuro ? escuro : claro;
  if (destaque === 'Violeta') {
    return <Contexto.Provider value={{ ...tema, cores: coresBase }}>{children}</Contexto.Provider>;
  }
  const [primario, claroNoEscuro, botaoEscuro, baixo, baixoEscuro, hero, heroPainel, heroTexto] = paletas[destaque];
  const cores = { ...coresBase, primario: tema.escuro ? claroNoEscuro : primario,
    botao: tema.escuro ? botaoEscuro : primario, baixo: tema.escuro ? baixoEscuro : baixo, hero, heroPainel, heroTexto };
  return <Contexto.Provider value={{ ...tema, cores }}>{children}</Contexto.Provider>;
}
export function useTema() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('Tema indisponível.');
  return contexto;
}
