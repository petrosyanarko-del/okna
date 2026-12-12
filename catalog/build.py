"""Keep index.html self-contained for offline Windows clients."""
from pathlib import Path
import json,re
base=Path(__file__).resolve().parent
html=base.parent/'index.html'
data=json.loads((base/'systems.json').read_text(encoding='utf-8'))
assert len(data)==len({item['id'] for item in data})
assert all(item['source'].startswith('https://') for item in data)
s=html.read_text(encoding='utf-8')
def replace(start,end,value):
 global s
 assert s.count(start)==s.count(end)==1
 s=s[:s.index(start)+len(start)]+'\n'+value+'\n'+s[s.index(end):]
replace('<!-- library begin -->','<!-- library end -->',(base/'panel.html').read_text(encoding='utf-8').strip())
replace('// library begin','// library end','const systems='+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+';\n'+(base/'panel.js').read_text(encoding='utf-8').strip())
html.write_text(s,encoding='utf-8')
