#!/usr/bin/env python3
"""Build the one-file offline copy: index.html with style.css and every js/*.js written inside it.
Usage: python3 tools/build_offline.py     ->  my-feed-my-mirror-offline.html (and .zip)
The file name stays the same on purpose: links and QR codes already point to it."""
import os, re, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'my-feed-my-mirror-offline.html')

def read(rel):
    with open(os.path.join(ROOT, rel), encoding='utf8') as f:
        return f.read()

html = read('index.html')
link = '<link rel="stylesheet" href="css/style.css">'
assert html.count(link) == 1, 'index.html must load css/style.css exactly once'
html = html.replace(link, '<style>\n' + read('css/style.css') + '\n</style>')

scripts = re.findall(r'<script src="([^"]+)"></script>', html)
assert scripts, 'no scripts found in index.html'
for src in scripts:
    code = read(src)
    assert '</script' not in code.lower(), src + ' contains </script and cannot be inlined'
    html = html.replace('<script src="%s"></script>' % src, '<script>\n// ---- %s ----\n%s\n</script>' % (src, code), 1)
html = html.replace('<!-- Classic scripts (no modules), so this file works when double-clicked. Order matters. -->',
                    '<!-- One-file offline copy: CSS and all JS are inside this file. Built by tools/build_offline.py. -->')

# Safety: the result must not load anything from outside.
assert not re.search(r'(src|href)="(?!#)', html), 'something is still loaded from another file or the web'
with open(OUT, 'w', encoding='utf8') as f:
    f.write(html)
with zipfile.ZipFile(OUT[:-5] + '.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    z.write(OUT, os.path.basename(OUT))
print('built %s (%d KB) from %d scripts: %s' % (os.path.basename(OUT), len(html.encode('utf8')) // 1024, len(scripts), ', '.join(scripts)))
