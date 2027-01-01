import math,os,subprocess,sys
P=.2707
def rnd(pts,r,close=False):
    n=len(pts);out=[]
    for i,p in enumerate(pts):
        if not close and i in(0,n-1): out.append(('M' if i==0 else 'L')+f'{p[0]:.1f} {p[1]:.1f}'); continue
        a,b=pts[i-1],pts[(i+1)%n]
        la,lb=math.dist(a,p),math.dist(b,p);k=min(r,la/2,lb/2)
        s=(p[0]+(a[0]-p[0])*k/la,p[1]+(a[1]-p[1])*k/la);e=(p[0]+(b[0]-p[0])*k/lb,p[1]+(b[1]-p[1])*k/lb)
        out.append(('M' if not out else 'L')+f'{s[0]:.1f} {s[1]:.1f}Q{p[0]:.1f} {p[1]:.1f} {e[0]:.1f} {e[1]:.1f}')
    return ''.join(out)+('Z' if close else '')
def screen(o):
    g=dict(prog='edge',play=False,title='Walden',author='Henry David Thoreau',chap='Where I Lived, and What I Lived For',big='deliberately,',size=60,hs=20,cy=724,hw=178,hh=132,ah=72,cut=26,word=514,tbot=486,bar=624); g.update(o)
    c=g['cy'];x0=(393-g['hw'])/2;x1=393-x0;t=c-g['hh']/2;b=c+g['hh']/2;at=c-g['ah']/2;ab=c+g['ah']/2;k=g['cut']
    hub=rnd([(x0+k,t),(x1-k,t),(x1,t+k),(x1,b-k),(x1-k,b),(x0+k,b),(x0,b-k),(x0,t+k)],12,True)
    kx=24+345*P;play=g['play'];svg='';extra=''
    if not play:
        svg+=f'<rect y="{at}" width="393" height="{g["ah"]}" fill="#1d1d1d"/>'
    svg+=f'<path d="{hub}" fill="#2b2b2b"/>'
    svg+=f'<path d="M196.5 {t+14}V{c-25}M196.5 {c+33}V{b-14}" stroke="#4a4a4a" stroke-width="2" stroke-linecap="round"/>'
    if not play and g['prog']=='edge':
        e=rnd([(0,at),(x0-3,at),(x0+k,t),(x1-k,t),(x1+3,at),(393,at)],16)
        ky=at
        svg+=f'<g fill="none" stroke-width="10"><path d="{e}" stroke="#4a4a4a"/><path d="{e}" stroke="#ececec" clip-path="url(#r)"/></g>'
        # the handle follows the edge: find y by sampling in the browser
        svg+=f'<path id="e" d="{e}" fill="none"/><circle id="k" cx="{kx}" cy="{ky}" r="13" fill="#ececec" stroke="#111" stroke-width="4"/>'
        extra=f'<script>const e=document.getElementById("e"),L=e.getTotalLength();let i=0;while(i<L&&e.getPointAtLength(i).x<{kx})i+=.2;document.getElementById("k").setAttribute("cy",e.getPointAtLength(i).y)</script>'
    if not play and g['prog']=='bar':
        y=g['bar'];svg+=f'<rect x="24" y="{y}" width="345" height="10" rx="5" fill="#434343"/><rect x="24" y="{y}" width="{kx-24}" height="10" rx="5" fill="#ececec"/><circle cx="{kx}" cy="{y+5}" r="13" fill="#ececec" stroke="#111" stroke-width="4"/>'
    I=lambda p:f'<svg class="i" width="24" height="24" viewBox="0 0 24 24"><path d="{p}"/></svg>'
    top='' if play else f'''<div style="left:0;right:0;top:0;height:{g['tbot']+14}px;background:#212121;border-radius:0 0 22px 22px"></div>
<button class="back" aria-label="Back to the library">{I("M20 12H4M11 5l-7 7 7 7")}</button><header class="head"><h1>{g['title']}</h1><p>{g['author']}</p></header><button class="chap" aria-label="Chapters">{I("M4 6h.01M4 12h.01M4 18h.01M9 6h11M9 12h11M9 18h11")}</button>
<div class="chn"><span>Chapter 2</span>{g['chap']}</div><div class="text"><p>To affect the quality of the day, that is the highest of arts. Every man is tasked to make his life, even in its details, worthy of the contemplation of his most elevated and critical hour. If we refused, or rather used up, such paltry information as we get, the oracles would distinctly inform us how this might be done.</p><p><b>I went to the woods because I wished to live <mark>{g['big']}</mark> to front only the essential facts of life, and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived.</b></p></div>'''
    if play: arms=''
    else:
        yt=ab+9
        pct=f'<div class="stat" style="left:24px;top:{at-(48 if g["prog"]=="edge" else 28)}px">'+('<b>27%</b>of the book' if g['prog']=='edge' else '<b>27%</b>')+'</div>'
        if g['prog']=='bar': pct=f'<div class="one" style="left:24px;top:{at-31}px">27%</div>'
        arms=f'''<button class="sent prev">{I("M15 5l-7 7 7 7")}<span>Previous<br>sentence</span></button><button class="sent next">{I("M9 5l7 7-7 7")}<span>Next<br>sentence</span></button>{pct}
<div class="stat" style="left:24px;top:{yt}px"><b>10:43</b>left in chapter</div><div class="stat" style="right:24px;text-align:right;top:{yt}px"><b>4:54:07</b>left in book</div>'''
    tt=g['tbot']-320
    return f'''<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Reading screen</title><style>
*{{box-sizing:border-box;margin:0;padding:0}}body{{background:#000}}
#screen{{position:relative;width:393px;height:852px;background:#111;color:#ececec;font-family:"Liberation Sans",sans-serif;overflow:hidden}}
#screen>*{{position:absolute}}button{{font:inherit;color:inherit;background:none;border:0;text-align:inherit}}svg{{display:block}}
.i{{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}}
.back,.chap{{top:61px;width:44px;height:44px;display:grid;place-items:center}}.back{{left:10px}}.chap{{right:12px}}
.head{{left:62px;right:66px;top:{62 if g['hs']==20 else 57}px}}.head h1{{font-size:{g['hs']}px;line-height:{g['hs']*1.2}px;text-wrap:balance}}.head p{{font-size:{g['hs']*.7}px;line-height:{g['hs']*.9}px;color:#9c9c9c;margin-top:1px}}
.chn{{left:24px;right:24px;top:118px;font-size:14px;line-height:18px;color:#c9c9c9;white-space:nowrap}}.chn span{{color:#8f8f8f;margin-right:8px}}
.text{{left:24px;right:24px;top:{tt}px;height:320px;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;font-size:19px;line-height:28px;color:#8c8c8c;-webkit-mask-image:linear-gradient(rgba(0,0,0,.2) 0,#000 30px);mask-image:linear-gradient(rgba(0,0,0,.2) 0,#000 30px)}}
.text p+p{{margin-top:12px}}.text b{{color:#ececec;font-weight:400}}.text mark{{background:#e6e6e6;color:#111;border-radius:4px;padding:2px 4px;margin:0 -1px}}
.word{{left:0;width:393px;top:{g['word']}px;height:80px;line-height:80px;text-align:center;font-size:{g['size']}px;font-weight:700;letter-spacing:-1px;white-space:nowrap}}
.half{{top:{t}px;height:{g['hh']}px;width:{g['hw']/2}px;display:flex;align-items:center;padding:0 14px}}
.speed{{left:{x0}px;width:{g['hw']}px;top:{c-18}px;text-align:center;font-size:12px;line-height:14px;color:#a8a8a8;pointer-events:none}}.speed b{{display:block;font-size:32px;line-height:32px;color:#ececec;letter-spacing:-.5px}}
.sent{{top:{at}px;width:{x0}px;height:{g['ah']}px;display:flex;align-items:center;gap:5px;font-size:13px;line-height:16px;color:#c4c4c4}}.sent svg{{color:#ececec;width:20px}}.prev{{left:0;padding-left:14px}}.next{{right:0;padding-right:14px;flex-direction:row-reverse;text-align:right}}
.stat{{font-size:12px;line-height:16px;color:#969696}}.stat b{{display:block;font-weight:400;font-size:17px;line-height:20px;color:#dcdcdc}}.one{{font-size:15px;line-height:20px;color:#dcdcdc}}
</style><div id="screen">{top}<button class="word">{g['big']}</button><svg style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852"><defs><clipPath id="r"><rect width="{kx}" height="852"/></clipPath></defs>{svg}</svg>{arms}
<button class="half" aria-label="Slower" style="left:{x0}px">{I("M4 12h16")}</button><button class="half" aria-label="Faster" style="left:196.5px;justify-content:flex-end">{I("M12 4v16M4 12h16")}</button><div class="speed"><b>300</b>wpm</div></div>{extra}</html>'''
L=dict(title='The Strange Case of Dr. Jekyll and Mr. Hyde',author='Robert Louis Stevenson',big='incomprehensibility,',size=37,hs=17,chap='Search for Mr. Hyde')
V={'20':{},'21':dict(prog='bar')}
V['20-play']=dict(play=True);V['21-long']=dict(prog='bar',**L);V['20-long']=dict(L)
os.makedirs('out',exist_ok=True)
for k,o in V.items():
    open(f'out/{k}.html','w').write(screen(o)); subprocess.run(['node','shoot.mjs','out',f'{k}.html'],check=True,stdout=subprocess.DEVNULL)
