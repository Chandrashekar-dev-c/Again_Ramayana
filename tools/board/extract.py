# Turns the storyboard (storyboard.html) into board.json: every frame with its section, beats, dialogue and notes.
#   python3 tools/board/extract.py <storyboard.html> tools/board/board.json
import re,html,json,sys
h=open(sys.argv[1]).read()
out=[]; sec=''
for m in re.finditer(r'<h2[^>]*>(.*?)</h2>|<section class="f" id="f([^"]+)">(.*?)</section>',h,re.S):
    if m.group(1) is not None:
        t=re.sub('<[^>]+>','',m.group(1)).strip()
        if t: sec=t
        continue
    fid,body=m.group(2),m.group(3)
    cap=re.search(r'<div class="cap">(.*?)</div>',body)
    title=re.search(r'<h3><b>[^<]*</b>(.*?)</h3>',body)
    beats=[(b,re.sub('<[^>]+>','',s)) for b,s in re.findall(r'<div class="beat[^"]*"><b>(.*?)</b><span>(.*?)</span></div>',body)]
    dlg=[]
    for li in re.findall(r'<li class="[^"]*">(.*?)</li>',body,re.S):
        who=re.search(r'class="who">(.*?)<',li); kind=re.search(r'class="kind">(.*?)<',li); tag=re.search(r'class="tag[^"]*">(.*?)<',li); line=re.search(r'class="line">(.*?)</div>',li,re.S)
        dlg.append({'who':html.unescape(who.group(1)) if who else '','kind':kind.group(1) if kind else '','tag':tag.group(1) if tag else '','line':html.unescape(re.sub('<[^>]+>','',line.group(1))).strip('“”') if line else ''})
    dl=dict((html.unescape(re.sub('<[^>]+>','',a)),html.unescape(re.sub('<[^>]+>','',b))) for a,b in re.findall(r'<dt>(.*?)</dt><dd>(.*?)</dd>',body,re.S))
    out.append({'id':fid,'sec':html.unescape(sec),'cap':html.unescape(cap.group(1)) if cap else '','title':html.unescape(re.sub('<[^>]+>','',title.group(1))) if title else '','beats':beats,'dlg':dlg,'dl':dl})
json.dump(out,open(sys.argv[2],'w'),indent=1,ensure_ascii=False)
print(len(out),'frames')
