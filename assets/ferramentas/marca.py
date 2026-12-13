"""Base da marca Kattec: formas da logo, cores, texto em curvas e saída em SVG, PNG e PDF (CMYK).

Toda forma é uma lista de segmentos ['M'|'L'|'C', x, y, ...]; todo desenho é uma lista de
(segmentos, tinta). A tinta é o nome de uma cor ou um degradê (cor1, cor2, x1, y1, x2, y2).
"""
import functools, io, json, pathlib

AQUI = pathlib.Path(__file__).parent
ASSETS = AQUI.parent
FORMAS = json.loads((AQUI / 'formas.json').read_text())
DADOS = json.loads((AQUI / 'dados.json').read_text(encoding='utf-8'))
FONTES = ASSETS / 'cores-e-fontes' / 'fontes'

# nome: (tela, impressão em C M Y K). As cores de tela são as do site (web/src/assets/css/tokens.css).
CORES = {
    'noite':    ('#0a0504', (50, 58, 40, 100)),
    'tinta':    ('#0a0504', (0, 0, 0, 100)),  # textos pequenos e QR code: uma tinta só, não borra se a máquina desalinhar
    'carvao':   ('#141010', (50, 66, 42, 86)),
    'creme':    ('#f6ece6', (2, 6, 7, 0)),
    'papel':    ('#fffcfa', (0, 0, 0, 0)),
    'areia':    ('#a8978f', (30, 36, 36, 6)),
    'terra':    ('#6b5c56', (48, 52, 52, 32)),
    # azul ultramar: sempre vivo, nunca pálido; o mais escuro é contido para não pesar
    'azul':     ('#698afd', (76, 42, 0, 0)),     # destaque principal
    'brilho':   ('#7797ff', (70, 38, 0, 0)),     # botão sob o mouse no fundo escuro
    'indigo':   ('#3a54cd', (100, 68, 0, 0)),    # destaque no fundo claro, início do degradê
    'profundo': ('#2d43a8', (100, 76, 0, 0)),    # botão sob o mouse no fundo claro
    'gato':     ('#2a292e', (70, 64, 55, 62)),  # gato no fundo claro: quase o preto das letras
    'nevoa':    ('#dcdad8', (13, 11, 12, 0)),   # gato no fundo escuro: quase o creme das letras
    # cores da primeira versão da logo
    'vermelho': ('#ff3131', (0, 90, 82, 0)),
    'laranja':  ('#ff914d', (0, 53, 74, 0)),
    'grafite':  ('#2e2f37', (74, 68, 55, 58)),
    'preto':    ('#000000', (0, 0, 0, 100)),
    'branco':   ('#ffffff', (0, 0, 0, 0)),
}


def aplicar(paleta):
    """Troca as cores de destaque: {'azul': ('#hex', (c, m, y, k)), ...}."""
    for n, v in paleta.items():
        CORES[n] = tuple(v) if isinstance(v, (list, tuple)) and len(v) == 2 and isinstance(v[0], str) else (v, CORES[n][1])


# ---------- formas ----------
def mover(s, dx=0, dy=0, escala=1, espelho=False):
    sx = -escala if espelho else escala
    return [[q[0]] + [v * (sx if i % 2 == 0 else escala) + (dx if i % 2 == 0 else dy) for i, v in enumerate(q[1:])] for q in s]


def limites(*formas):
    xs, ys = [], []
    for s in formas:
        p = None
        for q in s:
            if q[0] == 'C':  # extremos da curva, não dos pontos de controle
                for k in range(1, 9):
                    t = k / 8
                    xs.append((1-t)**3*p[0] + 3*(1-t)**2*t*q[1] + 3*(1-t)*t*t*q[3] + t**3*q[5])
                    ys.append((1-t)**3*p[1] + 3*(1-t)**2*t*q[2] + 3*(1-t)*t*t*q[4] + t**3*q[6])
            else:
                xs.append(q[1]); ys.append(q[2])
            p = q[-2:]
    return min(xs), min(ys), max(xs), max(ys)


def ret(x, y, w, h, r=0):
    """Retângulo; r é um raio ou quatro (sup. esq., sup. dir., inf. dir., inf. esq.)."""
    a, b, c, d = (r,) * 4 if isinstance(r, (int, float)) else r
    k = .5523
    s = [['M', x + a, y], ['L', x + w - b, y]]
    if b: s.append(['C', x+w-b+b*k, y, x+w, y+b-b*k, x+w, y+b])
    s.append(['L', x + w, y + h - c])
    if c: s.append(['C', x+w, y+h-c+c*k, x+w-c+c*k, y+h, x+w-c, y+h])
    s.append(['L', x + d, y + h])
    if d: s.append(['C', x+d-d*k, y+h, x, y+h-d+d*k, x, y+h-d])
    s.append(['L', x, y + a])
    if a: s.append(['C', x, y+a-a*k, x+a-a*k, y, x+a, y])
    return s


def poligono(pontos, raio=0):
    """Polígono com as pontas arredondadas."""
    if not raio:
        return [['M', *pontos[0]]] + [['L', *p] for p in pontos[1:]]
    s, n = [], len(pontos)
    for i, p in enumerate(pontos):
        def rumo(q):
            dx, dy = q[0] - p[0], q[1] - p[1]; d = (dx*dx + dy*dy) ** .5
            return p[0] + dx / d * raio, p[1] + dy / d * raio
        e, f = rumo(pontos[i-1]), rumo(pontos[(i+1) % n])
        m = lambda q: (q[0] + (p[0]-q[0])*.6, q[1] + (p[1]-q[1])*.6)
        s += [['M' if i == 0 else 'L', *e], ['C', *m(e), *m(f), *f]]
    return s


# ---------- texto ----------
@functools.lru_cache(None)
def _fonte(nome):
    import uharfbuzz as hb
    from fontTools.ttLib import TTFont
    f = TTFont(FONTES / f'{nome}-normal.woff2'); f.flavor = None
    b = io.BytesIO(); f.save(b)
    return f, f.getGlyphSet(), hb.Font(hb.Face(b.getvalue())), f['head'].unitsPerEm


@functools.lru_cache(None)
def _letra(fonte, n):
    """Contorno da letra com as partes sobrepostas unidas (senão aparecem furos)."""
    import pathops
    from fontTools.pens.basePen import BasePen

    class Caneta(BasePen):  # BasePen já converte as curvas quadráticas
        def _moveTo(self, p): r.append(['M', *p])
        def _lineTo(self, p): r.append(['L', *p])
        def _curveToOne(self, a, b, c): r.append(['C', *a, *b, *c])

    r = []; f, gs, *_ = _fonte(fonte)
    c = pathops.Path(); gs[f.getGlyphOrder()[n]].draw(c.getPen(glyphSet=gs)); c.simplify(); c.draw(Caneta(None))
    return r


def texto(t, x, y, corpo, fonte='space-grotesk-latin-500', entreletras=0, alinhar='esq'):
    """Texto já em curvas, com a linha de base em y. Devolve (segmentos, largura)."""
    import uharfbuzz as hb
    f, gs, hf, upm = _fonte(fonte); e = corpo / upm
    # tnum: algarismos de largura igual, para o "11" não grudar
    buf = hb.Buffer(); buf.add_str(t); buf.guess_segment_properties(); hb.shape(hf, buf, {'kern': True, 'liga': False, 'tnum': True})
    s, cx = [], 0
    for g, p in zip(buf.glyph_infos, buf.glyph_positions):
        if g.codepoint == 0: raise ValueError(f'a fonte não tem todas as letras de {t!r}')
        s += [[q[0]] + [(cx + p.x_offset + v) * e if i % 2 == 0 else -(v + p.y_offset) * e for i, v in enumerate(q[1:])]
              for q in _letra(fonte, g.codepoint)]
        cx += p.x_advance + entreletras * upm
    larg = (cx - entreletras * upm) * e
    return mover(s, x - {'esq': 0, 'meio': larg / 2, 'dir': larg}[alinhar], y), larg


# ---------- QR code ----------
def qr(url, x, y, lado, nivel='M'):
    """QR code em uma única forma (sem frestas entre os módulos). Devolve (segmentos, módulos por lado)."""
    import segno
    m = [[bool(v) for v in l] for l in segno.make(url, error=nivel, micro=False, boost_error=False).matrix]
    n = len(m); u = lado / n; s = []
    # contorno de cada grupo de módulos: caminha pelas arestas entre módulo escuro e claro
    esc = lambda i, j: 0 <= i < n and 0 <= j < n and m[i][j]
    prox = {}
    for i in range(n):
        for j in range(n):
            if not m[i][j]: continue
            for a, b, viz in (((j, i), (j+1, i), esc(i-1, j)), ((j+1, i), (j+1, i+1), esc(i, j+1)), ((j+1, i+1), (j, i+1), esc(i+1, j)), ((j, i+1), (j, i), esc(i, j-1))):
                if not viz: prox.setdefault(a, []).append(b)
    while prox:
        ini = next(iter(prox)); p = ini; rumo = None; c = [p]
        while True:
            ops = prox[p]
            if len(ops) > 1 and rumo:  # em cruzamentos vira à direita, para não unir módulos em diagonal
                ops.sort(key=lambda q: -(rumo[0]*(q[1]-p[1]) - rumo[1]*(q[0]-p[0])))
            q = ops.pop(0)
            if not ops: del prox[p]
            d = (q[0]-p[0], q[1]-p[1])
            if d == rumo: c[-1] = q
            else: c.append(q)
            rumo, p = d, q
            if p == ini: break
        s += [['M', x + c[0][0]*u, y + c[0][1]*u]] + [['L', x + a*u, y + b*u] for a, b in c[1:-1]]
    return s, n


# ---------- logo ----------
def sem_bigode(g):
    """Tira a ponta de bigode, que ampliada parece uma sujeira de impressão."""
    i = next(i for i, q in enumerate(g) if q[-2:] == [628, 811.1]); j = next(i for i, q in enumerate(g) if q[-2:] == [690, 814.4])
    return g[:i+1] + [['C', 648, 811.1, 664, 814.4, 690, 814.4]] + g[j+1:]


DX, DY, DXT = -22.5, 33.85, -19.6  # deslocamento da sombra medido na logo original


def logo(letras, gato, g1, g2, partes=('KATTEC',), sombra=True, bigode=True):
    """Camadas da logo, nas coordenadas da arte original (1654 x 1654). g1 e g2 são as cores do degradê."""
    F = FORMAS; r = []
    if 'KATTEC' in partes:
        kaec = F['KA'] + F['A_vazado'] + F['E'] + F['C']
        if sombra: r.append((mover(kaec, DX, DY), (g1, g2, 107.5, 0, 1526, 0)))
    tt = F['T1'] + F['T2']
    if sombra: r.append((mover(tt, DXT, DY), (g1, g2, 608.4, 0, 1066.4, 0)))
    if 'KATTEC' in partes: r.append((kaec, letras))
    r += [(tt, letras), (F['gato'] if bigode else sem_bigode(F['gato']), gato)]
    return r


def encaixar(camadas, x, y, largura=None, altura=None, ancora='esq'):
    """Leva o desenho para a posição e o tamanho pedidos; y é o topo."""
    a, b, c, d = limites(*[s for s, _ in camadas])
    e = largura / (c - a) if largura else altura / (d - b)
    x -= {'esq': 0, 'meio': (c - a) * e / 2, 'dir': (c - a) * e}[ancora]
    return transformar(camadas, x - a * e, y - b * e, e)


def transformar(camadas, dx, dy, e=1):
    t = lambda p: p if isinstance(p, str) else (p[0], p[1], p[2]*e+dx, p[3]*e+dy, p[4]*e+dx, p[5]*e+dy)
    return [(mover(s, dx, dy, e), t(p)) for s, p in camadas]


# ---------- saída ----------
def _d(s):
    r, ab = '', False
    for q in s:
        if q[0] == 'M' and ab: r += 'Z'
        ab = True
        r += q[0] + ' '.join(f'{round(v, 3):g}' for v in q[1:])
    return r + 'Z'


def svg(camadas, caixa, unidade='', titulo='Kattec Softwares', recorte=None):
    x, y, w, h = caixa; defs, corpo = {}, ''
    for s, p in camadas:
        if isinstance(p, str): tinta = CORES[p][0]
        else:
            g = f'<linearGradient id="{{}}" gradientUnits="userSpaceOnUse" x1="{p[2]:.3f}" y1="{p[3]:.3f}" x2="{p[4]:.3f}" y2="{p[5]:.3f}"><stop stop-color="{CORES[p[0]][0]}"/><stop offset="1" stop-color="{CORES[p[1]][0]}"/></linearGradient>'
            tinta = f'url(#{defs.setdefault(g, f"g{len(defs)+1}")})'
        corpo += f'<path fill="{tinta}" fill-rule="evenodd" d="{_d(s)}"/>\n'
    d = ''.join(g.format(i) for g, i in defs.items())
    if recorte: d += f'<clipPath id="corte"><path d="{_d(recorte)}"/></clipPath>'; corpo = f'<g clip-path="url(#corte)">\n{corpo}</g>\n'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w:g}{unidade}" height="{h:g}{unidade}" viewBox="{x:g} {y:g} {w:g} {h:g}" role="img" aria-label="{titulo}">\n'
            f'<title>{titulo}</title>\n' + (f'<defs>{d}</defs>\n' if d else '') + corpo + '</svg>\n')


def png(conteudo, largura):
    import resvg_py
    from PIL import Image
    return Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=conteudo, width=int(largura))))).convert('RGBA')


def gravar(caminho, conteudo):
    caminho = ASSETS / caminho; caminho.parent.mkdir(parents=True, exist_ok=True)
    if isinstance(conteudo, str): caminho.write_text(conteudo, encoding='utf-8', newline='\n')
    else: conteudo.save(caminho, optimize=True)


def capa_do_video(video, segundo):
    """Um quadro do vídeo como capa (poster) para páginas: mesmo nome, em .jpg."""
    import subprocess
    video = pathlib.Path(video)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{segundo:.2f}', '-i', str(video), '-frames:v', '1', '-q:v', '3',
                    str(video.with_suffix('.jpg'))], check=True)


def pdf(caminho, paginas, w, h, sangria, titulo):
    """PDF de impressão em CMYK, com sangria e a área de corte marcada (TrimBox). Uma página por lado."""
    from reportlab.lib.colors import CMYKColor
    from reportlab.pdfgen import canvas
    mm = 72 / 25.4; caminho = ASSETS / caminho; caminho.parent.mkdir(parents=True, exist_ok=True)
    W, H = w + 2*sangria, h + 2*sangria
    c = canvas.Canvas(str(caminho), pagesize=(W*mm, H*mm), pageCompression=1, invariant=1)
    c.setTitle(titulo); c.setAuthor('Kattec Softwares'); c.setCreator('Kattec Softwares')
    cor = lambda n: CMYKColor(*[v / 100 for v in CORES[n][1]])
    X, Y = (lambda v: (v + sangria) * mm), (lambda v: (h + sangria - v) * mm)
    for camadas in paginas:
        c.setTrimBox((sangria*mm, sangria*mm, (w+sangria)*mm, (h+sangria)*mm)); c.setBleedBox((0, 0, W*mm, H*mm))
        for s, p in camadas:
            k = c.beginPath(); aberto = False
            for q in s:
                if q[0] == 'M':
                    if aberto: k.close()
                    k.moveTo(X(q[1]), Y(q[2])); aberto = True
                elif q[0] == 'L': k.lineTo(X(q[1]), Y(q[2]))
                else: k.curveTo(X(q[1]), Y(q[2]), X(q[3]), Y(q[4]), X(q[5]), Y(q[6]))
            k.close()
            if isinstance(p, str):
                c.setFillColor(cor(p)); c.drawPath(k, stroke=0, fill=1, fillMode=0)
            else:
                c.saveState(); c.clipPath(k, stroke=0, fill=0, fillMode=0)
                c.linearGradient(X(p[2]), Y(p[3]), X(p[4]), Y(p[5]), (cor(p[0]), cor(p[1])), extend=True); c.restoreState()
        c.showPage()
    c.save()
