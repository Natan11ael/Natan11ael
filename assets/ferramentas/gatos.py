"""O gato da Kattec: a pose original (dormindo) e variações desenhadas a partir dela."""
from marca import FORMAS, mover, ret, sem_bigode

# Coordenadas na escala da logo original, com a base (onde o gato se apoia) em y = 0.
BASE = 814.4


def cabeca(cx, cy, olhos=False, base=54):
    """Cabeça de frente, com as orelhas do gato original. base < 54 corta a cabeça reta embaixo."""
    e = [(-60, -22), (-60.5, -44, -59, -62, -54.5, -76), (-53, -81, -49, -82, -45.5, -78.5), (-35, -68.5, -24, -59, -15, -50.5),
         (-5, -52.5, 5, -52.5, 15, -50.5)]
    s = [['M', *e[0]]] + [['C', *q] for q in e[1:]]
    s += [['C', 24, -59, 35, -68.5, 45.5, -78.5], ['C', 49, -82, 53, -81, 54.5, -76], ['C', 59, -62, 60.5, -44, 60, -22]]
    if base >= 54:
        s += [['C', 64, -14, 66, -5, 66, 4], ['C', 66, 34, 37, 54, 0, 54], ['C', -37, 54, -66, 34, -66, 4], ['C', -66, -5, -64, -14, -60, -22]]
    else:
        s += [['C', 64.5, -13, 66, -4, 66, base], ['L', -66, base], ['C', -66, -4, -64.5, -13, -60, -22]]
    if olhos:
        for x in (-27, 27):  # olhos vazados e sonolentos: aparece a cor do fundo
            s += [['M', x - 13, -5], ['L', x + 13, -5], ['C', x + 12, 11, x - 12, 11, x - 13, -5]]
    return mover(s, cx, cy)


def dormindo(bigode=False):
    return mover(FORMAS['gato'] if bigode else sem_bigode(FORMAS['gato']), -849, -BASE)


def atento():
    """O mesmo corpo e a mesma cauda; só a cabeça se levanta."""
    g = FORMAS['gato']
    i = next(i for i, q in enumerate(g) if q[0] == 'L' and q[1:] == [1066, 814.4])
    corpo = [['M', 974.4, 711.7], ['C', 940.5, 689.5, 901, 678.9, 861, 678.9], ['C', 832, 678.9, 806, 683, 782, 690],
             ['C', 770, 694, 758, 688, 752, 676], ['L', 655, 690], ['C', 650, 716, 645, 748, 640, 780.4],
             ['C', 612, 782, 598.7, 788, 598.7, 797.6], ['C', 598.7, 808, 610, 814.4, 628, 814.4]] + g[i:]
    return mover(corpo, -849, -BASE), mover(cabeca(704, 652), -849, -BASE)


def espiando(olhos=True, queda=32):
    """Só a cabeça e as patas, para apoiar em qualquer borda (y = 0). queda: quanto as patas descem da borda."""
    return [cabeca(0, -26, olhos, base=26)] + [pata(x, queda=queda) for x in (-98, 98)]


def pata(x, queda=32, folga=0):
    """Pata da frente apoiada na borda y = 0. Com folga, só o contorno de respiro, um pouco maior, na cor do fundo."""
    f = folga; h = 22 + queda
    p = ret(x - 22 - f, -22 - f, 44 + 2*f, h + 2*f, min(21, h / 2) + f)
    if not f:
        for d in (-7.5, 7.5):  # dedos
            if queda >= 12: p = p + ret(x + d - 1.6, queda - 19, 3.2, 16, 1.6)
    return p


def sentado():
    """De costas, com a cauda do original ao lado."""
    corpo = [['M', -40, -190], ['C', -56, -160, -86, -112, -86, -58], ['C', -86, -20, -66, 0, -38, 0], ['L', 44, 0],
             ['C', 68, 0, 86, -20, 86, -58], ['C', 86, -112, 56, -160, 40, -190]]
    return corpo, cabeca(0, -216), cauda((48, -19), (150, -10), (196, -52), (158, -104), 19, 17)


def cauda(p0, p1, p2, p3, r0, r1, n=14):
    """Traço curvo de ponta redonda: r0 e r1 são a meia largura no começo e na ponta."""
    import math
    esq, dir_ = [], []
    for i in range(n + 1):
        t = i / n; u = 1 - t; r = r0 + (r1 - r0) * t
        x, y = (u**3*p0[k] + 3*u*u*t*p1[k] + 3*u*t*t*p2[k] + t**3*p3[k] for k in (0, 1))
        dx, dy = (3*u*u*(p1[k]-p0[k]) + 6*u*t*(p2[k]-p1[k]) + 3*t*t*(p3[k]-p2[k]) for k in (0, 1))
        d = math.hypot(dx, dy); nx, ny = -dy/d*r, dx/d*r
        esq.append((x + nx, y + ny)); dir_.append((x - nx, y - ny))

    def suave(p):  # Catmull-Rom convertido em Bézier
        q = [p[0]] + p + [p[-1]]
        return [['C', b[0]+(c[0]-a[0])/6, b[1]+(c[1]-a[1])/6, c[0]-(e[0]-b[0])/6, c[1]-(e[1]-b[1])/6, *c]
                for a, b, c, e in zip(q, q[1:], q[2:], q[3:])]
    fx, fy = dx/d*r1*1.333, dy/d*r1*1.333
    a, b = esq[-1], dir_[-1]
    return [['M', *esq[0]]] + suave(esq) + [['C', a[0]+fx, a[1]+fy, b[0]+fx, b[1]+fy, *b]] + suave(dir_[::-1])
