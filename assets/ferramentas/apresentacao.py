"""Fotos de apresentação dos cartões (simulação em perspectiva) e a prancha que compara os modelos."""
import math
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
import cartoes
from marca import *

W, H = 2000, 1400
PX = 24  # pixels por milímetro do cartão antes da perspectiva


def projetar(p, giro, lugar, altura, inclina=38, foco=420, escala=12.3):
    """Ponto do cartão (mm, centro em 0,0) para a tela: gira na mesa, sobe um pouco e vê de cima, inclinado."""
    g, t = math.radians(giro), math.radians(inclina)
    x = p[0]*math.cos(g) - p[1]*math.sin(g) + lugar[0]; y = p[0]*math.sin(g) + p[1]*math.cos(g) + lugar[1]
    yy = y*math.cos(t) - altura*math.sin(t); z = -y*math.sin(t) - altura*math.cos(t)
    k = foco / (foco + z)
    return W/2 + x*k*escala, H/2 + yy*k*escala


def deformar(im, cantos):
    w, h = im.size; a, b = [], []
    for (x, y), (u, v) in zip(cantos, [(0, 0), (w, 0), (w, h), (0, h)]):
        a += [[x, y, 1, 0, 0, 0, -u*x, -u*y], [0, 0, 0, x, y, 1, -v*x, -v*y]]; b += [u, v]
    return im.transform((W*2, H*2), Image.PERSPECTIVE, np.linalg.solve(np.array(a), np.array(b)), Image.BICUBIC)


def cena(lados, fundo_cor, pecas):
    """lados: (frente, verso); pecas: (lado, giro, lugar em mm, altura em mm), da mais baixa para a mais alta."""
    w, h = cartoes.L, cartoes.A
    r, g, b = (int(fundo_cor[i:i+2], 16) for i in (1, 3, 5))
    yy, xx = np.mgrid[0:H, 0:W]; luz = 1.07 - .26 * np.hypot((xx - W*.36) / W, (yy - H*.22) / H)
    ruido = np.random.default_rng(3).normal(0, 1.1, (H, W))
    tela = Image.fromarray(np.clip(np.stack([c*luz + ruido for c in (r, g, b)], 2), 0, 255).astype('uint8'))
    for lado, giro, lugar, alt in pecas:
        im = png(svg(lados[lado], (0, 0, w, h), recorte=ret(0, 0, w, h, cartoes.RAIO)), w * PX)
        def em(z, dx=0, dy=0):
            q = [projetar(p, giro, (lugar[0]+dx, lugar[1]+dy), z) for p in ((-w/2, -h/2), (w/2, -h/2), (w/2, h/2), (-w/2, h/2))]
            return [(x*2, y*2) for x, y in q]
        cheio = Image.new('RGBA', im.size); cheio.putalpha(im.getchannel('A'))
        for dx, dy, desf, forca in ((2.2 + alt*.5, 3 + alt*.7, 10 + alt*3.2, .34), (.5, .7, 3 + alt*1.2, .30)):
            m = deformar(cheio, em(0 if alt < 1 else alt*.15, dx, dy)).getchannel('A').resize((W, H), Image.LANCZOS)
            m = m.filter(ImageFilter.GaussianBlur(desf)).point(lambda v: int(v * forca))
            tela.paste((14, 10, 22), (0, 0), m)
        borda = Image.new('RGBA', im.size, (206, 200, 198, 255)); borda.putalpha(im.getchannel('A'))
        for k in range(4):  # espessura do papel
            c = deformar(borda, em(alt + k*.12)).resize((W, H), Image.LANCZOS); tela.paste(c.convert('RGB'), (0, 0), c.getchannel('A'))
        c = deformar(im, em(alt + .5)).resize((W, H), Image.LANCZOS)
        brilho = np.clip(1.05 - .13 * (xx / W + yy / H) / 1.2, 0, 1.1)[..., None]
        c2 = Image.fromarray(np.clip(np.array(c.convert('RGB')) * brilho + 5 * (1.2 - xx / W)[..., None], 0, 255).astype('uint8'))
        tela.paste(c2, (0, 0), c.getchannel('A'))
    return tela


CENAS = {
    '1-soneca': ('#6d8ef7', [(0, -14, (-20, -20), 0), (1, -14, (20, 22), 7)]),
    '2-gigante': ('#e9ded8', [(1, 12, (19, -25), 0), (0, 12, (-19, 25), 7)]),
    '3-faixa': ('#d6d2cf', [(0, -16, (-19, -20), 0), (1, -16, (20, 22), 7)]),
    '4-mesa': ('#3a54cd', [(1, 14, (21, -26), 0), (0, 14, (-19, 25), 7)]),
    '5-hexagono': ('#e4e0dd', [(0, -13, (-20, -21), 0), (1, -13, (19, 22), 7)]),
}
NOMES = {'1-soneca': 'Soneca', '2-gigante': 'Gigante', '3-faixa': 'Faixa', '4-mesa': 'Mesa', '5-hexagono': 'Hexágono'}


def comparativo(modelos=None, nomes=NOMES):
    """Os modelos, frente e verso, em tamanho real relativo, em duas colunas."""
    modelos = modelos or cartoes.MODELOS
    esc, m = 8.5, 46; lw, la = int(90*esc), int(50*esc); col = 2*lw + 24; linhas = (len(modelos) + 1) // 2
    tela = Image.new('RGB', (m*3 + col*2, m + linhas*(la + 92) + 20), '#e2dfdc')
    for i, (nome, desenhar) in enumerate(modelos.items()):
        w, h = cartoes.tamanho(nome); x, y = m + (i % 2)*(col + m), m + (i // 2)*(la + 92)
        rot = png(svg([(texto(f'{i+1}. {nomes[nome]}', 0, 22, 25, 'space-grotesk-latin-700')[0], 'tinta')], (0, 0, 400, 32)), 400)
        tela.paste(rot, (x, y), rot); y += 42
        for c in desenhar():
            im = png(svg(c, (0, 0, w, h), recorte=ret(0, 0, w, h, cartoes.RAIO)), w*esc); tela.paste(im, (x, y), im); x += im.width + 24
    return tela


def gerar(cenas=CENAS, modelos=None, nomes=NOMES, raiz='cartao-de-visitas'):
    modelos = modelos or cartoes.MODELOS
    for nome, (cor, pecas) in cenas.items():
        im = cena(modelos[nome](), cor, pecas); p = ASSETS / raiz / nome / 'apresentacao.jpg'; p.parent.mkdir(parents=True, exist_ok=True); im.save(p, quality=88, optimize=True)
    comparativo(modelos, nomes).save(ASSETS / raiz / 'comparativo.png', optimize=True)


if __name__ == '__main__':
    gerar()
