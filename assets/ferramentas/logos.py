"""Gera todas as versões da logo: com e sem Softwares, símbolo e gato, para cada fundo."""
import gatos
from marca import *

# fundo: (letras, gato, degradê de, degradê até, "Softwares", cor do fundo)
TEMAS = {
    'fundo-claro':  ('noite', 'gato', 'indigo', 'azul', 'indigo', 'papel'),
    'fundo-escuro': ('creme', 'nevoa', 'indigo', 'azul', 'azul', 'noite'),
    'fundo-azul':   ('noite', 'noite', 'creme', 'creme', 'noite', 'azul'),
    'fundo-indigo': ('papel', 'papel', 'noite', 'noite', 'nevoa', 'indigo'),
    'uma-cor-preta': ('preto', 'preto', None, None, 'preto', 'papel'),
    'uma-cor-branca': ('branco', 'branco', None, None, 'branco', 'noite'),
}
LS = 'league-spartan-latin-700'


TIPOS = ('sem-softwares', 'com-softwares', 'horizontal', 'simbolo')
POSES = ('dormindo', 'atento', 'sentado', 'espiando')


def montar(tipo, tema, pose='dormindo'):
    letras, gato, g1, g2, soft, fundo = TEMAS[tema]
    sombra = g1 is not None
    r = logo(letras, gato, g1, g2, partes=() if tipo == 'simbolo' else ('KATTEC',), sombra=sombra)
    if pose != 'dormindo':  # troca o gato: o que fica atrás entra antes dos T, o resto vai por cima
        r.pop(); atras, frente = gato_na_mesa(pose, gato, fundo); r[-1:-1] = atras; r += frente
    if tipo == 'simbolo':
        return r
    return r + softwares(tipo, soft)


def softwares(tipo, cor, x=1640):
    if tipo == 'com-softwares':  # embaixo, na largura exata da palavra KATTEC
        return [(palavra('SOFTWARES', 130, 1548.9, 1196, 96), cor)]
    if tipo == 'horizontal':  # ao lado, em duas linhas com a altura das letras
        return [(palavra('SOFT', x, None, 704.2 + 122, 122), cor), (palavra('WARES', x, None, 983.2, 122), cor)]
    return []


def gato_na_mesa(pose, cor, fundo):
    """As outras poses em cima dos dois T. Devolve (o que fica atrás das letras, o que fica na frente)."""
    if pose == 'atento':
        return [], [(mover(f, 849, gatos.BASE), cor) for f in gatos.atento()]
    if pose == 'sentado':
        return [], [(mover(f, 857.4, gatos.BASE, .92), cor) for f in gatos.sentado()]
    # espiando: a cabeça sai de trás dos T e uma pata fica em cima de cada T, com um respiro na cor do fundo
    s, x, y = 1.21, 857.4, 832.16; frente = []
    for p in (-98, 98):
        frente += [(mover(gatos.pata(p, 16, folga=6), x, y, s), fundo), (mover(gatos.pata(p, 16), x, y, s), cor)]
    return [(mover(gatos.cabeca(0, -26, True, base=26), x, y, s), cor)], frente


def palavra(t, x0, x1, base, altura):
    """Letras com a altura pedida; com x1, o espaço entre elas fecha a largura exata."""
    m = limites(texto('E', 0, 0, 100, LS)[0]); corpo = 100 * altura / (m[3] - m[1])
    tr = .05
    if x1:
        for _ in range(30):
            a, _, b, _ = limites(texto(t, 0, 0, corpo, LS, tr)[0]); tr += (x1 - x0 - (b - a)) / corpo / (len(t) - 1)
    s = texto(t, 0, base, corpo, LS, tr)[0]
    return mover(s, x0 - limites(s)[0])


def gravar_logos(pasta, montar_, tipos=TIPOS, temas=TEMAS, nome='kattec-{tipo}-{tema}'):
    """Grava SVG e PNG de cada tipo em cada fundo; montar_(tipo, tema) devolve as camadas."""
    for tipo in tipos:
        for tema in temas:
            c = montar_(tipo, tema); a, b, x, y = limites(*[s for s, _ in c])
            s = svg(c, (a, b, x - a, y - b)); n = f'{pasta}/{tipo}/' + nome.format(tipo=tipo, tema=tema)
            gravar(n + '.svg', s); gravar(n + '.png', png(s, 1200 if 'simbolo' in tipo or 'monograma' in tipo else 2400))


def gerar():
    gravar_logos('logo', montar)
    c = logo('preto', 'grafite', 'vermelho', 'laranja'); a, b, x, y = limites(*[s for s, _ in c])
    gravar('logo/original/kattec-original.svg', svg(c, (a, b, x - a, y - b)))
    for nome, fundo, tema in (('escuro', 'noite', 'fundo-escuro'), ('azul', 'azul', 'fundo-azul'), ('claro', 'papel', 'fundo-claro')):
        # o símbolo cabe no círculo que as redes sociais recortam
        c = [(ret(0, 0, 1080, 1080), fundo)] + encaixar(montar('simbolo', tema), 540, 225, largura=590, ancora='meio')
        gravar(f'redes-sociais/foto-de-perfil-{nome}.png', png(svg(c, (0, 0, 1080, 1080)), 1080))
    e = 820 / 500.7
    c = [(ret(0, 0, 1584, 396), 'azul'), (mover(gatos.dormindo(), 1030, 432, e), 'noite')]
    c += encaixar(montar('com-softwares', 'fundo-azul'), 250, 56, largura=330)
    gravar('redes-sociais/capa-linkedin.png', png(svg(c, (0, 0, 1584, 396)), 1584))
    poses = {'dormindo': [gatos.dormindo()], 'atento': gatos.atento(), 'espiando': gatos.espiando(), 'sentado': gatos.sentado()}
    for pose, formas in poses.items():
        for tema, cor in (('fundo-claro', 'gato'), ('fundo-escuro', 'nevoa')):
            a, b, x, y = limites(*formas)
            s = svg([(f, cor) for f in formas], (a, b, x - a, y - b), titulo=f'Gato da Kattec, {pose}'); nome = f'logo/gato/gato-{pose}-{tema}'
            gravar(nome + '.svg', s); gravar(nome + '.png', png(s, 1200))
    visao_geral()



def visao_geral():
    """Uma prancha com todas as versões, montada com os próprios arquivos gerados."""
    from PIL import Image
    temas = ['fundo-claro', 'fundo-escuro', 'fundo-azul', 'fundo-indigo', 'uma-cor-preta', 'uma-cor-branca']
    tipos = [('sem-softwares', .74), ('com-softwares', .74), ('horizontal', .84), ('simbolo', .42)]
    cw, ch = 520, 300; tela = Image.new('RGB', (cw * len(temas), ch * len(tipos) + 360))
    for i, tema in enumerate(temas):
        for j, (tipo, f) in enumerate(tipos):
            fundo = Image.new('RGB', (cw, ch), CORES[TEMAS[tema][5]][0])
            im = Image.open(ASSETS / f'logo/{tipo}/kattec-{tipo}-{tema}.png'); im.thumbnail((int(cw * f), int(ch * .62)))
            fundo.paste(im, ((cw - im.width) // 2, (ch - im.height) // 2), im); tela.paste(fundo, (i * cw, j * ch))
    y = ch * len(tipos); faixa = Image.new('RGB', (tela.width, 360), CORES['papel'][0])
    for k, pose in enumerate(('dormindo', 'atento', 'espiando', 'sentado')):
        im = Image.open(ASSETS / f'logo/gato/gato-{pose}-fundo-claro.png'); im.thumbnail((520, 230))
        faixa.paste(im, (k * tela.width // 4 + (tela.width // 4 - im.width) // 2, 300 - im.height), im)
    tela.paste(faixa, (0, y)); gravar('logo/visao-geral.png', tela)


if __name__ == '__main__':
    gerar(); visao_geral()
