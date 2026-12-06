#!/usr/bin/env python3
"""Run the browser audit (tests/browser-audit.html) in headless Chrome, in English and Traditional Chinese.
Usage: python3 tests/run_browser_audit.py            the app from its source files
       python3 tests/run_browser_audit.py --offline  the built one-file copy, alone in an empty folder, with no network
(exit code 0 = all PASS, 1 = something failed)"""
import html, json, os, re, shutil, subprocess, sys, tempfile

CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = os.path.join(HERE, 'browser-audit.html')
OFFLINE = '--offline' in sys.argv
failed = False
with tempfile.TemporaryDirectory() as profile, tempfile.TemporaryDirectory() as alone:
    extra = []
    if OFFLINE:
        # Copy ONLY the built file into an empty folder, then add the robot's script at the end of it.
        src = os.path.join(os.path.dirname(HERE), 'my-feed-my-mirror-offline.html')
        built = open(src, encoding='utf8').read()
        robot = re.findall(r'<script>(.*?)</script>', open(PAGE, encoding='utf8').read(), re.S)[-1]
        PAGE = os.path.join(alone, 'my-feed-my-mirror-offline.html')
        open(PAGE, 'w', encoding='utf8').write(built.replace('</body>', '<script>' + robot + '</script>\n</body>'))
        extra = ['--proxy-server=127.0.0.1:9', '--proxy-bypass-list=<-loopback>']   # any web request would fail
        print('offline file, alone in an empty folder, network blocked')
    for lang in ('en', 'vi', 'zh-TW'):
        out = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--user-data-dir=' + profile] + extra + [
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
