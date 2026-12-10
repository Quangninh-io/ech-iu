"""Tách bee_1.svg và butterfly.svg (cotruye/) thành các lớp để game vẽ cánh vỗ.
Chạy: python3 scripts/splitfoes.py  → ghi vào src/assets/foe/"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
out = root / 'src/assets/foe'

def split(src, layers):
    t = (root / 'cotruye' / src).read_text()
    head = t[: t.index('</defs>') + len('</defs>')] + '\n'
    for name, (a, b) in layers.items():
        i = t.index(a)
        j = t.index(b, i) if b else t.rindex('</svg>')
        (out / name).write_text(head + t[i:j] + '\n</svg>\n')
        print(name, j - i)

split('bee_1.svg', {
    'bee-back.svg': ('<!-- Stinger', '<!-- Two big'),
    'bee-wing.svg': ('<!-- Two big', '<!-- Cute curved'),
    'bee-front.svg': ('<!-- Cute curved', '<!-- Sharp stinger'),
    'bee-needle.svg': ('<g id="stinger-shot">', None),
})
split('butterfly.svg', {
    'bfly-wings.svg': ('<!-- ===== WINGS', '<!-- ===== BODY'),
    'bfly-body.svg': ('<!-- ===== BODY', '<!-- ===== SPRINKLING'),
    'bfly-pollen.svg': ('<g id="pollen-sprinkle">', None),
})
