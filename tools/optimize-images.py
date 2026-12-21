#!/usr/bin/env python3
"""Genera las imágenes optimizadas del sitio (assets/img/*.webp|avif) a partir de fotos originales.

Uso:  python3 tools/optimize-images.py <carpeta-con-originales>

Nombres de entrada esperados (JPG/PNG): c1..c9 (retratos 3:4), wide-a, wide-b, wide-c (panorámicas 1600x840),
wide-c1..wide-c9 (cabecera de la ficha de cada retrato), forest (hero, 1920x1009), hero-m (opcional, 4:5) e intro-poster. Requiere Pillow con soporte WebP/AVIF.
"""
import os, sys
from PIL import Image

src = sys.argv[1] if len(sys.argv) > 1 else 'assets'
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'img')
os.makedirs(out, exist_ok=True)

def find(name):
    for ext in ('.jpg', '.jpeg', '.png', '.webp'):
        p = os.path.join(src, name + ext)
        if os.path.exists(p): return Image.open(p).convert('RGB')
    return None
def rs(im, w): return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)

for i in range(1, 10):
    im = find(f'c{i}')
    if im:
        for w in (160, 400, 756): rs(im, w).save(f'{out}/c{i}-{w}.webp', 'WEBP', quality=76, method=6)
for n in ['a', 'b', 'c'] + [f'c{i}' for i in range(1, 10)]:
    im = find(f'wide-{n}')
    if im:
        for w in (640, 1024, 1600): rs(im, w).save(f'{out}/wide-{n}-{w}.webp', 'WEBP', quality=74, method=6)
f = find('forest')
if f:
    for w in (1280, 1920):
        r = rs(f, w); r.save(f'{out}/hero-{w}.webp', 'WEBP', quality=72, method=6); r.save(f'{out}/hero-{w}.avif', 'AVIF', quality=48, speed=6)
    cw = round(f.height * 4 / 5); x = (f.width - cw) // 2
    m = find('hero-m') or f.crop((x, 0, x + cw, f.height))   # 4:5 para móvil: encuadre propio o recorte central
    m.save(f'{out}/hero-m.webp', 'WEBP', quality=64, method=6); m.save(f'{out}/hero-m.avif', 'AVIF', quality=40, speed=4)
    h = round(1920 * 630 / 1200); y = (f.height - h) // 2
    f.crop((0, y, 1920, y + h)).resize((1200, 630), Image.LANCZOS).save(os.path.join(out, '..', 'og-image.jpg'), 'JPEG', quality=80, optimize=True, progressive=True)
p = find('intro-poster')
if p: p.save(f'{out}/intro-poster.webp', 'WEBP', quality=68, method=6)
print('Listo:', out)
