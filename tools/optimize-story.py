#!/usr/bin/env python3
"""Fotos reales del recorrido (assets/img/story/<nombre>-<ancho>.webp) a partir de los originales.

Uso:  python3 tools/optimize-story.py <carpeta-con-originales>
Los originales se nombran <nombre>.(jpg|png|webp); NAMES define la lista. Imprime el JSON (ancho, alto, color medio) que usa
window.EN_STORY en js/i18n.js. No amplía fotos: solo genera anchos menores o iguales al original.
"""
import json, os, sys
from PIL import Image

NAMES = ['feria', 'finca-rosada', 'fiambre', 'sendero-flores', 'artesano', 'camino-montana', 'reconocimiento', 'parapente', 'canon-cauca', 'iglesia-techos', 'pueblo-loma', 'iglesia-fachada',
         'traje', 'yipao', 'tigre', 'penacho', 'catrinas', 'comparsa', 'cafe-historia', 'puesto-cafe', 'stand',
         'pueblo-niebla', 'cuchilla', 'plato-fiambre', 'grupo-arbol']
src = sys.argv[1] if len(sys.argv) > 1 else '.'
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'img', 'story'); os.makedirs(out, exist_ok=True)
info = {}
for n in NAMES:
    p = next((os.path.join(src, n + e) for e in ('.webp', '.jpg', '.jpeg', '.png') if os.path.exists(os.path.join(src, n + e))), None)
    if not p: print('falta', n, file=sys.stderr); continue
    im = Image.open(p).convert('RGB'); w, h = im.size; land = w > h
    widths = [x for x in ((640, 1024, 1600) if land else (480, 800, 1200)) if x <= w] or [w]
    for x in widths: im.resize((x, round(h * x / w)), Image.LANCZOS).save(f'{out}/{n}-{x}.webp', 'WEBP', quality=78, method=6)
    c = im.resize((1, 1), Image.BOX).getpixel((0, 0))
    info[n] = {'w': w, 'h': h, 'c': '#%02x%02x%02x' % c, 'sizes': widths}
print(json.dumps(info, indent=1))
