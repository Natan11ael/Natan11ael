"""Gera de novo todos os arquivos da pasta assets a partir de dados.json e das formas da logo.

    python -m pip install -r requirements.txt
    python gerar.py            (tudo)
    python gerar.py cartoes    (só uma parte: logos, cartoes, apresentacao, paleta, animacao, pacote2, pacote3, exibicao, site)
"""
import shutil, sys, time
import animacao, apresentacao, cartoes, exibicao, logos, marca_site, pacote2, pacote3, paleta

PARTES = {'logos': logos.gerar, 'cartoes': cartoes.gerar, 'apresentacao': apresentacao.gerar, 'paleta': paleta.gerar,
          'pacote2': pacote2.gerar, 'pacote3': pacote3.gerar, 'animacao': animacao.gerar, 'exibicao': exibicao.gerar,
          'site': marca_site.gerar}
VIDEO = ('animacao', 'exibicao')  # precisam do ffmpeg

if __name__ == '__main__':
    for nome in sys.argv[1:] or PARTES:
        if nome in VIDEO and not shutil.which('ffmpeg'):
            print(f'{nome}: pulada, o ffmpeg não está instalado'); continue
        t = time.time(); PARTES[nome](); print(f'{nome}: pronto em {time.time() - t:.0f} s')
