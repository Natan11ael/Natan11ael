"""Pacote 2: as outras poses do gato (atento, sentado e espiando) na logo, nos cartões e nas redes sociais."""
import functools
import apresentacao, cartoes, gatos, logos
from cartoes import A, L, SANGRIA, codigo, escreve, fundo, gato, lista
from marca import *

PASTA = 'pacote-2-outros-gatos'
D = DADOS
LS = 'league-spartan-latin-700'


def marca_pose(tipo, tema, pose, x, y, largura, ancora='meio'):
    return encaixar(logos.montar(tipo, tema, pose), x, y, largura=largura, ancora=ancora)


def altura_pose(tipo, pose, largura):
    a, b, c, d = limites(*[s for s, _ in logos.montar(tipo, 'fundo-claro', pose)]); return largura * (d - b) / (c - a)


def espia(x, borda, largura, cor, queda=10, olhos=True):
    """Gato espiando por cima de uma borda horizontal (y = borda), centrado em x; largura é a das patas de fora a fora."""
    e = largura / 240; r = []
    for f in gatos.espiando(olhos, queda):
        r.append((mover(f, x, borda, e), cor))
    return r


def contatos(x, y, cor, passo=4.7, corpo=7.5, site=True):
    return lista([D['whatsapp'], D['email']] + ([D['site']] if site else []), x, y, corpo, passo, cor)


# ---------- cartões ----------
def espiando():
    """A cabeça enorme sobe pela borda de baixo; no verso, o gato espia por cima do QR code."""
    e = .36; cx = 62
    f = [fundo('azul'), (mover(gatos.cabeca(0, -26, True, base=26 + SANGRIA / e), cx, A, e), 'noite')]  # passa da borda até a sangria
    f += cartoes.marca('sem-softwares', 'fundo-azul', 7, 6.5, 30, 'esq')
    q = 23; x, y = L - 7 - q, A - 7 - q
    v = [fundo('papel'), escreve(D['nome'], 7, 13.4, 13.5, 'tinta', 700, entre=-.015), escreve(D['funcao'], 7, 18.2, 8, 'indigo'),
         *contatos(7, A - 7.1 - 2*4.7, 'tinta')]
    v += codigo(x, y, q) + espia(x + q/2, y - 1.4, 16.5, 'gato')
    return f, v


def atento():
    """Como o Soneca, mas o gato levanta a cabeça: na logo e em cima do QR code."""
    h = altura_pose('com-softwares', 'atento', 54)
    f = [fundo('noite')] + marca_pose('com-softwares', 'fundo-escuro', 'atento', L/2, (A - h)/2 - 1, 54)
    q = 23; x, y = L - 7 - q, A - 7 - q
    v = [fundo('papel'), escreve(D['nome'], 7, 13.4, 13.5, 'tinta', 700, entre=-.015), escreve(D['funcao'], 7, 18.2, 8, 'indigo'),
         *contatos(7, A - 7.1 - 2*4.7, 'tinta')]
    v += codigo(x, y, q) + gato(list(gatos.atento()), x + q/2, y - .75, q, 'gato')
    return f, v


def sentado():
    """O gato sentado de costas na borda do cartão, olhando a logo; no verso, sentado em cima do QR code."""
    corpo = list(gatos.sentado()); e = 38 / 298
    f = [fundo('indigo')] + [(mover(s, 62, A + .6, e), 'noite') for s in corpo]
    f += cartoes.marca('com-softwares', 'fundo-indigo', 7, 7, 36, 'esq')
    q = 24; x, y = L - 6 - q, A - 6 - q
    v = [fundo('carvao'), escreve(D['nome'], 7, 13.4, 13, 'creme', 700, entre=-.015), escreve(D['funcao'], 7, 18.2, 8, 'azul'),
         *contatos(7, A - 7.1 - 2*4.7, 'creme')]
    v += codigo(x, y, q, placa='creme') + [(mover(s, x + 6.5, y, 11 / 298), 'nevoa') for s in corpo]
    return f, v


def prateleira():
    """As quatro poses lado a lado numa prateleira azul."""
    y = 31; e = .041
    f = [fundo('noite')]
    cab, *patas = gatos.espiando(True, 10)
    f += [(mover(cab, 76.8, y, e * 1.35), 'nevoa')]  # a cabeça fica atrás da prateleira
    f += [(ret(6, y, L - 12, 1.7, .85), 'azul')]
    f += gato(gatos.dormindo(), 19, y, 500 * e, 'nevoa') + gato(list(gatos.atento()), 42, y, 500 * e, 'nevoa')
    f += [(mover(s, 58.5, y, e), 'nevoa') for s in gatos.sentado()]
    f += [(mover(p, 76.8, y, e * 1.35), 'nevoa') for p in patas]
    f += [(texto('KATTEC SOFTWARES', L/2, 41.6, 8.5 * .3528, LS, .22, 'meio')[0], 'creme')]
    q = 26; x, yq = L - 6 - q, (A - q)/2
    v = [fundo('azul'), escreve(D['nome'], 7, 13.4, 13, 'tinta', 700, entre=-.015), escreve(D['funcao'], 7, 18.2, 8, 'tinta'),
         *contatos(7, A - 7.1 - 2*4.7, 'tinta')]
    v += codigo(x, yq, q, placa='creme')
    return f, v


MODELOS = {'1-espiando': espiando, '2-atento': atento, '3-sentado': sentado, '4-prateleira': prateleira}
NOMES = {'1-espiando': 'Espiando', '2-atento': 'Atento', '3-sentado': 'Sentado', '4-prateleira': 'Prateleira'}
CENAS = {
    '1-espiando': ('#e4e0dd', [(0, -14, (-20, -20), 0), (1, -14, (20, 22), 7)]),
    '2-atento': ('#6d8ef7', [(1, 12, (19, -25), 0), (0, 12, (-19, 25), 7)]),
    '3-sentado': ('#d6d2cf', [(0, -16, (-19, -20), 0), (1, -16, (20, 22), 7)]),
    '4-prateleira': ('#3a54cd', [(1, 14, (21, -26), 0), (0, 14, (-19, 25), 7)]),
}


# ---------- logos e redes sociais ----------
def gerar_logos():
    for pose in ('atento', 'sentado', 'espiando'):
        logos.gravar_logos(f'{PASTA}/logo/{pose}', functools.partial(logos.montar, pose=pose), nome=f'kattec-{pose}-{{tipo}}-{{tema}}')


def redes():
    for nome, fundo_, cor in (('azul', 'azul', 'noite'), ('escuro', 'noite', 'nevoa'), ('claro', 'papel', 'gato')):
        # a cabeça sobe pela borda de baixo do círculo que as redes recortam
        c = [(ret(0, 0, 1080, 1080), fundo_), (mover(gatos.cabeca(0, -26, True, base=60), 540, 1080 - 34 * 5.4, 5.4), cor)]
        gravar(f'{PASTA}/redes-sociais/foto-de-perfil-espiando-{nome}.png', png(svg(c, (0, 0, 1080, 1080)), 1080))
    e, y = .5, 292  # a capa leva a prateleira com as quatro poses
    c = [(ret(0, 0, 1584, 396), 'noite')] + encaixar(logos.montar('com-softwares', 'fundo-escuro'), 120, 106, largura=400)
    cab, *patas = gatos.espiando(True, 10)
    c += [(mover(cab, 1420, y, e), 'nevoa'), (ret(640, y, 860, 9, 4.5), 'azul')]
    c += cartoes.gato(gatos.dormindo(), 770, y, 500 * e, 'nevoa') + cartoes.gato(list(gatos.atento()), 1030, y, 500 * e, 'nevoa')
    c += [(mover(s, 1230, y, e), 'nevoa') for s in gatos.sentado()] + [(mover(p, 1420, y, e), 'nevoa') for p in patas]
    gravar(f'{PASTA}/redes-sociais/capa-linkedin.png', png(svg(c, (0, 0, 1584, 396)), 1584))


def visao_geral():
    from PIL import Image
    temas = ['fundo-claro', 'fundo-escuro', 'fundo-azul', 'fundo-indigo', 'uma-cor-preta', 'uma-cor-branca']
    linhas = [(p, t) for p in ('atento', 'sentado', 'espiando') for t in ('com-softwares', 'simbolo')]
    cw, ch = 520, 300; tela = Image.new('RGB', (cw * len(temas), ch * len(linhas)))
    for i, tema in enumerate(temas):
        for j, (pose, tipo) in enumerate(linhas):
            caixa = Image.new('RGB', (cw, ch), CORES[logos.TEMAS[tema][5]][0])
            im = Image.open(ASSETS / f'{PASTA}/logo/{pose}/{tipo}/kattec-{pose}-{tipo}-{tema}.png'); im.thumbnail((int(cw * (.42 if tipo == 'simbolo' else .76)), int(ch * .66)))
            caixa.paste(im, ((cw - im.width) // 2, (ch - im.height) // 2), im); tela.paste(caixa, (i * cw, j * ch))
    gravar(f'{PASTA}/logo/visao-geral.png', tela)


def gerar():
    gerar_logos(); visao_geral(); redes()
    cartoes.gerar(MODELOS, f'{PASTA}/cartao-de-visitas', corte=False)
    apresentacao.gerar(CENAS, MODELOS, NOMES, f'{PASTA}/cartao-de-visitas')


if __name__ == '__main__':
    gerar()
