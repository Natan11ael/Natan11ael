"""Gera de novo todos os arquivos da pasta assets a partir de dados.json e das formas da logo.

    python -m pip install -r requirements.txt
    python gerar.py            (tudo)
    python gerar.py cartoes    (só uma parte: logos, cartoes, apresentacao, paleta, outras-poses, gato-no-k, animacao, exibicao, quadros, site)
"""
import shutil, sys, time
import animacao, apresentacao, cartoes, exibicao, gato_no_k, logos, marca_site, outras_poses, paleta, quadros

PARTES = {'logos': logos.gerar, 'cartoes': cartoes.gerar, 'apresentacao': apresentacao.gerar, 'paleta': paleta.gerar,
          'outras-poses': outras_poses.gerar, 'gato-no-k': gato_no_k.gerar, 'animacao': animacao.gerar, 'exibicao': exibicao.gerar,
          'quadros': quadros.gerar, 'site': marca_site.gerar}
VIDEO = ('animacao', 'exibicao')  # precisam do ffmpeg

if __name__ == '__main__':
    for nome in sys.argv[1:] or PARTES:
        if nome in VIDEO and not shutil.which('ffmpeg'):
            print(f'{nome}: pulada, o ffmpeg não está instalado'); continue
        t = time.time(); PARTES[nome](); print(f'{nome}: pronto em {time.time() - t:.0f} s')
