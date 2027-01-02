import base64,re,os,math
from lch import hx,to
here=os.path.dirname(os.path.abspath(__file__))
H=172
def n(L,C=.019,h=H): return hx(L,C,h)
P=dict(night=n(.245,.021),sheet0=n(.272,.021),sheet1=n(.305,.022),button=n(.355,.023),band=n(.296,.021),
  mist=n(.475,.023),cream=hx(.945,.022,92),body=hx(.945,.022,92),soft=n(.755,.02,130),quiet=n(.70,.02,135),
  lamp=hx(.82,.125,80),ember=hx(.66,.12,62),core=hx(.965,.06,95))
def smooth(pts,close=''):
    d='M%.1f %.1f'%pts[0]
    for i in range(len(pts)-1):
        p0=pts[max(i-1,0)];p1=pts[i];p2=pts[i+1];p3=pts[min(i+2,len(pts)-1)]
        t=.165
        d+='C%.1f %.1f %.1f %.1f %.1f %.1f'%(p1[0]+(p2[0]-p0[0])*t,p1[1]+(p2[1]-p0[1])*t,p2[0]-(p3[0]-p1[0])*t,p2[1]-(p3[1]-p1[1])*t,*p2)
    return d+close
# Ridges, drawn point by point, left to right. Steep flanks, rounded and slightly leaning tops.
far=[(-6,600),(20,603),(60,604),(88,603),(99,598),(104,588),(108,579),(114,574),(121,575),(126,582),(130,589),(134,586),(137,574),(141,564),(147,558),(155,558),(160,563),(164,574),(168,586),(174,594),(181,592),(185,586),(191,584),(197,588),(201,597),(213,604),(232,606),(246,603),(252,594),(255,583),(260,576),(266,574),(272,578),(275,588),(280,595),(286,594),(292,590),(300,592),(308,599),(326,602),(337,596),(341,582),(345,572),(352,567),(359,570),(363,580),(368,592),(380,599),(400,601)]
mid=[(-6,549),(1,543),(9,542),(16,546),(20,555),(22,567),(26,578),(29,585),(33,583),(36,572),(39,564),(45,558),(53,558),(58,564),(60,574),(64,583),(67,593),(73,601),(79,600),(84,596),(91,596),(97,601),(102,609),(114,615),(140,618),(200,620),(262,620),(286,617),(297,611),(301,601),(303,588),(306,577),(311,569),(318,567),(324,571),(327,580),(328,591),(333,601),(341,608),(352,607),(360,600),(364,588),(366,574),(371,563),(378,557),(386,558),(392,564),(400,566)]
near=[(-6,600),(1,597),(7,598),(12,604),(17,606),(22,604),(28,607),(32,614),(40,618),(50,617),(57,620),(68,624),(82,625.5),(100,627.5),(108,629),(-6,629)]
nearR=[(400,594),(394,591),(387,593),(383,600),(379,607),(373,608),(368,606),(362,609),(358,616),(349,619),(341,618),(334,621),(322,624),(306,626),(292,627.5),(284,629),(400,629)]
def rough(p,amp,seed):
    """Walk the curve and shake it a little, so the edge looks like trees on rock."""
    out=[]
    for i in range(len(p)-1):
        p0=p[max(i-1,0)];p1=p[i];p2=p[i+1];p3=p[min(i+2,len(p)-1)]
        L=math.hypot(p2[0]-p1[0],p2[1]-p1[1]);k=max(1,round(L/3.1))
        for j in range(k):
            t=j/k;q=[.5*(2*p1[c]+(p2[c]-p0[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t*t+(3*p1[c]-p0[c]-3*p2[c]+p3[c])*t**3) for c in(0,1)]
            u=len(out)+seed;w=amp*(.6*math.sin(u*2.1+seed)+.5*math.sin(u*.83+2*seed)+.4*math.sin(u*3.7))
            out.append((q[0]+w*.7,q[1]+w*.6))
    return out+[p[-1]]
farR,midR=rough(far,.45,3),rough(mid,.7,8)
nL,nR=rough(near[:-1],.8,5)+[near[-1]],rough(nearR[:-1],.8,2)+[nearR[-1]]
def ridge(p,fill,blur=''):
    return f'<path d="{smooth(p)}L{p[-1][0]} 632L-6 632Z" fill="url(#{fill})"{blur}/>'
def refl(): # the same land, upside down in still water: darker columns, broken by level bands of mist
    return f'''<g mask="url(#deep)"><g transform="translate(0 1031) scale(1 -.64)" filter="url(#b2)">
<path d="{smooth(far)}L400 629L-6 629Z" fill="{n(.33)}" opacity=".45"/><path d="{smooth(mid)}L400 629L-6 629Z" fill="{n(.275)}" opacity=".62"/><path d="{smooth(near)}Z" fill="{n(.25)}" opacity=".6"/><path d="{smooth(nearR)}Z" fill="{n(.25)}" opacity=".6"/></g></g>
<g fill="none" stroke="{P['mist']}" stroke-linecap="round" filter="url(#b1)"><path d="M-5 637C30 636 58 637.6 96 636.8" stroke-width="1.6" opacity=".5"/><path d="M262 639.5C300 638.6 340 640.2 398 639" stroke-width="1.8" opacity=".5"/><path d="M4 646.5C40 645.8 84 647 122 646.2" stroke-width="1.3" opacity=".35"/><path d="M296 649C330 648.2 352 649.4 384 648.6" stroke-width="1.3" opacity=".3"/></g>'''
def boat(x,y=629):
    hull=n(.185,.02);coat=n(.265,.022,170);rim=hx(.74,.115,72)
    return f'''<g transform="translate({x} {y})">
<path d="M-71 1.6C-62 -.8 -53 -5.3 -43 -9.2" stroke="{hull}" stroke-width="1.1" stroke-linecap="round" fill="none"/>
<path d="M-35.8 -3.2C-36.3 -8 -35.2 -12.6 -31.6 -14.6C-29.4 -15.7 -27 -14.8 -26 -12.6C-25.2 -10.8 -24.8 -9.8 -23.6 -9.5C-21.2 -9.9 -19.2 -9.6 -18.2 -8.2C-17.4 -6.8 -17.5 -4.8 -17.8 -3Z" fill="{coat}"/>
<path d="M-27.4 -14.3C-26.2 -13.2 -25.4 -10.6 -23.9 -9.7C-21.4 -10.1 -19.4 -9.9 -18.4 -8.4C-17.8 -7.2 -17.8 -5.6 -17.9 -4.4" fill="none" stroke="{rim}" stroke-width=".7" stroke-linecap="round"/>
<path d="M-31.5 -17.5C-31.6 -20 -29.9 -21.6 -27.9 -21.5C-25.9 -21.4 -24.8 -20 -24.9 -18.4C-24.9 -17.8 -24.3 -17.3 -24.5 -17C-25 -16.8 -25.1 -16 -25.6 -15.5C-26.6 -14.7 -28 -14.4 -29.2 -14.5C-30.6 -14.9 -31.4 -16 -31.5 -17.5Z" fill="{n(.225,.02,120)}"/>
<path d="M-26.2 -20.9C-25.2 -20.2 -24.8 -19.3 -24.9 -18.4C-24.9 -17.8 -24.3 -17.3 -24.5 -17C-25 -16.8 -25.1 -16 -25.6 -15.5" fill="none" stroke="{rim}" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M-26.4 -11.9C-24.9 -11.7 -23.6 -11.1 -22.3 -10.7" stroke="{coat}" stroke-width="1.9" stroke-linecap="round" fill="none"/>
<path d="M-22.4 -10.3L-20.6 -14.3L-17.9 -13.4L-19.6 -9.7Z" fill="{hx(.87,.07,88)}"/><path d="M-22.4 -10.3L-20.6 -14.3" stroke="{hull}" stroke-width=".7"/>
<path d="M-65 -6.6C-57 -4.6 -47 -3.7 -34 -3.6C-20 -3.5 -9 -4.8 -.2 -7.9C-1.2 -4.4 -4.2 -.9 -9.5 1.2C-18 2.3 -44 2.5 -54 1.4C-60 .2 -63.4 -3 -65 -6.6Z" fill="{hull}"/>
<path d="M-.8 -7.6C-9 -4.9 -19 -3.7 -31 -3.6" stroke="{rim}" stroke-width=".9" stroke-linecap="round" fill="none"/>
<path d="M-10.6 -4.2C-8.2 -10.6 -4.9 -17.2 .4 -22.6" stroke="{hull}" stroke-width="1.1" stroke-linecap="round" fill="none"/>
<g><circle cy="-14.6" r="10" fill="url(#lg)"/><path d="M0 -22.2V-19.4" stroke="{hull}" stroke-width=".8"/>
<path d="M-2.6 -18.3C-3.9 -16.6 -4 -13 -2.9 -10.9C-1.5 -10.3 1.5 -10.3 2.9 -10.9C4 -13 3.9 -16.6 2.6 -18.3C1.3 -19 -1.3 -19 -2.6 -18.3Z" fill="{P['lamp']}"/>
<path d="M.1 -17.6C1.5 -15.9 2.2 -14.4 1.9 -13C1.5 -11.6 -1.5 -11.5 -1.9 -13C-2.2 -14.5 -.5 -15.7 .1 -17.6Z" fill="{P['core']}"/>
<path d="M-2.8 -18.3C-1.6 -20.1 1.6 -20.1 2.8 -18.3ZM-2.7 -10.9H2.7L2.2 -9.8H-2.2Z" fill="{hull}"/></g></g>'''
def glints(x):
    # lamplight on the water under the lamp: uneven strokes, looser as they come nearer
    rows=[(2.6,-2.6,5.2,1.5,.95),(5,-3.4,6,1.3,.9),(7.6,-1.9,4.6,1.2,.85),(10.4,-4.1,7.2,1.2,.72),(13.7,-2.2,3.9,1.1,.62),(17.2,-3.1,7.3,1,.5),(21.3,-4.6,5.6,.9,.36),(25.4,-1,4.3,.8,.25)]
    return ''.join(f'<path d="M{x+a:.1f} {629+dy}q{w*.5:.1f} {-.5 if i%2 else .6} {w} .1" stroke="{P["lamp"] if i<5 else P["ember"]}" stroke-width="{sw}" opacity="{o}" stroke-linecap="round" fill="none"/>' for i,(dy,a,w,sw,o) in enumerate(rows))
def scene(x):
    e=x-60
    stops=''.join(f'<stop offset="{(y-500)/192:.3f}" stop-color="{n(L,.019+.01*max(0,L-.25))}"/>' for y,L in[(500,.245),(528,.285),(556,.333),(590,.381),(612,.43),(629,.43),(640,.395),(655,.34),(675,.275),(692,.245)])
    def g(id,y0,l0,y1,l1): return f'<linearGradient id="{id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="{y0}" y2="{y1}"><stop stop-color="{n(l0)}"/><stop offset="1" stop-color="{n(l1)}"/></linearGradient>'
    return f'''<defs><linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">{stops}</linearGradient>
{g('gf',560,.306,606,.392)}{g('gm',542,.268,618,.372)}{g('gn',592,.232,629,.285)}
<filter id="b1" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation=".45"/></filter><filter id="b2" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="6 1"/></filter><filter id="b6" filterUnits="userSpaceOnUse" x="-60" y="560" width="520" height="110"><feGaussianBlur stdDeviation="11 2.6"/></filter>
<linearGradient id="dg" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="deep" maskUnits="userSpaceOnUse" x="0" y="629" width="393" height="60"><rect y="629" width="393" height="52" fill="url(#dg)"/></mask>
<radialGradient id="lg"><stop stop-color="{P['lamp']}" stop-opacity=".75"/><stop offset=".45" stop-color="{P['lamp']}" stop-opacity=".25"/><stop offset="1" stop-color="{P['lamp']}" stop-opacity="0"/></radialGradient>
<radialGradient id="halo"><stop stop-color="{P['lamp']}" stop-opacity=".42"/><stop offset=".3" stop-color="{hx(.74,.12,74)}" stop-opacity=".2"/><stop offset=".65" stop-color="{P['ember']}" stop-opacity=".065"/><stop offset="1" stop-color="{P['ember']}" stop-opacity="0"/></radialGradient>
<linearGradient id="lit" gradientUnits="userSpaceOnUse" x1="24" x2="{x}" y1="0" y2="0"><stop stop-color="{hx(.70,.11,72)}"/><stop offset="1" stop-color="{P['lamp']}"/></linearGradient></defs>
<rect y="500" width="393" height="192" fill="url(#sky)"/>
<g filter="url(#b1)">{ridge(farR,'gf')}</g>
<g fill="{P['mist']}" filter="url(#b6)"><path d="M-20 599C40 594 90 604 150 600C190 597 220 606 262 603C300 600 350 596 410 601L410 607C340 604 300 610 250 609C180 611 120 606 60 610C30 611 0 607 -20 608Z" opacity=".55"/></g>
{ridge(midR,'gm')}
<g fill="{P['mist']}" filter="url(#b6)"><path d="M-30 592C-4 588 18 594 40 592C62 590 84 597 112 598C84 602 50 600 24 601C4 602 -18 599 -30 600Z" opacity=".55"/><path d="M282 603C306 597 326 603 350 599C372 596 392 600 420 597V606C388 608 352 607 326 609C306 610 288 608 282 603Z" opacity=".6"/></g>
<g fill="{P['mist']}" filter="url(#b6)"><path d="M-20 618C30 611 80 621 140 617C200 613 260 622 310 616C350 612 380 618 410 615L410 627C340 625 290 629 230 627C160 630 70 625 -20 628Z" opacity=".8"/></g>
<path d="{smooth(nL)}Z" fill="url(#gn)"/><path d="{smooth(nR)}Z" fill="url(#gn)"/>
<path d="M350.2 622.2l1.5 -.1l.1 1.9l-1.6 .1Z" fill="{P['lamp']}" opacity=".85"/><circle cx="351" cy="623" r="4.5" fill="url(#lg)" opacity=".5"/><path d="M350.3 632.6h1.7M350 635.2h1.3" stroke="{P['ember']}" stroke-width=".7" opacity=".5"/>
{refl()}
<ellipse cx="{x}" cy="614.5" rx="76" ry="58" fill="url(#halo)"/>
<path d="M{x-20} 628.4C{x+30} 628.2 330 628.3 369 628.4V629.9C330 629.8 {x+40} 630 {x-20} 629.9Z" fill="{n(.55,.02)}" opacity=".8"/>
<path d="M24 629.1C31 628 52 627.9 74 627.8C98 628 121 627.3 150 627.4C{e-20} 627 {e} 627.2 {x-30} 627.3V630.7C{e} 631 {e-22} 630.5 148 630.9C120 631 96 630.3 70 630.5C48 630.5 32 630.1 24 629.1Z" fill="url(#lit)"/>
<g stroke="{P['ember']}" stroke-linecap="round" fill="none"><path d="M52 634.2q9 .7 19 -.1" stroke-width=".9" opacity=".4"/><path d="M104 635q14 -.7 31 .2" stroke-width="1" opacity=".5"/><path d="M142 638.4q7 .5 15 0" stroke-width=".8" opacity=".38"/><path d="M164 634q19 1 44 -.2" stroke-width="1.1" opacity=".65"/><path d="M184 637.6q10 -.6 23 .2" stroke-width=".9" opacity=".45"/></g>
{glints(x)}{boat(x)}<circle id="place" cx="{x}" cy="629" r="1" fill="none"/>'''
def fonts(ws):
    return ''.join('@font-face{font-family:N;font-weight:%d;src:url(data:font/woff2;base64,%s)}'%(w,base64.b64encode(open(f'{here}/fonts/newsreader/files/newsreader-latin-{w}-normal.woff2','rb').read()).decode()) for w in ws)
def page(pct=62):
    x=round(24+345*pct/100,1)
    s=open(f'{here}/middle.html').read()
    s=s.replace('<style>','<style>'+fonts([400,500,600]))
    s=s.replace('"Liberation Sans",sans-serif','N,serif').replace('background:#111;color:#ececec',f'background:{P["night"]};color:{P["cream"]}')
    s=s.replace('background:#212121;',f'background:linear-gradient({P["sheet0"]},{P["sheet1"]});')
    for a,b in {'#9c9c9c':P['quiet'],'#c9c9c9':P['soft'],'#8f8f8f':P['quiet'],'#8c8c8c':n(.69,.02,135),'#a8a8a8':n(.77,.02,130),'#c4c4c4':n(.82,.02,125),'#969696':P['quiet'],'#dcdcdc':hx(.89,.022,100)}.items(): s=s.replace('color:'+a,'color:'+b)
    s=s.replace('color:#ececec','color:'+P['cream']).replace('background:#e6e6e6;color:#111',f'background:{P["lamp"]};color:{n(.2)}')
    s=s.replace('fill="#1d1d1d"',f'fill="{P["band"]}"').replace('fill="#2b2b2b"',f'fill="{P["button"]}"').replace('stroke="#4a4a4a"',f'stroke="{n(.47)}"')
    s=s.replace('font-size:60px;font-weight:700;letter-spacing:-1px','font-size:64px;font-weight:500;letter-spacing:-.6px')
    s=s.replace('font-size:20px;line-height:24.0px','font-size:23px;font-weight:500;line-height:25px').replace('.head p{font-size:14.0px','.head p{font-size:15px').replace('top:118px;font-size:14px','top:118px;font-size:15px').replace('font-size:19px;line-height:28px','font-size:20.5px;line-height:28px')
    s=s.replace('font-size:32px;line-height:32px','font-size:34px;font-weight:500;line-height:32px').replace('.speed{left:107.5px;width:178px;top:706px;text-align:center;font-size:12px','.speed{left:107.5px;width:178px;top:706px;text-align:center;font-size:13.5px').replace('gap:5px;font-size:13px','gap:5px;font-size:14.5px').replace('.stat{font-size:12px','.stat{font-size:13.5px').replace('font-size:17px;line-height:20px','font-size:18.5px;line-height:20px').replace('.one{font-size:15px','.one{font-size:16.5px')
    # the scene goes under the word; the bar's grey shapes go
    s=s.replace('<button class="word">',f'<svg style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852">{scene(x)}</svg><button class="word">')
    s=re.sub(r'<defs><clipPath id="r">.*?</defs>','',s); s=re.sub(r'<rect x="24" y="624".*?stroke-width="4"/>','',s)
    # sheet above the scene's top edge
    return s
if __name__=='__main__':
    open(f'{here}/../sketch.html','w').write(page())
    for k,v in P.items(): print(k,v,to(v))
