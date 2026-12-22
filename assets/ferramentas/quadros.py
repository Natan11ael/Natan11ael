"""Quadros que apresentam a logo na galeria do site: poucas peças, grandes, em 1600 x 1000."""
import gatos, logos
from marca import *

L, A = 1600, 1000
POSES = {'dormindo': lambda: gatos.dormindo(), 'atento': lambda: list(gatos.atento()),
         'espiando': lambda: list(gatos.espiando(True, 10)), 'sentado': lambda: gatos.sentado()}
# prédios de cada lado do letreiro: (largura, altura)
ESQUERDA = [(90, 150), (120, 250), (70, 120), (110, 200)]
DIREITA = [(100, 220), (80, 130), (130, 270), (80, 170)]


def _formas(pose):
    r = POSES[pose]()
    return r if isinstance(r[0][0], list) else [r]


def _gravar(nome, camadas):
    gravar(f'logo/quadro-{nome}.png', png(svg(camadas, (0, 0, L, A)), L).convert('RGB'))


def telhado():
    """A logo como um letreiro no alto de um prédio, contra a lua."""
    y = 760; x0, x1 = 390, 1210
    c = [(ret(0, 0, L, A), ('noite', 'profundo', 0, 0, 0, A)), (ret(L / 2 - 470, 120, 940, 940, 470), 'creme')]
    for predios, x in ((ESQUERDA, 0), (DIREITA, x1)):
        for w, h in predios:
            c.append((ret(x, A - h - 40, w + 1, h + 40), 'noite'))
            for k in range(3):  # poucas janelas acesas
                if (w + h + k * 37) % 3 == 0: c.append((ret(x + 22 + k * 24, A - h + 10 + k * 34, 13, 19), 'azul'))
            x += w
    c.append((ret(x0 - 16, y, x1 - x0 + 32, 18), 'carvao')); c.append((ret(x0, y + 17, x1 - x0, A - y), 'noite'))
    for i, j, cor in ((1, 0, 'azul'), (4, 0, 'carvao'), (6, 1, 'azul'), (2, 1, 'carvao'), (7, 0, 'carvao'), (0, 1, 'carvao'), (3, 1, 'azul'), (5, 0, 'carvao')):
        c.append((ret(x0 + 60 + i * 92, y + 60 + j * 88, 34, 52), cor))
    logo_ = encaixar(logos.montar('sem-softwares', 'fundo-claro'), L / 2, 0, largura=700, ancora='meio')
    base = limites(*[s for s, _ in logo_])[3]
    for x in (520, 800, 1080): c.append((ret(x - 5, y - 130, 10, 132), 'noite'))
    _gravar('telhado', c + transformar(logo_, 0, y - 40 - base))


def poses():
    """Quatro fundos, quatro poses."""
    c = []
    for i, (pose, tema) in enumerate((('dormindo', 'fundo-claro'), ('atento', 'fundo-escuro'), ('sentado', 'fundo-azul'), ('espiando', 'fundo-indigo'))):
        x, y = i % 2 * L / 2, i // 2 * A / 2
        d = encaixar(logos.montar('com-softwares', tema, pose), x + L / 4, 0, largura=470, ancora='meio'); a = limites(*[s for s, _ in d])
        c += [(ret(x, y, L / 2, A / 2), logos.TEMAS[tema][5])] + transformar(d, 0, y + (A / 2 - a[3] + a[1]) / 2 - a[1])
    _gravar('quatro-poses', c)


def estampa():
    """As poses repetidas, como em papel de embrulho ou fundo de tela."""
    c = [(ret(0, 0, L, A), 'indigo')]; ordem = list(POSES)
    for j in range(5):
        for i in range(-1, 6):
            formas = _formas(ordem[(i + j * 2) % 4]); a = limites(*formas); e = .52
            x = 160 + i * 300 + (150 if j % 2 else 0); y = 170 + j * 190
            c += [(mover(f, x - (a[0] + a[2]) / 2 * e, y - a[3] * e, e), 'creme' if (i, j) == (3, 2) else 'profundo' if (i + j) % 2 else 'azul') for f in formas]
    _gravar('estampa', c)


def simbolos():
    """O estudo do gato no K, um símbolo por faixa."""
    from PIL import Image
    tela = Image.new('RGB', (L, A)); w = L // 4
    for i, (tipo, tema) in enumerate((('k-espiando', 'fundo-escuro'), ('k-sentado', 'fundo-azul'), ('k-dormindo', 'fundo-claro'), ('monograma', 'fundo-indigo'))):
        im = Image.open(next((ASSETS / f'logo/gato-no-k/{tipo}').glob(f'*{tema}.png'))).convert('RGBA'); im.thumbnail((250, 420), Image.LANCZOS)
        tela.paste(CORES[logos.TEMAS[tema][5]][0], (i * w, 0, (i + 1) * w, A)); tela.paste(im, (i * w + (w - im.width) // 2, 660 - im.height), im)
    gravar('logo/quadro-simbolos.png', tela)


def gerar():
    telhado(); poses(); estampa(); simbolos()
