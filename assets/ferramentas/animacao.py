"""Logo animada: o gato cai em cima dos dois T, que afundam com o peso, e dorme balançando a cauda.

Precisa do ffmpeg instalado. Sem som.
"""
import math
import subprocess
import logos
from marca import *

FPS, DURACAO = 30, 7.0
QUEDA, IMPACTO, NOME = .75, 1.15, 1.75  # segundos: começa a cair, toca os T, entra "Softwares"


def suave(t): t = max(0, min(1, t)); return t * t * (3 - 2 * t)


def gato_vivo(t, balanco=1, sopro=1):
    """Cauda que balança (a ponta atrasa em relação à base) e costas que respiram."""
    g = FORMAS['gato']; n = next(i for i, q in enumerate(g) if q[0] == 'C' and q[-2:] == [997, 733.5]); r = []
    sopro = sopro * 3.2 * math.sin(2 * math.pi * t / 3.5)
    for i, q in enumerate(g):
        p = []
        for x, y in zip(q[1::2], q[2::2]):
            if i > n:
                s = max(0, (730 - y) / 168)
                a = balanco * math.radians(17) * s ** .9 * math.sin(2 * math.pi * t / 1.75 - 1.5 * s)
                dx, dy = x - 985, y - 730; x, y = 985 + dx*math.cos(a) - dy*math.sin(a), 730 + dx*math.sin(a) + dy*math.cos(a)
            elif 690 < x < 975 and y < 720:
                y -= sopro * math.sin(math.pi * (x - 690) / 285) ** 2
            p += [x, y]
        r.append([q[0]] + p)
    return r


def quadro(t, tema):
    letras, cor_gato, g1, g2, soft, _ = logos.TEMAS[tema]; F = FORMAS; c = []
    entra = suave(t / .55); sombra = suave((t - .15) / .5)
    # os T começam com a altura das outras letras e afundam com o gato, com uma pequena mola
    u = t - IMPACTO
    peso = 0 if u <= 0 else 1 - math.exp(-7.5 * u) * math.cos(17 * u)
    topo, pe = 704.16 + 128 * peso, 983.17 + 33 * peso
    def amassa(s): return [[q[0]] + [v if i % 2 == 0 else topo + (v - 832.16) * (pe - topo) / 184.01 for i, v in enumerate(q[1:])] for q in s]
    kaec, tt = F['KA'] + F['A_vazado'] + F['E'] + F['C'], amassa(F['T1'] + F['T2'])
    sobe = 46 * (1 - entra)
    if sombra > 0:
        c.append((mover(kaec, DX*sombra, DY*sombra + sobe), (g1, g2, 107.5, 0, 1526, 0)))
        c.append((mover(tt, DXT*sombra, DY*sombra + sobe), (g1, g2, 608.4, 0, 1066.4, 0)))
    c += [(mover(kaec, 0, sobe), letras), (mover(tt, 0, sobe), letras)]
    if t >= QUEDA:
        chao = topo - 17.76
        if u < 0: base = -420 + (704.16 - 17.76 + 420) * ((t - QUEDA) / (IMPACTO - QUEDA)) ** 2; ey = 1.06
        else: base = chao; ey = 1 - .24 * math.exp(-8 * u) * math.cos(19 * u)
        ex = 1 + (1 - ey) * .5
        calma = 1 - suave((t - (DURACAO - 1.6)) / 1.1)  # termina parado, igual à logo
        g = gato_vivo(t, balanco=(suave((t - IMPACTO) / .8) if u > 0 else 0) * calma, sopro=calma)
        c.append(([[q[0]] + [849 + (v - 849)*ex if i % 2 == 0 else base + (v - 814.4)*ey for i, v in enumerate(q[1:])] for q in g], cor_gato))
    if t > NOME:
        s = logos.palavra('SOFTWARES', 130, 1548.9, 1196, 96); s = [q for q in s]
        partes, k = [], []
        for q in s:
            if q[0] == 'M' and k: partes.append(k); k = []
            k.append(q)
        partes.append(k); letras_ = []
        for p in partes:  # o miolo do O fica junto com o O
            if letras_:
                a, b, x, y = limites(p); A, B, X, Y = limites(letras_[-1])
                if a > A and x < X and b > B and y < Y: letras_[-1] = letras_[-1] + p; continue
            letras_.append(p)
        partes = letras_
        for p in partes:  # uma letra de cada vez, da esquerda para a direita; a letra sobe de trás do corte
            a, b, x, y = limites(p); v = suave((t - NOME - (a - 130) / 1419 * .55) / .3)
            if v > 0: c.append((mover(p, 0, 40 * (1 - v)), soft, v))
    return c, entra


def video(saida, tema, w, h, largura):
    cor = CORES[logos.TEMAS[tema][5]][0]; e = largura / 1441.5
    caixa = (828.2 - w/2/e, 878.5 - h/2/e, w/e, h/e)  # centro da logo completa
    p = ASSETS / 'audiovisual' / saida; p.parent.mkdir(parents=True, exist_ok=True)
    f = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
                          '-vf', 'scale=out_color_matrix=bt709', '-movflags', '+faststart', str(p)], stdin=subprocess.PIPE)
    from PIL import Image
    for i in range(int(FPS * DURACAO)):
        camadas, op = quadro(i / FPS, tema)
        s = svg([c[:2] for c in camadas], caixa)
        for c in camadas:  # letras que ainda estão aparecendo
            if len(c) == 3 and c[2] < 1:
                d = svg([c[:2]], caixa).split('<path ')[1]; s = s.replace('<path ' + d.split('/>')[0], f'<path opacity="{c[2]:.3f}" ' + d.split('/>')[0], 1)
        im = png(s, w).resize((w, h)) if op == 1 else png(s, w)
        if im.size != (w, h): im = im.resize((w, h))
        if op < 1: im.putalpha(im.getchannel('A').point(lambda v: int(v * op)))
        tela = Image.new('RGB', (w, h), cor); tela.paste(im, (0, 0), im); f.stdin.write(tela.tobytes())
    f.stdin.close()
    if f.wait(): raise SystemExit(f'o ffmpeg falhou em {saida}')
    capa_do_video(p, DURACAO - .2)  # a logo já completa


def svg_animado(saida, cor, n=28):
    """Gato dormindo em laço perfeito, para usar em páginas."""
    ciclo = 3.5; qs = [_d(gato_vivo(i / n * ciclo)) for i in range(n)] 
    qs.append(qs[0])
    gravar(f'audiovisual/{saida}', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="560 520 580 310" role="img" aria-label="Gato da Kattec dormindo">\n'
           f'<path fill="{CORES[cor][0]}" d="{qs[0]}"><animate attributeName="d" dur="{ciclo}s" repeatCount="indefinite" values="{";".join(qs)}"/></path>\n</svg>\n')


from marca import _d  # noqa: E402


def gerar():
    video('logo-animada-escura.mp4', 'fundo-escuro', 1920, 1080, 1060)
    video('logo-animada-clara.mp4', 'fundo-claro', 1920, 1080, 1060)
    video('logo-animada-quadrada.mp4', 'fundo-escuro', 1080, 1080, 800)
    svg_animado('gato-dormindo-fundo-claro.svg', 'gato'); svg_animado('gato-dormindo-fundo-escuro.svg', 'nevoa')


if __name__ == '__main__':
    gerar()
