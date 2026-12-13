"""Pacote 3: a marca com o gato no K. Os mesmos cartões e arquivos do pacote principal, com o símbolo novo e mais um modelo."""
import contextlib
import apresentacao, cartoes, logos, marca_k, pacote2
from cartoes import A, L, SANGRIA, codigo, escreve, fundo, lista
from marca import *

PASTA = 'pacote-3-gato-no-k'
D = DADOS
LS = 'league-spartan-latin-700'


@contextlib.contextmanager
def marca_nova():
    """Enquanto ativo, os modelos do pacote principal desenham a logo com o gato no K."""
    velho = cartoes.MONTAR[0]; cartoes.MONTAR[0] = marca_k.montar
    try:
        yield
    finally:
        cartoes.MONTAR[0] = velho


def com_marca_nova(desenhar):
    def f():
        with marca_nova():
            return desenhar()
    f.__doc__ = desenhar.__doc__
    return f


def mesa():
    """O K gigante, cortado pela borda, com o gato espiando por cima; no verso, ele espia por cima do QR code."""
    f = [fundo('noite')] + encaixar(marca_k.simbolo('k-espiando', 'fundo-escuro'), L/2 + 1.5, 7, largura=31, ancora='meio')
    q = 24; y = A - 7 - q
    v = [fundo('papel'), (ret(-SANGRIA, -SANGRIA, 39 + SANGRIA, A + 2*SANGRIA), 'azul')]
    v += codigo(7, y, q) + pacote2.espia(7 + q/2, y - 1.4, 17, 'noite')
    v += [escreve('Kattec Softwares', 45, 12.6, 11, 'tinta', 700, entre=-.015), escreve(D['servicos'], 45, 16.9, 6.3, 'indigo'),
          escreve(D['nome'], 45, 28.2, 8, 'tinta', 700), *lista([D['whatsapp'], D['email'], D['site']], 45, 33.2, 6.8, 4.3, 'tinta')]
    return f, v


def monograma():
    """A cabeça do gato com o K vazado, grande no azul; dados no escuro."""
    m = marca_k.simbolo('monograma', 'fundo-azul'); a, b, c, d = limites(*[s for s, _ in m]); h = 24
    f = [fundo('azul')] + encaixar(m, L/2, (A - h) / 2 - 4, altura=h, ancora='meio')
    f += [(texto('KATTEC SOFTWARES', L/2, (A + h) / 2 + 4.6, 7.5 * .3528, LS, .24, 'meio')[0], 'tinta')]
    q = 26; x, y = L - 6 - q, (A - q)/2
    v = [fundo('noite'), escreve(D['nome'], 7, 13.4, 13, 'creme', 700, entre=-.015), escreve(D['funcao'], 7, 18.2, 8, 'azul'),
         *lista([D['whatsapp'], D['email'], D['site']], 7, A - 7.1 - 2*4.7, 7.5, 4.7, 'creme')]
    v += codigo(x, y, q, placa='creme')
    return f, v


MODELOS = {'1-soneca': com_marca_nova(cartoes.soneca), '2-gigante': com_marca_nova(cartoes.gigante), '3-faixa': com_marca_nova(cartoes.faixa),
           '4-mesa': mesa, '5-hexagono': com_marca_nova(cartoes.hexagono), '6-monograma': monograma}
NOMES = dict(apresentacao.NOMES, **{'6-monograma': 'Monograma'})
CENAS = dict(apresentacao.CENAS, **{'6-monograma': ('#d6d2cf', [(1, 12, (19, -25), 0), (0, 12, (-19, 25), 7)])})
TIPOS = ('sem-softwares', 'com-softwares', 'horizontal') + marca_k.SIMBOLOS


def redes():
    for nome, fundo_, tema in (('escuro', 'noite', 'fundo-escuro'), ('azul', 'azul', 'fundo-azul'), ('claro', 'papel', 'fundo-claro')):
        for simb, larg in (('k-espiando', 470), ('monograma', 600)):
            m = marca_k.simbolo(simb, tema); a, b, c, d = limites(*[s for s, _ in m]); e = larg / (c - a)
            c_ = [(ret(0, 0, 1080, 1080), fundo_)] + encaixar(m, 540 + (DX * e * .5 if simb == 'k-espiando' else 0), 540 - (d - b) * e / 2, largura=larg, ancora='meio')
            gravar(f'{PASTA}/redes-sociais/foto-de-perfil-{simb}-{nome}.png', png(svg(c_, (0, 0, 1080, 1080)), 1080))
    c = [(ret(0, 0, 1584, 396), 'azul')] + encaixar(marca_k.simbolo('k-espiando', 'fundo-azul'), 1290, 44, altura=308, ancora='meio')
    c += encaixar(marca_k.montar('com-softwares', 'fundo-azul'), 130, 96, largura=480)
    gravar(f'{PASTA}/redes-sociais/capa-linkedin.png', png(svg(c, (0, 0, 1584, 396)), 1584))


def visao_geral():
    from PIL import Image
    temas = ['fundo-claro', 'fundo-escuro', 'fundo-azul', 'fundo-indigo', 'uma-cor-preta', 'uma-cor-branca']
    cw, ch = 520, 300; tela = Image.new('RGB', (cw * len(temas), ch * len(TIPOS)))
    for i, tema in enumerate(temas):
        for j, tipo in enumerate(TIPOS):
            caixa = Image.new('RGB', (cw, ch), CORES[logos.TEMAS[tema][5]][0])
            im = Image.open(ASSETS / f'{PASTA}/logo/{tipo}/kattec-k-{tipo}-{tema}.png')
            im.thumbnail((int(cw * (.4 if tipo in marca_k.SIMBOLOS else .78)), int(ch * .66)))
            caixa.paste(im, ((cw - im.width) // 2, (ch - im.height) // 2), im); tela.paste(caixa, (i * cw, j * ch))
    gravar(f'{PASTA}/logo/visao-geral.png', tela)


def gerar():
    logos.gravar_logos(f'{PASTA}/logo', marca_k.montar, TIPOS, nome='kattec-k-{tipo}-{tema}')
    visao_geral(); redes()
    cartoes.gerar(MODELOS, f'{PASTA}/cartao-de-visitas', corte=False)
    apresentacao.gerar(CENAS, MODELOS, NOMES, f'{PASTA}/cartao-de-visitas')


if __name__ == '__main__':
    gerar()
