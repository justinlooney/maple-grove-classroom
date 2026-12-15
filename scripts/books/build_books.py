"""Convert public-domain novel texts into chapter files for the reading corner.

Usage: python scripts/books/build_books.py RAW_DIR docs/books
RAW_DIR must hold the plain-text Project Gutenberg editions saved as
113.txt (The Secret Garden), 120.txt (Treasure Island),
289.txt (The Wind in the Willows), 271.txt (Black Beauty) and 1450.txt (Pollyanna).
Books whose text file is missing are skipped, so one book can be rebuilt on its own.
The license header and footer are removed; the novels themselves are in the public domain.
"""
import re, json, sys, os
src = sys.argv[1]; out = sys.argv[2]
def body(t):
    a = re.search(r'\*\*\* ?START OF TH.*?\*\*\*', t).end()
    b = re.search(r'\*\*\* ?END OF TH', t).start()
    return t[a:b].replace('\r', '')
def paras(block):
    ps = []
    for p in re.split(r'\n\s*\n', block.strip('\n')):
        lines = [l.strip() for l in p.split('\n')]
        s = ' '.join(l for l in lines if l)
        s = s.replace('_', '').replace('--', '—')
        s = re.sub(r'\s+', ' ', s).strip()
        if s and not re.fullmatch(r'[\*\s]+', s) and not re.match(r'End of (the )?Project Gutenberg', s): ps.append(s)
    return ps
SMALL={'a','an','and','the','of','in','on','at','to','for','by','or','but','as','with','from'}
def title(s):
    ws=s.split()
    out=[]
    for i,w in enumerate(ws):
        lw=w.lower()
        if i and lw in SMALL: out.append(lw)
        else:
            j=next((k for k,c in enumerate(lw) if c.isalpha()),0)
            out.append(lw[:j]+lw[j:j+1].upper()+lw[j+1:])
    return ' '.join(out)
def split(t, pat, getTitle):
    ms = list(re.finditer(pat, t, re.M)); ch = []
    for i, m in enumerate(ms):
        seg = t[m.end(): ms[i+1].start() if i+1 < len(ms) else len(t)]
        tt, rest = getTitle(m, seg)
        ch.append({'title': tt, 'paragraphs': paras(rest)})
    return ch
books = {}
have = lambda n: os.path.exists(f'{src}/{n}.txt')
if have(113): t = body(open(f'{src}/113.txt', encoding='utf-8').read())
def sg(m, seg):
    seg = seg.lstrip('\n'); line, rest = seg.split('\n', 1)
    tt=title(line.strip().replace('--','—'))
    if tt.startswith('"'): tt='“'+tt.strip('"')+'”'
    return tt.replace('Some One','Someone').replace('—there','—There'), rest
if have(113): books['secret-garden'] = dict(title='The Secret Garden', author='Frances Hodgson Burnett', year=1911, chapters=split(t, r'^CHAPTER [IVXL]+\s*$', sg))
if have(120):
    t = body(open(f'{src}/120.txt', encoding='utf-8').read())
    t = re.sub(r'^PART [A-Z]+--.*$', '', t, flags=re.M)
def ti(m, seg):
    seg = seg.lstrip('\n'); line, rest = seg.split('\n', 1)
    return line.strip(), rest
if have(120): books['treasure-island'] = dict(title='Treasure Island', author='Robert Louis Stevenson', year=1883, chapters=split(t, r'^\d{1,2}\s*$', ti))
if have(289): t = body(open(f'{src}/289.txt', encoding='utf-8').read())
def wi(m, seg): return title(m.group(1).strip().strip("'\"")).replace("Like Summer Tempests Came His Tears","“Like Summer Tempests Came His Tears”"), seg
if have(289): books['wind-in-the-willows'] = dict(title='The Wind in the Willows', author='Kenneth Grahame', year=1908, chapters=split(t, r'^[IVX]+\. ([\'"A-Z][A-Z \'".,]+)\s*$', wi))
if have(271):
    t = body(open(f'{src}/271.txt', encoding='utf-8').read())
    t = t[t.index('\nPart I\n', t.index('Black Beauty\nPart I') if 'Black Beauty\nPart I' in t else 0):]
    t = re.sub(r'^Part I{1,3}V?\s*$', '', t, flags=re.M)
def bb(m, seg): return m.group(1).strip(), seg
if have(271): books['black-beauty'] = dict(title='Black Beauty', author='Anna Sewell', year=1877, chapters=split(t, r'^\d\d (.+)$', bb))
def po(m, seg): return title(m.group(1).strip()).replace("'", '’'), seg
if have(1450):
    t = body(open(f'{src}/1450.txt', encoding='utf-8').read())
    books['pollyanna'] = dict(title='Pollyanna', author='Eleanor H. Porter', year=1913, chapters=split(t, r'^CHAPTER [IVXL]+\. (.+)$', po))
os.makedirs(out, exist_ok=True)
for k, v in books.items():
    v['id'] = k
    json.dump(v, open(f'{out}/{k}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    words = sum(len(' '.join(c['paragraphs']).split()) for c in v['chapters'])
    print(k, len(v['chapters']), 'chapters', words, 'words', '| first:', v['chapters'][0]['title'], '| last:', v['chapters'][-1]['title'], '| tail:', v['chapters'][-1]['paragraphs'][-1][-80:])
# Hand fixes for titles the general rules get wrong.
fixes = {'pollyanna': {'"Just Like a Book"': '“Just Like a Book”'}, 'secret-garden': {'“I Won\'t!" Said Mary”': '“I Won’t!” Said Mary', 'The Strangest House Any One Ever Lived in': 'The Strangest House Any One Ever Lived In', 'Mistress Mary Quite Contrary': '“Mistress Mary Quite Contrary”'}}
for k, f in fixes.items():
    if k not in books: continue
    d = json.load(open(f'{out}/{k}.json'))
    for c in d['chapters']: c['title'] = f.get(c['title'], c['title']).replace("'", '’')
    json.dump(d, open(f'{out}/{k}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
