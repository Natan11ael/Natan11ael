"""O desenho da marca alternativa: o gato sai dos dois T e vai para o K, a inicial da Kattec.

O K é o mesmo da logo; o símbolo principal é o gato espiando por cima dele, uma pata em cada ponta.
Na palavra, os dois T voltam à altura das outras letras.
"""
import gatos, logos
from marca import *

TOPO, PE = 704.16, 983.17  # altura das letras da logo
K = poligono([(129.97, TOPO), (129.97, PE), (193.54, PE), (193.54, 864.77), (296.24, PE), (383.84, PE), (254.03, 836.5),
              (366.39, TOPO), (289.28, TOPO), (193.54, 818.22), (193.54, TOPO)])
HASTE, BRACO = 161.8, 327.8  # centro do topo da haste e do braço do K
LS = 'league-spartan-latin-700'
SIMBOLOS = ('k-espiando', 'k-sentado', 'k-dormindo', 'monograma')


def _tt():
    """Dois T da League Spartan, que é a letra da logo, na altura cheia e no lugar dos T originais."""
    m = limites(texto('E', 0, 0, 100, LS)[0]); corpo = 100 * (PE - TOPO) / (m[3] - m[1]); r = []
    for cx in (738.6, 975.4):
        t = texto('T', 0, PE, corpo, LS)[0]; a, _, b, _ = limites(t); r += mover(t, cx - (a + b) / 2)
    return r


def _sombra(formas, g1, g2, x0=107.5, x1=1526):
    return (mover(formas, DX, DY), (g1, g2, x0, 0, x1, 0))


def gato_no_k(pose, cor, fundo):
    """(atrás do K, na frente do K)."""
    if pose == 'espiando':
        s, x, y = 1.25, 241.4, TOPO + 18; frente = []
        for c in (HASTE, BRACO):  # uma pata em cada ponta do K
            frente += [(mover(gatos.pata(0, 18, folga=5), c, TOPO, .95), fundo), (mover(gatos.pata(0, 18), c, TOPO, .95), cor)]
        return [(mover(gatos.cabeca(0, -26 - 18 / s, True, base=26 + 18 / s), x, y - 18, s), cor)], frente
    if pose == 'sentado':
        return [], [(mover(f, BRACO + 6, TOPO - 10, .62), cor) for f in gatos.sentado()]
    g = gatos.dormindo(); a, _, b, _ = limites(g); e = 340 / (b - a)
    return [], [(mover(g, 256.9 - (a + b) / 2 * e, TOPO - 12, e), cor)]


def simbolo(nome, tema):
    letras, gato, g1, g2, _, fundo = logos.TEMAS[tema]
    if nome == 'monograma':  # cabeça do gato com o K vazado
        cab = gatos.cabeca(0, 0, False); e = .245; k = mover(K, -256.9 * e, -843.7 * e + 7, e)
        r = [] if g1 is None else [(mover(cab, DX * .3, DY * .3), (g1, g2, -66, 0, 66, 0)), (cab, fundo)]
        return r + [(cab + k, gato)]
    atras, frente = gato_no_k(nome[2:], gato, fundo)
    r = [] if g1 is None else [_sombra(K, g1, g2, 130, 384)]
    return r + atras + [(K, letras)] + frente


def montar(tipo, tema, pose='espiando'):
    """Mesmos tipos da logo principal; 'simbolo' é o K com o gato, e os outros símbolos têm o próprio nome."""
    if tipo in SIMBOLOS:
        return simbolo(tipo, tema)
    if tipo == 'simbolo':
        return simbolo('k-' + pose, tema)
    letras, gato, g1, g2, soft, fundo = logos.TEMAS[tema]
    resto = FORMAS['KA'] + FORMAS['A_vazado'] + _tt() + FORMAS['E'] + FORMAS['C']
    atras, frente = gato_no_k(pose, gato, fundo)
    r = [] if g1 is None else [_sombra(resto, g1, g2)]
    return r + atras + [(resto, letras)] + frente + logos.softwares(tipo, soft)
