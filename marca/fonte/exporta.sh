#!/bin/sh
# Exporta PNG, ICO e PDF a partir dos SVGs de marca/. Usa Edge e ffmpeg. Rodar depois de gera.mjs.
cd "$(dirname "$0")/.." || exit 1
RAIZ=$(pwd -W 2>/dev/null || pwd)
TMP_D=$(mktemp -d); TMP_W=$(cygpath -m "$TMP_D" 2>/dev/null || echo "$TMP_D")
edge() { "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --disable-gpu --allow-file-access-from-files --user-data-dir="$TMP_W/perfil" "$@" >/dev/null 2>&1; }
png() { # svg, largura, altura, saída
  printf '<!doctype html><style>html,body{margin:0;overflow:hidden}img{display:block;width:%spx;height:%spx}</style><img src="file:///%s/%s">' "$2" "$3" "$RAIZ" "$1" > "$TMP_D/p.html"
  # janela maior que a imagem: o Edge impõe largura mínima; o corte é feito depois
  edge --default-background-color=00000000 --window-size=$(( $2 + 600 )),$(( $3 + 600 )) --screenshot="$TMP_W/p.png" "file:///$TMP_W/p.html"
  ffmpeg -loglevel error -y -i "$TMP_W/p.png" -vf "crop=$2:$3:0:0" -pix_fmt rgba "$4"
}
for l in logo logo-fundo-escuro logo-preto logo-branco; do png $l.svg 2400 437 $l.png; done
png icone-quadrado.svg 1024 1024 icone-1024.png
png icone-quadrado.svg 180 180 apple-touch-icon.png
png icone.svg 512 512 icone-512.png
png icone.svg 192 192 icone-192.png
for t in 16 32 48; do png favicon.svg $t $t "$TMP_W/f$t.png"; done
ffmpeg -loglevel error -y -i "$TMP_W/f16.png" -i "$TMP_W/f32.png" -i "$TMP_W/f48.png" -map 0 -map 1 -map 2 favicon.ico
for l in logo logo-preto; do
  printf '<!doctype html><style>@page{size:240mm 43.7mm;margin:0}html,body{margin:0}img{display:block;width:240mm;height:43.6mm}</style><img src="file:///%s/%s.svg">' "$RAIZ" "$l" > "$TMP_D/p.html"
  edge --no-pdf-header-footer --print-to-pdf="$RAIZ/$l.pdf" "file:///$TMP_W/p.html"
done
rm -rf "$TMP_D"
