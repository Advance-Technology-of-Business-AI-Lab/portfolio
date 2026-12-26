from html import escape as e
import re,unicodedata
from atlas_i18n import localize
def lines(text,width):
 out=[];line='';used=0
 for c in text:
  n=14 if unicodedata.east_asian_width(c) in ('W','F') else 7
  if used+n>width and line:out.append(line);line='';used=0
  line+=c;used+=n
 if line:out.append(line)
 return out
def mobile(spec,L):
 if spec['kind'] not in ['map','state','matrix','timeline','tokens']:return ''
 code=spec['code'];parts=[];y=20
 def txt(x,y,t,cls):return f'<text x="{x}" y="{y}" class="{cls}">{e(t)}</text>'
 for i,item in enumerate(spec['items']):
  segments=[localize(t,L) for t in item.split('|')]
  segments[0]=f'{i+1:02d} '+segments[0]
  body='';dy=24
  for j,segment in enumerate(segments):
   for line in lines(segment,294):body+=txt(30,y+dy,line,'atlas-label' if j==0 else 'atlas-sub');dy+=20
   if j==0:dy+=6
  if spec['kind']=='tokens':body+=txt(30,y+dy,'labels = -100' if i<2 else localize('labels = token IDs',L),'atlas-sub');dy+=20
  h=max(76,dy+10)
  reading=2 if spec['kind']=='matrix' else 0
  parts.append(f'<g class="atlas-focus" data-reading="{reading}"><rect x="16" y="{y}" width="328" height="{h}" rx="10"/>{body}</g>')
  y+=h+20
 edges=spec.get('edges')
 if edges:
  for line in lines(' · '.join(f'{a+1:02d} → {b+1:02d}' for a,b in edges),312):parts.append(txt(20,y+15,line,'atlas-sub'));y+=23
 title=e(spec['title'][L]);return f'<svg class="architecture atlas-svg atlas-mobile" viewBox="0 0 360 {y+20}" role="img" aria-labelledby="title-{code}-{L}-mobile"><title id="title-{code}-{L}-mobile">{title}</title>'+''.join(parts)+'</svg>'
