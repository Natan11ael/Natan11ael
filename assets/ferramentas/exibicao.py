"""Vídeo de exibição dos cartões: cada modelo entra girando, mostra a frente, vira, mostra o verso e sai.
No fim, todos os modelos aparecem juntos com a logo e o endereço do site.

Precisa do ffmpeg instalado. Sem som.
"""
import math
import subprocess
import numpy as np
from PIL import Image, ImageFilter
import apresentacao, cartoes, logos, marca_k, pacote2, pacote3
from marca import *

FPS = 30
W, H = 1920, 1080
PXMM = 9.4          # pixels por milímetro do cartão parado no centro
DIST = 620.0        # distância da câmera, em mm
FONTE = 11.5        # pixels por milímetro da imagem de cada lado: perto do tamanho na tela, para o QR code não tremer
MARGEM = 4          # borda transparente em volta, para o contorno sair liso
T, PASSO = 3.1, 2.8  # duração de cada cartão e intervalo entre o começo de um e o do próximo
FIM = 3.8
ESPESSURA = .45     # papel, em mm


def suave(t): t = max(0., min(1., t)); return t * t * (3 - 2 * t)
def sai(t): t = max(0., min(1., t)); return 1 - (1 - t) ** 3
def entra(t): t = max(0., min(1., t)); return t ** 3
def vai_e_volta(t): t = max(0., min(1., t)); return 4 * t ** 3 if t < .5 else 1 - (-2 * t + 2) ** 3 / 2
def mistura(a, b, k): return a + (b - a) * k


def estado(u):
    """Posição (mm), giros (graus) do cartão u segundos depois de entrar."""
    ent, fr, vir, vs = .62, 1.45, 2.05, 2.72
    y = -4 + 2.4 * math.sin(2 * math.pi * u / 2.6); x = z = 0
    if u < ent:
        k = sai(u / ent); x, z, giro = mistura(175, 0, k), mistura(140, 0, k), mistura(-78, -20, k)
    elif u < fr:
        giro = mistura(-20, -6, suave((u - ent) / (fr - ent)))
    elif u < vir:
        k = vai_e_volta((u - fr) / (vir - fr)); giro = mistura(-6, 174, k); z = -55 * math.sin(math.pi * k)
    elif u < vs:
        giro = mistura(174, 186, suave((u - vir) / (vs - vir)))
    else:
        k = entra((u - vs) / (T - vs)); x, z, giro = mistura(0, -175, k), mistura(0, 140, k), mistura(186, 255, k)
    return (x, y, z), giro, 9 + 3 * math.sin(2 * math.pi * u / 3.1), -2.5 + 1.5 * math.sin(2 * math.pi * u / 2.2)


def girar(p, giro, inclina, rola):
    x, y, z = p
    c, s = math.cos(math.radians(rola)), math.sin(math.radians(rola)); x, y = x * c - y * s, x * s + y * c
    c, s = math.cos(math.radians(giro)), math.sin(math.radians(giro)); x, z = x * c + z * s, -x * s + z * c
    c, s = math.cos(math.radians(inclina)), math.sin(math.radians(inclina)); y, z = y * c - z * s, y * s + z * c
    return x, y, z


def tela_de(p, cx=W / 2, cy=H / 2 - 30, esc=PXMM):
    k = DIST / (DIST + p[2]); return cx + p[0] * k * esc, cy + p[1] * k * esc


def homografia(destino, origem):
    a, b = [], []
    for (x, y), (u, v) in zip(destino, origem):
        a += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; b += [u, v]
    return np.linalg.solve(np.array(a, float), np.array(b, float))


def colar(tela, im, cantos, origem):
    """Deforma im (RGBA) para os quatro cantos na tela."""
    xs, ys = [c[0] for c in cantos], [c[1] for c in cantos]
    x0, y0 = max(0, int(min(xs)) - 2), max(0, int(min(ys)) - 2)
    x1, y1 = min(tela.width, int(max(xs)) + 3), min(tela.height, int(max(ys)) + 3)
    if x1 <= x0 or y1 <= y0:
        return
    d = [(x - x0, y - y0) for x, y in cantos]
    try:
        h = homografia(d, origem)
    except np.linalg.LinAlgError:
        return
    p = im.transform((x1 - x0, y1 - y0), Image.PERSPECTIVE, h, Image.BICUBIC)
    tela.paste(p.convert('RGB'), (x0, y0), p.getchannel('A'))


def fundo_da_cena():
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    base = np.array([10, 5, 4], float); luz = np.array([24, 19, 19], float)
    r = np.hypot((xx - W / 2) / W, (yy - H * .45) / H)
    im = base + (luz - base) * np.clip(1 - r * 1.7, 0, 1)[..., None] ** 1.6
    az = np.array([int(CORES['azul'][0][i:i + 2], 16) for i in (1, 3, 5)], float)
    brilho = np.exp(-(((xx - W / 2) / (W * .26)) ** 2 + ((yy - H * .46) / (H * .3)) ** 2))[..., None] * .085
    im = im * (1 - brilho) + az * brilho
    grade = ((xx % 64 < 1) | (yy % 64 < 1))[..., None] * .022  # a grade quase invisível do site
    im = im * (1 - grade) + np.array([246, 236, 230]) * grade
    im += np.random.default_rng(5).normal(0, .9, (H, W, 1))
    return Image.fromarray(np.clip(im, 0, 255).astype('uint8'))


def rotulo(t, px, cor, fonte='space-grotesk-latin-700', entre=0):
    s, larg = texto(t, 0, px, px, fonte, entre); a, b, c, d = limites(s)
    return png(svg([(s, cor)], (a - 2, b - 2, c - a + 4, d - b + 4)), int(c - a + 4))


def lados_em_imagem(desenhar):
    w, h = cartoes.L, cartoes.A; r = []
    for c in desenhar():
        im = png(svg(c, (0, 0, w, h), recorte=ret(0, 0, w, h, cartoes.RAIO)), w * FONTE)
        f = Image.new('RGBA', (im.width + 2 * MARGEM, im.height + 2 * MARGEM), (0, 0, 0, 0)); f.paste(im, (MARGEM, MARGEM)); r.append(f)
    return r


def com_luz(im, giro):
    """Brilho que corre pela superfície conforme o cartão gira, e um pouco de sombra quando ele vira de lado."""
    w, h = im.size; yy, xx = np.mgrid[0:h:4, 0:w:4]; u = (xx / w) * .85 + (yy / h) * .3
    centro = .55 - 1.5 * math.sin(math.radians(giro)); faixa = np.exp(-((u - centro) / .16) ** 2) * .13
    faixa = Image.fromarray((faixa * 255).astype('uint8')).resize((w, h), Image.BILINEAR)
    escuro = .8 + .2 * abs(math.cos(math.radians(giro)))
    rgb = im.convert('RGB').point(lambda v: int(v * escuro)); rgb.paste((255, 255, 255), (0, 0), faixa)
    r = rgb.convert('RGBA'); r.putalpha(im.getchannel('A')); return r


def _geometria(u):
    pos, giro, inclina, rola = estado(u)
    w, h = cartoes.L, cartoes.A
    def cantos(dz=0):
        r = []
        for x, y in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)):
            p = girar((x, y, dz), giro, inclina, rola); r.append(tela_de((p[0] + pos[0], p[1] + pos[1], p[2] + pos[2])))
        return r
    return cantos, giro, girar((0, 0, -1), giro, inclina, rola)[2] < 0


def sombra_do_cartao(sombra, u):
    """Sombra no chão, achatada; desenhada em 1/4 do tamanho e desfocada depois."""
    from PIL import ImageDraw
    cs = _geometria(u)[0](); cy = sum(c[1] for c in cs) / 4
    ImageDraw.Draw(sombra).polygon([(((c[0] - W / 2) * 1.04 + W / 2 + 18) / 4, (H * .83 + (c[1] - cy) * .2) / 4) for c in cs], fill=150)


def desenhar_cartao(tela, imgs, u):
    cantos, giro, frente = _geometria(u)
    im = imgs[0] if frente else imgs[1]; a, b = MARGEM, im.width - MARGEM; c, d = MARGEM, im.height - MARGEM
    origem = [(a, c), (b, c), (b, d), (a, d)] if frente else [(b, c), (a, c), (a, d), (b, d)]  # o verso não fica espelhado
    borda = Image.new('RGBA', im.size, (214, 208, 204, 255)); borda.putalpha(im.getchannel('A'))
    colar(tela, borda, cantos((1 if frente else -1) * ESPESSURA), origem)  # espessura do papel, aparece quando ele gira
    colar(tela, com_luz(im, giro if frente else giro - 180), cantos(), origem)


def imagem_logo(camadas, largura):
    a, b, x, y = limites(*[s for s, _ in camadas]); return png(svg(camadas, (a, b, x - a, y - b)), largura)


def esmaecer(im, a):
    c = im.copy(); c.putalpha(c.getchannel('A').point(lambda v: int(v * a))); return c


def preparar(modelos, nomes, montar=logos.montar, largura_logo=230):
    n = len(modelos); cols = 3 if n > 4 else 2; cw = 360 if cols == 3 else 400
    imgs = [lados_em_imagem(f) for f in modelos.values()]
    return dict(n=n, fundo=fundo_da_cena(), imgs=imgs, cols=cols, cw=cw, ch=int(cw * 50 / 90), linhas=math.ceil(n / cols),
                titulos=[rotulo(nomes[k], 46, 'creme') for k in modelos],
                lado={True: rotulo('frente', 26, 'areia', 'space-grotesk-latin-500'), False: rotulo('verso', 26, 'areia', 'space-grotesk-latin-500')},
                canto=imagem_logo(montar('sem-softwares', 'fundo-escuro'), largura_logo),
                logo=imagem_logo(montar('com-softwares', 'fundo-escuro'), 520),
                site=rotulo(DADOS['site'], 30, 'areia', 'space-grotesk-latin-500'),
                mini=[im[0].resize((cw, int(cw * 50 / 90)), Image.LANCZOS) for im in imgs],
                total=.5 + (n - 1) * PASSO + T + FIM, fim=.5 + (n - 1) * PASSO + T - .2)


def quadro(c, t):
    n = c['n']; ativos = [(k, t - (.5 + k * PASSO)) for k in range(n) if 0 <= t - (.5 + k * PASSO) < T]
    tela = c['fundo'].copy()
    if ativos:
        sombra = Image.new('L', (W // 4, H // 4))
        for k, u in ativos:
            sombra_do_cartao(sombra, u)
        tela.paste((3, 2, 6), (0, 0), sombra.filter(ImageFilter.GaussianBlur(9)).resize((W, H), Image.BILINEAR).point(lambda v: int(v * .55)))
        for k, u in ativos:
            desenhar_cartao(tela, c['imgs'][k], u)
    a = suave(t / .5) * (1 - suave((t - c['fim']) / .4))
    if a > 0:
        im = esmaecer(c['canto'], a); tela.paste(im, (96, 72), im)
    for k, u in ativos:  # nome do modelo e o lado que aparece
        a = suave((u - .45) / .3) * (1 - suave((u - 2.62) / .3))
        if a > 0:
            dy = int(12 * (1 - a))
            for im, y in ((c['titulos'][k], H - 150), (c['lado'][_geometria(u)[2]], H - 92)):
                im = esmaecer(im, a); tela.paste(im, (96, y + dy), im)
    if t >= c['fim']:  # todos os modelos juntos, com a logo e o site
        u = t - c['fim']; cols, cw, ch, gap, linhas = c['cols'], c['cw'], c['ch'], 36, c['linhas']
        y = (H - (c['logo'].height + 56 + linhas * ch + (linhas - 1) * gap + 50 + c['site'].height)) // 2
        a = suave(u / .6); im = esmaecer(c['logo'], a); tela.paste(im, ((W - im.width) // 2, y + int(16 * (1 - a))), im)
        y += c['logo'].height + 56
        for j, mi in enumerate(c['mini']):
            a = suave((u - .25 - j * .12) / .45)
            if a <= 0:
                continue
            lin, col = divmod(j, cols); nesta = min(cols, n - lin * cols)
            x = (W - (nesta * cw + (nesta - 1) * gap)) // 2 + col * (cw + gap); yy = y + lin * (ch + gap) + int(30 * (1 - a))
            sm = Image.new('L', (cw + 80, ch + 80)); sm.paste(int(120 * a), (40, 52, 40 + cw, 52 + ch))
            tela.paste((3, 2, 6), (x - 40, yy - 40), sm.filter(ImageFilter.GaussianBlur(16)))
            im = esmaecer(mi, a); tela.paste(im, (x, yy), im)
        y += linhas * ch + (linhas - 1) * gap + 50
        im = esmaecer(c['site'], suave((u - .9) / .5)); tela.paste(im, ((W - im.width) // 2, y), im)
    return tela


def video(saida, modelos, nomes, montar=logos.montar):
    p = ASSETS / saida; p.parent.mkdir(parents=True, exist_ok=True); c = preparar(modelos, nomes, montar)
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                           '-colorspace', 'bt709', '-vf', 'scale=out_color_matrix=bt709', '-movflags', '+faststart', str(p)], stdin=subprocess.PIPE)
    for i in range(int(c['total'] * FPS)):
        ff.stdin.write(quadro(c, i / FPS).tobytes())
    ff.stdin.close()
    if ff.wait():
        raise SystemExit(f'o ffmpeg falhou em {saida}')
    capa_do_video(p, c['total'] - .2)  # todos os cartões juntos


def gerar():
    video('audiovisual/exibicao-dos-cartoes.mp4', cartoes.MODELOS, apresentacao.NOMES)
    video(f'{pacote2.PASTA}/audiovisual/exibicao-dos-cartoes.mp4', pacote2.MODELOS, pacote2.NOMES)
    video(f'{pacote3.PASTA}/audiovisual/exibicao-dos-cartoes.mp4', pacote3.MODELOS, pacote3.NOMES, marca_k.montar)


if __name__ == '__main__':
    gerar()
