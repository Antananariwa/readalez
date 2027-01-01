import os,re,subprocess,sys
CH=[25527,6091,3765,5706,3431,4743,3880,2016,9164,2554,4200,4803,5728,4688,3648,5195,6661,4629]
P=.2707
def edge(y,w=0,a=88,h=68):  # upper edge of the cross; y = top of the hump
    b=y+h
    return f"M0 {b}H{a}C{a+9.6} {b} {a+19.9} {b-5.1} {a+25.7} {b-12.7}L{a+58.3} {y+12.7}C{a+64.1} {y+5.1} {a+74.4} {y} {a+84} {y}H{393-a-84}C{393-a-74.4} {y} {393-a-64.1} {y+5.1} {393-a-58.3} {y+12.7}L{393-a-25.7} {b-12.7}C{393-a-19.9} {b-5.1} {393-a-9.6} {b} {393-a} {b}H393"
def cross(y,a=88,h=68,arm=76):
    t=y+h+arm; e=t+h
    return edge(y,0,a,h)+f"V{t}H{393-a}C{393-a-9.6} {t} {393-a-19.9} {t+5.1} {393-a-25.7} {t+12.7}L{393-a-58.3} {e-12.7}C{393-a-64.1} {e-5.1} {393-a-74.4} {e} {393-a-84} {e}H{a+84}C{a+74.4} {e} {a+64.1} {e-5.1} {a+58.3} {e-12.7}L{a+25.7} {t+12.7}C{a+19.9} {t+5.1} {a+9.6} {t} {a} {t}H0Z"
def ey(x,y,a=88,h=68): # y on edge at x (numeric)
    import math
    pts=[]
    def bz(p0,p1,p2,p3):
        for i in range(101):
            t=i/100;u=1-t
            pts.append(tuple(u**3*p0[k]+3*u*u*t*p1[k]+3*u*t*t*p2[k]+t**3*p3[k] for k in(0,1)))
    b=y+h
    pts.append((0,b)); bz((a,b),(a+9.6,b),(a+19.9,b-5.1),(a+25.7,b-12.7)); bz((a+58.3,y+12.7),(a+64.1,y+5.1),(a+74.4,y),(a+84,y)); pts.append((393-a-84,y))
    for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
        if x0<=x<=x1 and x1>x0: return y0+(y1-y0)*(x-x0)/(x1-x0)
def segs(x0,w,gap): # chapter pieces (x,width)
    s=sum(CH);r=[];x=x0
    for c in CH: r.append((x,w*c/s-gap)); x+=w*c/s
    return r
def screen(o):
    g=dict(cy=586,word=430,wh=88,ttop=116,tbot=408,ch=False,layer=None,prog='edge',fade='one',title='Walden',author='Henry David Thoreau',big='deliberately,',size=60,play=False,bg='#111',crossfill='#1f1f1f',hs=20,hl='light',grip=False); g.update(o)
    y=g['cy']; kx=24+345*P; ky=ey(kx,y); E=edge(y); arm=y+68; base=y+212
    svg='';over='';bot='';pct=f'<div class="stat" style="left:24px;top:{y+17}px"><b>27%</b>of the book</div>'
    dim=' opacity=".35"' if g['play'] else ''
    if g['prog']=='edge': svg=f'<path fill="{g["crossfill"]}" d="{cross(y)}"/><g{dim} fill="none" stroke-width="3"><path stroke="#565656" d="{E}"/><path stroke="#ececec" clip-path="url(#r)" d="{E}"/></g><circle{dim} cx="{kx}" cy="{ky}" r="8.5" fill="#ececec"/>'
    if g['prog']=='thick':
        svg=f'<path fill="{g["crossfill"]}" d="{cross(y)}"/><g{dim}><g fill="none" stroke-width="12"><path stroke="#434343" d="{E}"/><path stroke="#ececec" clip-path="url(#r)" d="{E}"/></g>'
        svg+=f'<circle cx="{kx}" cy="{ky}" r="15" fill="#ececec" stroke="{g["bg"]}" stroke-width="4"/></g>'
        pct=pct.replace(f'top:{y+17}px',f'top:{y+10}px')
    if g['prog']=='fill':
        svg=f'<path fill="#262626" d="{cross(y)}"/><path{dim} fill="#5a5a5a" clip-path="url(#r)" d="{cross(y)}"/><g{dim} clip-path="url(#c)"><rect x="{kx-2}" y="{y}" width="4" height="212" fill="#fff"/></g>'
    if g['prog']=='page':
        yb=g['tbot']+14
        svg=f'<path fill="{g["crossfill"]}" d="{cross(y)}"/><g{dim}><rect y="{yb}" width="393" height="10" fill="#3d3d3d"/><rect y="{yb}" width="{kx}" height="10" fill="#ececec"/><rect x="{kx-5}" y="{yb-9}" width="10" height="28" rx="5" fill="#fff" stroke="{g["bg"]}" stroke-width="3"/></g>'
    if g['prog']=='chapters':
        yb=g.get('by',792)
        svg=f'<path fill="{g["crossfill"]}" d="{cross(y)}"/><g{dim}>'
        for x,w in segs(24,346.5,2.5):
            svg+=f'<rect x="{x:.1f}" y="{yb}" width="{w:.1f}" height="16" fill="#434343"/>'
            if x<kx: svg+=f'<rect x="{x:.1f}" y="{yb}" width="{min(w,kx-x):.1f}" height="16" fill="#ececec"/>'
        svg+=f'<rect x="{kx-4}" y="{yb-8}" width="8" height="32" rx="4" fill="#fff" stroke="{g["bg"]}" stroke-width="3"/></g>'
    # times
    if g['prog']=='chapters':
        times=f'<div class="stat" style="left:24px;top:{y+17}px"><b>10:43</b>left in chapter</div><div class="stat r" style="top:{y+17}px"><b>4:54:07</b>left in book</div>'
        pct=f'<div class="stat" style="left:24px;top:{arm+76+18}px"><b>27%</b>of the book</div>'
    else:
        times=f'<div class="stat" style="left:24px;top:{arm+76+20}px"><b>10:43</b>left in chapter</div><div class="stat r" style="top:{arm+76+20}px"><b>4:54:07</b>left in book</div>'
    if g['prog']=='page': pct=f'<div class="stat" style="left:24px;top:{y+17}px"><b>27%</b>of the book</div>'
    lay=''
    if g['layer']=='up': lay=f'<div style="left:0;right:0;top:0;height:{g["tbot"]+14}px;background:#212121;{"" if g["prog"]=="page" else "border-radius:0 0 22px 22px"}"></div>'
    if g['layer']=='down': lay=f'<div style="left:0;right:0;top:{g["ttop"]}px;height:{g["tbot"]+14-g["ttop"]}px;background:#090909"></div>'
    if g['layer']=='card': lay=f'<div style="left:10px;right:10px;top:{g["ttop"]-2}px;height:{g["tbot"]+14-g["ttop"]}px;background:#232323;border-radius:16px"></div>'
    f={'one':'linear-gradient(rgba(0,0,0,.2) 0,#000 30px)'}[g['fade']]
    H=g['tbot']-g['ttop']; vis=f'mask-image:{f};-webkit-mask-image:{f}'
    chap='';chn=g.get('chap','Where I Lived, and What I Lived For')
    if g['ch']: chap=f'<div class="chn" style="top:{g["chy"]}px"><span>Chapter 2</span>{chn}</div>'
    paras=f'''<p>To affect the quality of the day, that is the highest of arts. Every man is tasked to make his life, even in its details, worthy of the contemplation of his most elevated and critical hour. If we refused, or rather used up, such paltry information as we get, the oracles would distinctly inform us how this might be done.</p><p><b>I went to the woods because I wished to live <mark>{g['big']}</mark> to front only the essential facts of life, and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived.</b></p>'''
    text='' if g['play'] else f'<div class="text" style="top:{g["ttop"]}px;height:{H}px;{vis}">{paras}</div>'
    if g['play']: lay=lay if g['layer']=='keep' else ''
    if g['play']: times='';pct=''
    I=lambda p,s=24:f'<svg class="i" width="{s}" height="{s}" viewBox="0 0 24 24"><path d="{p}"/></svg>'
    mk={'light':'background:#e6e6e6;color:#111','grey':'background:#4d4d4d;color:#fff'}[g['hl']]
    return f'''<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Reading screen, paused</title><style>
*{{box-sizing:border-box;margin:0;padding:0}}body{{background:#000}}
#screen{{position:relative;width:393px;height:852px;background:{g['bg']};color:#ececec;font-family:"Liberation Sans",sans-serif;overflow:hidden}}
#screen>*{{position:absolute}}button{{font:inherit;color:inherit;background:none;border:0;text-align:inherit}}svg{{display:block}}
.i{{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}}
.back,.chap{{top:61px;width:44px;height:44px;display:grid;place-items:center}}.back{{left:10px}}.chap{{right:12px}}
.head{{left:62px;right:66px;top:{62 if g['hs']==20 else 57}px}}.head h1{{font-size:{g['hs']}px;line-height:{g['hs']*1.2}px;text-wrap:balance}}.head p{{font-size:{g['hs']*.7}px;line-height:{g['hs']*.9}px;color:#9c9c9c;margin-top:1px}}
.chn{{left:24px;right:24px;font-size:14px;line-height:18px;color:#c9c9c9;white-space:nowrap}}.chn span{{color:#8f8f8f;margin-right:8px}}
.text{{left:24px;right:24px;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;font-size:19px;line-height:28px;color:#8c8c8c}}
.text p+p{{margin-top:12px}}.text b{{color:#ececec;font-weight:400}}.text mark{{{mk};border-radius:4px;padding:2px 4px;margin:0 -1px}}
.word{{left:0;width:393px;top:{g['word']}px;height:{g['wh']}px;line-height:{g['wh']}px;text-align:center;font-size:{g['size']}px;font-weight:700;letter-spacing:-1px;white-space:nowrap}}
.step{{display:grid;place-items:center;height:56px}}.speed{{left:136px;width:121px;top:{y+84}px;text-align:center;font-size:12px;line-height:14px;color:{'#d0d0d0' if g['prog']=='fill' else '#a0a0a0'}}}.speed b{{display:block;font-size:32px;line-height:32px;color:#ececec;letter-spacing:-.5px}}
.sent{{top:{y+84}px;width:124px;height:60px;padding:0 24px {8 if g['prog']=='thick' else 16}px;display:flex;align-items:center;gap:10px;font-size:13px;line-height:16px;color:{'#f0f0f0' if g['prog']=='fill' else '#c0c0c0'}}}.sent svg{{color:#ececec;margin:0 -7px}}.next{{right:0;flex-direction:row-reverse;text-align:right}}.prev{{left:0}}
.stat{{font-size:12px;line-height:16px;color:#969696}}.stat b{{display:block;font-weight:400;font-size:17px;line-height:20px;color:#dcdcdc}}.r{{right:24px;text-align:right}}
</style><div id="screen">{lay}
<button class="back" aria-label="Back to the library">{I("M20 12H4M11 5l-7 7 7 7")}</button><header class="head"><h1>{g['title']}</h1><p>{g['author']}</p></header><button class="chap" aria-label="Chapters">{I("M4 6h.01M4 12h.01M4 18h.01M9 6h11M9 12h11M9 18h11")}</button>
{'' if g['play'] else chap}{text}<button class="word">{g['big']}</button>
<svg style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852"><defs><clipPath id="r"><rect width="{kx}" height="852"/></clipPath><clipPath id="c"><path d="{cross(y)}"/></clipPath></defs>{svg}</svg>
{pct}{times}
<button class="step" aria-label="Faster" style="left:171px;width:51px;top:{y+(20 if g['prog']=='thick' else 16)}px;padding-bottom:4px">{I("M12 4v16M4 12h16")}</button><button class="sent prev">{I("M15 5l-7 7 7 7")}<span>Previous<br>sentence</span></button><div class="speed"><b>300</b>wpm</div><button class="sent next">{I("M9 5l7 7-7 7")}<span>Next<br>sentence</span></button><button class="step" aria-label="Slower" style="left:152px;width:89px;top:{y+147}px">{I("M4 12h16")}</button></div></html>'''
low=dict(cy=606,word=506,wh=80,ttop=166,tbot=486,ch=True,chy=118)
V={
'11':{}, '12':low,
'13':dict(layer='up'), '14':dict(layer='down'),
'15':dict(prog='thick'), '16':dict(prog='page',word=440), '17':dict(prog='chapters',cy=568,word=418,ttop=110,tbot=402),
'18':dict(low,layer='up',prog='thick',word=512,ttop=162,tbot=482), '19':dict(low,layer='up',prog='page',word=520,ttop=156,tbot=476,cy=608),
}
L=dict(title='The Strange Case of Dr. Jekyll and Mr. Hyde',author='Robert Louis Stevenson',big='incomprehensibility,',size=37,hs=17,chap='Search for Mr. Hyde')
V['18-long']=dict(V['18'],**L); V['18-play']=dict(V['18'],play=True)
V['19-long']=dict(V['19'],**L); V['19-play']=dict(V['19'],play=True)
if __name__=='__main__':
    exec(open('mix.py').read()) if os.path.exists('mix.py') else None
    for k,o in V.items():
        if sys.argv[1:] and k not in sys.argv[1:]: continue
        os.makedirs('out',exist_ok=True); open(f'out/{k}.html','w').write(screen(o)); subprocess.run(['node','shoot.mjs','out',f'{k}.html'],check=True,stdout=subprocess.DEVNULL)
