import re,sys,html
src=open(sys.argv[1],encoding='utf-8').read().splitlines()
def inl(t):
    t=html.escape(t,quote=False)
    t=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',t)
    t=re.sub(r'(https?://\S+)',r'<a href="\1">\1</a>',t)
    return t
out=[];i=0;stack=[]
def close_lists(to=0):
    while len(stack)>to: out.append('</li></%s>'%stack.pop()[0])
while i<len(src):
    l=src[i]
    m=re.match(r'^(\s*)([-*]|\d+\.) (.*)',l)
    if m:
        ind=len(m.group(1))//2; tag='ol' if m.group(2)[0].isdigit() else 'ul'
        if len(stack)<ind+1:
            out.append('<%s>'%tag); stack.append((tag,ind))
        else:
            close_lists(ind+1); out.append('</li>')
        out.append('<li>'+inl(m.group(3))); i+=1; continue
    close_lists()
    if l.startswith('|'):
        rows=[]
        while i<len(src) and src[i].startswith('|'):
            rows.append([c.strip() for c in src[i].strip('|').split('|')]); i+=1
        out.append('<table><tr>'+''.join('<th>%s</th>'%inl(c) for c in rows[0])+'</tr>')
        for r in rows[2:]: out.append('<tr>'+''.join('<td>%s</td>'%inl(c) for c in r)+'</tr>')
        out.append('</table>'); continue
    h=re.match(r'^(#+) (.*)',l)
    if h: out.append('<h%d>%s</h%d>'%(len(h.group(1)),inl(h.group(2)),len(h.group(1))))
    elif l.strip()=='---': out.append('<hr>')
    elif l.strip(): out.append('<p>'+inl(l)+'</p>')
    i+=1
close_lists()
css='''@page{size:A4;margin:16mm 16mm 18mm}body{font-family:"Noto Sans CJK TC","Noto Serif CJK TC",sans-serif;font-size:12.5pt;line-height:1.85;color:#14161A}
h1{font-size:22pt;border-bottom:3px solid #C81E3A;padding-bottom:4px;margin:0 0 8px}h2{font-size:15pt;margin:22px 0 6px;padding-left:10px;border-left:5px solid #C81E3A;break-after:avoid}
h3{font-size:13.5pt;margin:16px 0 4px}p{margin:6px 0}table{border-collapse:collapse;width:100%;font-size:11pt;margin:8px 0}
th,td{border-bottom:1px solid #E2E5E9;padding:4px 8px;text-align:left}th{background:#F1F2F4}hr{border:none;border-top:1px solid #E2E5E9;margin:18px 0}
a{color:#1D4ED8;word-break:break-all}ul,ol{margin:4px 0;padding-left:22px}b{color:#111317}'''
open(sys.argv[2],'w',encoding='utf-8').write('<!DOCTYPE html><html lang="zh-Hant"><meta charset="utf-8"><style>%s</style><body>%s</body></html>'%(css,'\n'.join(out)))
