#!/usr/bin/env python3
"""Reduce una foto subida desde el panel: python3 img-upload.py <entrada> <salida.webp> [lado_máximo]"""
import sys
from PIL import Image, ImageOps

src, dst = sys.argv[1], sys.argv[2]
side = int(sys.argv[3]) if len(sys.argv) > 3 else 1600
im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
im.thumbnail((side, side), Image.LANCZOS)
im.save(dst, 'WEBP', quality=80, method=6)
print(im.width, im.height)
