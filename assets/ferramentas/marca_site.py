"""Logo e gato do site, nas cores para fundo escuro, e o ícone da aba, que troca de cor com o tema.

Grava em web/src/assets/img/marca/:
  logo-<id>.svg    a logo com o nome, para o cabeçalho e o rodapé
  icone-<id>.svg   quadrado, para o ícone da aba (favicon); os "placa-" vêm numa placa azul,
                   igual nos dois temas, e aparecem bem em qualquer cor de aba
  gato-<pose>.svg  só o gato, recortado justo, para usar solto na página
e web/src/_data/marcaVariantes.json com largura e altura de cada arquivo, que o HTML usa
para reservar o espaço certo antes da imagem carregar. Nas logos vai também a altura das
letras: o site dimensiona pela letra, e todas as logos ficam com o KATTEC do mesmo tamanho.

As cores são as dos temas 'fundo-claro' e 'fundo-escuro' da logo (logos.TEMAS). O respiro
em volta das patas, que nas outras peças é pintado com a cor do fundo, aqui é recorte de
verdade (máscara): a logo fica certa em qualquer fundo.
"""
import json
import gatos, logos, marca_k
from marca import *
from marca import _d

WEB = ASSETS.parent / 'web' / 'src'
PASTA = WEB / 'assets' / 'img' / 'marca'
PAPEIS = ('letras', 'gato', 'g1', 'g2', 'soft', 'fundo')
CLARO, ESCURO = (dict(zip(PAPEIS, logos.TEMAS[t])) for t in ('fundo-claro', 'fundo-escuro'))

# Um tema de mentira cujas "cores" são os próprios papéis: o SVG pinta por classe.
# Ele só existe durante gerar(): logos.TEMAS é a lista que as outras partes percorrem
# para gravar as logos, e um tema a mais ali viraria arquivos a mais.
TEMA = tuple('_' + p for p in PAPEIS)
for p in PAPEIS + ('placa', 'sobre'):
    CORES.setdefault('_' + p, ('#000000', (0, 0, 0, 0)))

LOGOS = {
    'dormindo': lambda: logos.montar('sem-softwares', 'site'),
    'dormindo-softwares': lambda: logos.montar('horizontal', 'site'),
    'atento': lambda: logos.montar('sem-softwares', 'site', 'atento'),
    'atento-softwares': lambda: logos.montar('horizontal', 'site', 'atento'),
    'sentado': lambda: logos.montar('sem-softwares', 'site', 'sentado'),
    'sentado-softwares': lambda: logos.montar('horizontal', 'site', 'sentado'),
    'espiando': lambda: logos.montar('sem-softwares', 'site', 'espiando'),
    'espiando-softwares': lambda: logos.montar('horizontal', 'site', 'espiando'),
    'k': lambda: marca_k.montar('sem-softwares', 'site'),
    'k-softwares': lambda: marca_k.montar('horizontal', 'site'),
}
GATOS = {
    'dormindo': lambda: [gatos.dormindo()],
    'atento': gatos.atento,
    'espiando': gatos.espiando,
    'sentado': gatos.sentado,
}
LETRAS = round(983.17 - 704.16, 2)  # do topo ao pé das letras, igual em todas as logos
# Cores que não mudam com o tema: a placa azul do ícone e o que vai em cima dela
FIXAS = {'placa': 'azul', 'sobre': 'noite'}


def placa(formas):
    """O desenho escuro, centralizado numa placa azul quadrada (cantos retos, como o site)."""
    a, b, c, d = limites(*formas); lado = max(c - a, d - b) * 1.36; cx, cy = (a + c) / 2, (b + d) / 2
    return [(ret(cx - lado / 2, cy - lado / 2, lado, lado), '_placa')] + [(f, '_sobre') for f in formas]


ICONES = {
    **{f'gato-{pose}': (lambda f=f: [(s, '_gato') for s in f()]) for pose, f in GATOS.items()},
    'gato-cabeca': lambda: [(gatos.cabeca(0, 0, True), '_gato')],
    'placa-cabeca': lambda: placa([gatos.cabeca(0, 0, True)]),
    'placa-sentado': lambda: placa(gatos.sentado()),
    'simbolo': lambda: logos.montar('simbolo', 'site'),
    'k-espiando': lambda: marca_k.simbolo('k-espiando', 'site'),
    'monograma': lambda: marca_k.simbolo('monograma', 'site'),
}


def estilo(usados, dois_temas):
    """CSS das classes usadas. O site é escuro; só o ícone da aba precisa dos dois temas."""
    def regras(tema):
        r = []
        for papel in PAPEIS:
            if papel in usados and papel != 'fundo':
                prop = 'stop-color' if papel in ('g1', 'g2') else 'fill'
                r.append(f'.{papel}{{{prop}:{CORES[tema[papel]][0]}}}')
        return ''.join(r)
    fixas = ''.join(f'.{papel}{{fill:{CORES[cor][0]}}}' for papel, cor in FIXAS.items() if papel in usados)
    escuro = regras(ESCURO)
    if not dois_temas:
        return f'<style>{fixas}{escuro}</style>'
    return f'<style>{fixas}{regras(CLARO)}' + (f'@media (prefers-color-scheme:dark){{{escuro}}}' if escuro else '') + '</style>'


def svg_tema(camadas, titulo, quadrado=False, margem=0):
    a, b, c, d = limites(*[s for s, _ in camadas])
    x, y, w, h = a - margem, b - margem, c - a + 2 * margem, d - b + 2 * margem
    if quadrado:
        lado = max(w, h); x, y, w, h = x - (lado - w) / 2, y - (lado - h) / 2, lado, lado
    caixa = f'x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}"'
    defs, corpo, usados = [], [], set()
    for s, tinta in camadas:
        if tinta == '_fundo':  # respiro: recorta o que já foi desenhado
            n = len(defs) + 1
            defs.append(f'<mask id="r{n}" maskUnits="userSpaceOnUse" {caixa}><rect {caixa} fill="#fff"/><path fill-rule="evenodd" d="{_d(s)}"/></mask>')
            corpo = [f'<g mask="url(#r{n})">', *corpo, '</g>']
        elif isinstance(tinta, str):
            usados.add(tinta[1:]); corpo.append(f'<path class="{tinta[1:]}" fill-rule="evenodd" d="{_d(s)}"/>')
        else:
            g1, g2, x1, y1, x2, y2 = tinta; n = len(defs) + 1; usados |= {g1[1:], g2[1:]}
            defs.append(f'<linearGradient id="d{n}" gradientUnits="userSpaceOnUse" x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2:.2f}" y2="{y2:.2f}">'
                        f'<stop class="{g1[1:]}"/><stop offset="1" class="{g2[1:]}"/></linearGradient>')
            corpo.append(f'<path fill="url(#d{n})" fill-rule="evenodd" d="{_d(s)}"/>')
    doc = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x:.2f} {y:.2f} {w:.2f} {h:.2f}" role="img" aria-label="{titulo}">\n'
             f'<title>{titulo}</title>\n{estilo(usados, dois_temas=quadrado)}\n' + (f'<defs>{"".join(defs)}</defs>\n' if defs else '') + '\n'.join(corpo) + '\n</svg>\n')
    return doc, (round(w, 2), round(h, 2))


def gerar():
    logos.TEMAS['site'] = TEMA
    try:
        _gerar()
    finally:
        del logos.TEMAS['site']


def _gerar():
    PASTA.mkdir(parents=True, exist_ok=True)
    tamanhos = {'logos': {}, 'icones': {}, 'gatos': {}}
    for grupo, nome, itens, titulo, quadrado in (('logos', 'logo', LOGOS, 'Kattec Softwares', False),
                                                  ('icones', 'icone', ICONES, 'Kattec Softwares', True),
                                                  ('gatos', 'gato', GATOS, 'Gato da Kattec', False)):
        for id_, montar in itens.items():
            camadas = montar() if grupo != 'gatos' else [(s, '_gato') for s in montar()]
            placa_ = id_.startswith('placa-')
            s, tam = svg_tema(camadas, titulo, quadrado, margem=0 if placa_ or not quadrado else 24)
            (PASTA / f'{nome}-{id_}.svg').write_text(s, encoding='utf-8', newline='\n')
            tamanhos[grupo][id_] = {'w': tam[0], 'h': tam[1], **({'letras': LETRAS} if grupo == 'logos' else {})}
    destino = WEB / '_data' / 'marcaVariantes.json'
    destino.write_text(json.dumps(tamanhos, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
    print(f'{sum(len(v) for v in tamanhos.values())} arquivos em {PASTA.relative_to(ASSETS.parent)}')


if __name__ == '__main__':
    gerar()
