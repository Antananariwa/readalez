import base64,re,os
from draw import *
here=os.path.dirname(os.path.abspath(__file__));out=os.path.dirname(here)
def fonts(ws): return ''.join('@font-face{font-family:Newsreader;font-weight:%d;src:url(data:font/woff2;base64,%s)}'%(w,base64.b64encode(open(f'{here}/fonts/newsreader/files/newsreader-latin-{w}-normal.woff2','rb').read()).decode()) for w in ws)
STONE='M107.5 724C107.3 699 110.5 680 122 669.5C135 658.6 160 658 197 658C234 658 259 659 271 669.8C282.6 680.4 285.6 699 285.5 724C285.4 749 282 768 270.6 778.4C258 789.6 233 790 196 790C159 790 134.5 789 122.4 778.2C110.6 767.6 107.7 749 107.5 724Z'
def page(src,w,pct):
    s=open(f'{here}/{src}.html').read()
    def sub(a,b,must=True):
        nonlocal s
        assert a in s or not must,(src,a); s=s.replace(a,b)
    sub('<style>','<style>'+fonts([400,500,600]))
    sub('"Liberation Sans",sans-serif','Newsreader,serif')
    bg=P['night'] if w else f'linear-gradient({n(.245)},{n(.262)} 55%,{n(.285,.022)} 76%,{n(.255)})'
    sub('background:#111;color:#ececec',f'background:{bg};color:{P["cream"]}')
    sub('background:#212121;',f'background:linear-gradient({P["sheet0"]},{P["sheet1"]});',False)
    for a,b in {'#9c9c9c':P['quiet'],'#c9c9c9':P['soft'],'#8f8f8f':P['quiet'],'#8c8c8c':n(.70,.02,135),'#a8a8a8':P['soft'],'#c4c4c4':n(.84,.02,125),'#969696':P['quiet'],'#dcdcdc':hx(.90,.022,100),'#ececec':P['cream']}.items(): s=s.replace('color:'+a,'color:'+b)
    sub('background:#e6e6e6;color:#111',f'background:{P["lamp"]};color:{n(.2)}')
    sub('font-size:60px;font-weight:700;letter-spacing:-1px','font-size:63px;font-weight:600;letter-spacing:-.9px')
    for a,b in [('font-size:20px;line-height:24.0px','font-size:23px;font-weight:500;line-height:25px'),('.head p{font-size:14.0px','.head p{font-size:15px'),('top:118px;font-size:14px','top:118px;font-size:15px'),('font-size:19px;line-height:28px','font-size:20.5px;line-height:28px'),('font-size:32px;line-height:32px','font-size:34px;font-weight:500;line-height:32px'),('text-align:center;font-size:12px','text-align:center;font-size:13.5px'),('gap:5px;font-size:13px','gap:5px;font-size:14.5px'),('.stat{font-size:12px','.stat{font-size:13.5px'),('font-size:17px;line-height:20px','font-size:18.5px;line-height:20px'),('.one{font-size:15px','.one{font-size:16.5px')]: sub(a,b)
    s=re.sub(r'<path d="M125\.0 666\.5.*?fill="#2b2b2b"/>',f'<path d="{STONE}" fill="url(#stone)"/>',s)
    d=.035 if w=='b' else 0
    s=s.replace('<defs><clipPath id="r">',f'<linearGradient id="stone" x1="0" x2="0" y1="0" y2="1"><stop stop-color="{n(.388+d,.024)}"/><stop offset=".5" stop-color="{n(.362+d,.023)}"/><stop offset="1" stop-color="{n(.35+d,.023)}"/></linearGradient><defs><clipPath id="r">')
    assert 'id="stone"' in s
    s=s.replace('stroke="#4a4a4a"',f'stroke="{n(.49)}"')
    band=f'fill="{n(.385,.023)}" fill-opacity=".6"' if w=='b' else f'fill="{P["band"]}"'
    s=s.replace('fill="#1d1d1d"',band)
    s=re.sub(r'<defs><clipPath id="r">.*?</defs>','',s); s=re.sub(r'<rect x="24" y="624".*?stroke-width="4"/>','',s)
    if w:
        x=round(24+345*pct/100,1)
        sub('<button class="word">',f'<svg style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852" aria-hidden="true">{scene(w,x)}</svg><button class="word">')
        # the sheet lies over the scene's top edge
        m=re.search(r'<div style="left:0;right:0;top:0;height:500px;[^>]*></div>',s).group(0)
        sub('</style>','.place{width:44px;height:44px;top:607px;border-radius:22px;touch-action:none;cursor:grab}</style>')
        sub('<div class="one"',f'<div class="place" role="slider" tabindex="0" aria-label="Place in the book" aria-valuemin="0" aria-valuemax="100" aria-valuenow="{pct}" style="left:{x-22:.1f}px"></div><div class="one"')
    return s
if __name__=='__main__':
    for f,src,w,p in [('middle-a','middle','a',62),('middle-b','middle','b',62),('middle-c','middle','c',62),('start','start',os.environ.get('BEST','a'),4),('playing','playing','',0)]:
        open(f'{out}/{f}.html','w').write(page(src,w,p))
    # enlarged looks, for judging the drawing only
    for w,x in [('a',237.9),('b',237.9),('c',237.9),('a',37.8)]:
        vb=f'{max(0,x-95)} 575 150 90'
        open(f'{here}/zoom-{w}{int(x)}.html','w').write(f'<body style="margin:0;background:{P["night"]}"><div id="screen" style="width:750px;height:450px"><svg viewBox="{vb}" width="750" height="450">{scene(w,x)}</svg></div>')
