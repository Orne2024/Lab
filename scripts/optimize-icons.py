from pathlib import Path
from PIL import Image

PROJECT = Path('/home/ubuntu/circletrust_mvp')
SOURCE = Path('/home/ubuntu/webdev-static-assets/circletrust-icon.png')
TARGETS = [
    ('assets/images/icon.png', 1024),
    ('assets/images/splash-icon.png', 512),
    ('assets/images/favicon.png', 256),
    ('assets/images/android-icon-foreground.png', 1024),
]

with Image.open(SOURCE) as image:
    image = image.convert('RGBA')
    for relative_path, size in TARGETS:
        target = PROJECT / relative_path
        optimized = image.resize((size, size), Image.Resampling.LANCZOS)
        optimized.save(target, format='PNG', optimize=True, compress_level=9)
        print(f'{relative_path}: {target.stat().st_size / 1024:.1f} KB')
