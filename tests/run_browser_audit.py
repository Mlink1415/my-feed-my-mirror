#!/usr/bin/env python3
"""Run the browser audit (tests/browser-audit.html) in headless Chrome, in English and Traditional Chinese.
Usage: python3 tests/run_browser_audit.py      (exit code 0 = all PASS, 1 = something failed)"""
import html, json, os, re, subprocess, sys, tempfile

CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
PAGE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'browser-audit.html')
failed = False
with tempfile.TemporaryDirectory() as profile:
    for lang in ('en', 'zh-TW'):
        out = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--user-data-dir=' + profile,
                              '--window-size=1366,768', '--virtual-time-budget=5000', '--dump-dom',
                              'file://' + PAGE + '#' + lang], capture_output=True, text=True, timeout=120).stdout
        m = re.search(r'<pre id="audit">(.*?)</pre>', out, re.S)
        if not m:
            print('%s: NO RESULT (the page crashed before the end)' % lang); failed = True; continue
        data = json.loads(html.unescape(m.group(1)))
        fails = [r for r in data['res'] if r.startswith('FAIL')]
        print('%-6s %3d checks, %d FAIL, JS errors: %s' % (lang, len(data['res']), len(fails), data['errs'] or 'none'))
        for f in fails: print('       ' + f)
        if fails or data['errs'] or not data['res']: failed = True
sys.exit(1 if failed else 0)
