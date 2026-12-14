"""Optimize original site images into src/assets/img (WebP, resized).
Usage: python3 tools/optimize_images.py <originals_dir>
originals_dir must contain img/ (home) and cimg/<city>/ folders downloaded from idrive.dn.ua.
"""
import sys, os
from PIL import Image

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'img')

def save(src, dst, maxw, q=78, crop=None):
    im = Image.open(os.path.join(SRC, src))
    if im.mode not in ('RGB', 'RGBA'):
        im = im.convert('RGBA')
    if crop:
        im = im.crop(crop)
    if im.width > maxw:
        im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    path = os.path.join(OUT, dst)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=q, method=6)
    print(dst, im.size, os.path.getsize(path) // 1024, 'KB')

common = {
    'img/idrivelogo-1.png': ('brand/logo.webp', 180),
    'img/dia-2.webp': ('common/dia.webp', 720),
    'img/sertificat3d-2.webp': ('common/certificate.webp', 600),
    'img/noteispyt-1.webp': ('common/exam-online.webp', 720),
    'img/znijka-1.webp': ('common/discount.webp', 880),
    'cimg/odesa/znijka-2.webp': ('odesa/discount.webp', 650),
    'img/kat001-1.webp': ('cat/b.webp', 510),
    'img/kat002-1.webp': ('cat/a.webp', 510),
    'img/kat003-1.webp': ('cat/c.webp', 510),
    'cimg/lviv/kat004.webp': ('cat/d.webp', 735),
    'cimg/lviv/kat005.webp': ('cat/ce.webp', 735),
    'img/mapmereja-1.webp': ('common/network-map.webp', 1200),
    'img/autopark.webp': ('common/fleet.webp', 1200),
    'cimg/luck/autopark-2.webp': ('luck/fleet.webp', 1200),
    'cimg/odesa/avtoparkodessa-2.webp': ('odesa/fleet.webp', 1200),
    'img/collage-idrive.jpg': ('common/collage.webp', 1200),
    'img/index-meta.jpg': ('common/og.webp', 1200),
    'cimg/rivne/proavtosc.webp': ('common/student-car.webp', 450),
    'img/pro.webp': ('common/student-car-2.webp', 450),
    'cimg/odesa/fon2.webp': ('odesa/about.webp', 450),
    'cimg/lviv/03.jpg': ('common/online.webp', 900),
    # heroes
    'cimg/kiev/kiev.webp': ('hero/kyiv.webp', 1200),
    'cimg/lviv/lviv.webp': ('hero/lviv.webp', 1000),
    'cimg/odesa/fonodesa.webp': ('hero/odesa.webp', 1200),
    'cimg/ternopil/fonsite-1.webp': ('hero/student.webp', 1200),
    # gallery common
    'cimg/luck/class001.webp': ('gallery/class001.webp', 670),
    'img/class002.webp': ('gallery/class002.webp', 670),
    'cimg/luck/class003.webp': ('gallery/class003.webp', 670),
    'img/class004.webp': ('gallery/class004.webp', 670),
    'img/class005.jpg': ('gallery/class005.webp', 960),
    'img/klass02.webp': ('gallery/klass02.webp', 670),
    'img/klass4.webp': ('gallery/klass4.webp', 670),
    'img/klass06.webp': ('gallery/klass06.webp', 670),
    'img/logo-navi.webp': ('brand/navi.webp', 300),
    # maps / places
    'cimg/rivne/rivne-map.webp': ('rivne/map.webp', 1400),
    'cimg/luck/idrivemap.webp': ('luck/map.webp', 1400),
    'cimg/odesa/odesa-map.webp': ('odesa/map.webp', 1400),
    'cimg/rivne/kontkt-rivne.webp': ('rivne/office.webp', 375),
    'cimg/odesa/kontakt-odesa.webp': ('odesa/office-1.webp', 381),
    'cimg/odesa/kontakt2-odesa.webp': ('odesa/office-2.webp', 371),
    'cimg/lviv/lviv-2.jpg': ('lviv/office.webp', 720),
    'cimg/luck/pic2.webp': ('luck/office.webp', 200),
}
for s, (d, w) in common.items():
    save(s, d, w)

for f in ['uch001', '092-1', '091-1', 'uch003', '09-1', 'odcl04', 'odcl05', 'odcl08', 'uch002']:
    save(f'cimg/odesa/{f}.webp', f'odesa/gallery/{f}.webp', 670)

team = {
    'rivne': ['vikla2', 'vikla3', 'mene', 'instr01-1', 'instr02', 'instr-6', 'instr-5', 'instr-7', 'instr-8', 'instr-9'],
    'luck': ['vikl-1', 'vikl-2', 'vikl-3', '005', 'instr00-1', 'instr04', 'instr05', 'instr06', 'instr07', '001-1', '002-1', '003-1', '004-1', '007', '006'],
    'odesa': ['evg', 'instr01', 'inst02', 'vikl2-1', 'instr03', 'vikl05', 'inst04', 'anast-1'],
    'kiev': ['vikl001', '001-instr', '004', 'vikl002', '003-instr', '004-instr', '005-instr', '006-instr'],
    'lviv': ['marina-lviv-1', 'yaroslav', 'andjelika'],
}
for city, files in team.items():
    for f in files:
        src = f'cimg/{city}/{f}.webp'
        if not os.path.exists(os.path.join(SRC, src)):
            src = f'cimg/{city}/{f}.jpg'
        save(src, f'team/{city}/{f}.webp', 375, q=80)
