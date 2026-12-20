#!/usr/bin/env python3
"""Use only after domain, content, rights and translations have been approved."""
import sys, pathlib, re, json, html, urllib.parse
from xml.sax.saxutils import escape
if len(sys.argv)!=3 or sys.argv[2]!='--approve-publication':raise SystemExit("Usage après validation du site : python3 seo-production.py https://domaine-officiel.be --approve-publication")
base=sys.argv[1].rstrip('/');u=urllib.parse.urlsplit(base)
if u.scheme!='https' or not u.hostname or u.path or u.query or u.fragment:raise SystemExit("URL HTTPS racine requise")
root=pathlib.Path(__file__).parent; langs=['fr','en','ga']; entries=[]
ready={'index','la-casa','moments','galerie','contact','faq'}
def address(lang,name):return base+('/' if lang=='fr' else '/'+lang+'/')+('' if name=='index.html' else name)
for lang in langs:
 folder=root if lang=='fr' else root/lang
 for p in sorted(folder.glob('*.html')):
  if p.stem=='404':continue
  url=address(lang,p.name);s=p.read_text()
  s=re.sub(r'<link\b(?=[^>]*\brel="(?:canonical|alternate)")[^>]*>', '',s)
  s=re.sub(r'<meta\b(?=[^>]*\bproperty="og:(?:url|image)")[^>]*>', '',s)
  indexable=p.stem in ready
  s=re.sub(r'<meta\b(?=[^>]*\bname="robots")[^>]*>',f'<meta name="robots" content="{"index,follow" if indexable else "noindex,follow"}">',s)
  extra='<link rel="canonical" href="'+html.escape(url,quote=True)+'">'
  for target in langs+['x-default']:
   extra+='<link rel="alternate" hreflang="'+target+'" href="'+html.escape(address("fr" if target=="x-default" else target,p.name),quote=True)+'">'
  extra+='<meta property="og:url" content="'+html.escape(url,quote=True)+'"><meta property="og:image" content="'+base+'/assets/casa-14-1200.webp">'
  def enrich(m):
   data=json.loads(m.group(1));data['url']=base+'/';data['@id']=base+'/#casa-montana';data['image']=[base+'/assets/casa-14-1200.webp'];return '<script type="application/ld+json">'+json.dumps(data,ensure_ascii=False)+'</script>'
  s=re.sub(r'<script type="application/ld\+json">(.*?)</script>',enrich,s,flags=re.S)
  p.write_text(s.replace('</head>',extra+'</head>'))
  if indexable:
   alts=''.join('<xhtml:link rel="alternate" hreflang="'+l+'" href="'+escape(address('fr' if l=='x-default' else l,p.name))+'"/>' for l in langs+['x-default'])
   entries.append('<url><loc>'+escape(url)+'</loc>'+alts+'</url>')
(root/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'+''.join(entries)+'</urlset>')
(root/'robots.txt').write_text('User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+base+'/sitemap.xml\n')
# Remove ONLY the blanket staging noindex header. Every individual HTML page
# retains its own meta robots directive; keep all other security headers intact.
config=root/'vercel.json'
if config.exists():
 cfg=json.loads(config.read_text())
 for rule in cfg.get('headers',[]):
  if rule.get('source')=='/(.*)':
   rule['headers']=[h for h in rule.get('headers',[]) if h.get('key','').lower()!='x-robots-tag']
 cfg['headers']=[rule for rule in cfg.get('headers',[]) if rule.get('headers')]
 config.write_text(json.dumps(cfg,indent=2)+'\n')
print('SEO ready:',len(entries),'URLs; blanket preview header removed; individual noindex retained.')

