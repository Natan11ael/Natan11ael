"""Prancha e arquivo das cores da marca."""
import json
from marca import *

USO = [
    ('noite', 'Fundo escuro, letras no fundo claro'),
    ('carvao', 'Cartões e painéis sobre o fundo escuro'),
    ('creme', 'Letras no fundo escuro'),
    ('papel', 'Fundo claro'),
    ('azul', 'Destaque principal: botões, fundo azul, fim do degradê'),
    ('brilho', 'Botão sob o mouse no fundo escuro'),
    ('indigo', 'Destaque no fundo claro, início do degradê'),
    ('profundo', 'Botão sob o mouse no fundo claro'),
    ('nevoa', 'Gato no fundo escuro'),
    ('gato', 'Gato no fundo claro'),
    ('areia', 'Texto secundário no fundo escuro'),
    ('terra', 'Texto secundário no fundo claro'),
]


def nome(n):
    """Nome para mostrar, com acento: carvao -> Carvão."""
    return n.capitalize().replace('Indigo', 'Índigo').replace('Nevoa', 'Névoa').replace('Carvao', 'Carvão')


def gerar():
    dados = {n: {'nome': nome(n), 'tela': CORES[n][0], 'impressao_cmyk': CORES[n][1], 'uso': u} for n, u in USO}
    gravar('cores-e-fontes/paleta.json', json.dumps(dados, ensure_ascii=False, indent=2) + '\n')
    w, h, col = 1800, 1040, 6; lw = w / col; c = [(ret(0, 0, w, h), 'papel')]
    for i, (n, u) in enumerate(USO):
        x, y = (i % col) * lw, (i // col) * 520
        c.append((ret(x + 20, y + 20, lw - 40, 300, 14) + (ret(x + 21, y + 21, lw - 42, 298, 13) if n == 'papel' else []), n if n != 'papel' else 'areia'))
        if n == 'papel': c.append((ret(x + 21, y + 21, lw - 42, 298, 13), 'papel'))
        c.append((texto(nome(n), x + 24, y + 368, 30, 'space-grotesk-latin-700')[0], 'tinta'))
        c.append((texto(CORES[n][0], x + 24, y + 406, 22, 'space-grotesk-latin-500')[0], 'terra'))
        c.append((texto('CMYK ' + ' '.join(map(str, CORES[n][1])), x + 24, y + 438, 20, 'space-grotesk-latin-400')[0], 'terra'))
    gravar('cores-e-fontes/paleta.png', png(svg(c, (0, 0, w, h)), w))


if __name__ == '__main__':
    gerar()
