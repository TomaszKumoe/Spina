"""
Run this any time to copy generated illustrations from ComfyUI output to spina/illustrations.
Renames: Heart_00001_.png → Heart.png
Skips: ComfyUI_XXXXX_.png (unnamed/anonymous)
"""
import shutil, os, re

SRC = 'C:/fabryka_ai/output'
DST = 'C:/Users/tomas/spina/illustrations'

copied = 0
for f in os.listdir(SRC):
    if not f.endswith('.png'):
        continue
    if f.startswith('ComfyUI_'):
        continue  # anonymous, skip
    # Heart_00001_.png → Heart.png
    clean = re.sub(r'_\d+_\.png$', '.png', f)
    clean = re.sub(r'_\.png$', '.png', clean)
    src_path = os.path.join(SRC, f)
    dst_path = os.path.join(DST, clean)
    if not os.path.exists(dst_path):
        shutil.copy2(src_path, dst_path)
        print(f'  {f} → {clean}')
        copied += 1

print(f'\nDone. Copied {copied} files to {DST}')
print(f'Total in illustrations: {len([x for x in os.listdir(DST) if x.endswith(".png")])}')
