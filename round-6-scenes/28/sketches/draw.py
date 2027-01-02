"""The drawing: mountains, water, mist, boat. Everything in screen pixels, water line at y = 629."""
import math
from lch import hx
H=172
def n(L,C=.021,h=H): return hx(L,C,h)
P=dict(night=n(.25),sheet0=n(.272),sheet1=n(.305,.022),button=n(.365,.023),band=n(.30),mist=n(.49,.024),
  cream=hx(.955,.02,92),soft=n(.79,.02,130),quiet=n(.725,.02,135),lamp=hx(.83,.13,80),ember=hx(.66,.12,62),core=hx(.975,.05,96),hull=n(.19,.02))
Y=629
def smooth(p):
    d='M%.1f %.1f'%p[0]
    for i in range(len(p)-1):
        a,b,c,e=p[max(i-1,0)],p[i],p[i+1],p[min(i+2,len(p)-1)];t=.165
        d+='C%.1f %.1f %.1f %.1f %.1f %.1f'%(b[0]+(c[0]-a[0])*t,b[1]+(c[1]-a[1])*t,c[0]-(e[0]-b[0])*t,c[1]-(e[1]-b[1])*t,*c)
    return d
def rough(p,amp,seed,step=3.4):
    """Walk the curve and shake it a little: trees on rock. Calmer near the foot."""
    out=[]
    for i in range(len(p)-1):
        a,b,c,e=p[max(i-1,0)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        k=max(1,round(math.hypot(c[0]-b[0],c[1]-b[1])/step))
        for j in range(k):
            t=j/k;q=[.5*(2*b[z]+(c[z]-a[z])*t+(2*a[z]-5*b[z]+4*c[z]-e[z])*t*t+(3*b[z]-a[z]-3*c[z]+e[z])*t**3) for z in(0,1)]
            u=len(out)+seed;w=amp*(.6*math.sin(u*2.1+seed)+.5*math.sin(u*.83+2*seed)+.4*math.sin(u*3.7))
            out.append((q[0]+w*.7,q[1]+w*.6))
    return out+[p[-1]]
# Each mountain: points, lightness at the top, lightness low down, where it is lost in mist, roughness, seed
D=[(124,627),(134,618),(140,607),(142,595),(145,585),(151,579.5),(158,579.5),(163,584),(165.5,593),(169,599.5),(176,600.5),(182,605),(188,615),(202,627)]
E=[(256,627),(267,619),(274,610),(278,601),(284,596),(291,595.5),(296,590),(303,587),(309,589.5),(312,598),(315,608),(324,618),(338,627)]
M=dict(
 a=[(D,.325,.40,617,.35,3),(E,.325,.40,617,.35,9),
  ([(36,628),(45,615),(50,602),(53,591),(59,584),(67,582),(74,585),(78,592),(80,600),(86,606),(93,605),(100,611),(112,622),(120,628)],.29,.38,622,.5,5),
  ([(314,628),(328,616),(337,603),(342,588),(347,574),(354,565),(363,561.5),(372,564),(378,572),(382,584),(388,591),(396,589),(412,586)],.285,.38,622,.5,12),
  ([(-24,606),(-14,581),(-7,565),(2,556.5),(12,555),(20,559),(25,569),(28,582),(33,596),(41,608),(54,618),(70,627)],.26,.37,626,.55,2)],
 b=[(D,.31,.39,617,.35,3),(E,.31,.39,617,.35,9),
  ([(46,628),(57,614),(63,600),(67,587),(73,579),(81,576),(89,578),(94,586),(96,596),(102,604),(110,604),(119,612),(136,627)],.285,.375,622,.5,5),
  ([(306,628),(322,616),(333,601),(340,583),(344,562),(349,543),(357,530),(367,525.5),(378,529),(385,540),(389,555),(396,563),(412,560)],.265,.37,624,.55,12),
  ([(-34,600),(-24,562),(-15,535),(-5,521),(7,517.5),(18,522),(26,535),(30,552),(34,571),(41,588),(52,603),(68,616),(86,627)],.25,.36,627,.6,2)],
 c=[([(110,630),(122,623),(128,616),(134,611),(142,610),(148,613),(152,619),(162,621),(178,630)],.30,.40,627,.25,3),
  ([(256,630),(272,624),(279,616),(286,611),(293,611),(299,615),(303,621),(318,630)],.30,.40,627,.25,9),
  ([(40,630),(54,621),(60,613),(68,608.5),(77,608),(84,612),(88,618),(97,621),(114,630)],.27,.37,629,.3,5)])
BANK=[(286,629),(302,627.3),(318,626.2),(331,623.4),(339,621.2),(346,620.4),(352,618.6),(358,617.8),(363,614.6),(369,613.2),(375,614.2),(381,611.4),(388,609),(396,609.6),(412,606),(412,629)]
def grad(id,y0,y1,stops):
    return f'<linearGradient id="{id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="{y0}" y2="{y1}">'+''.join(f'<stop offset="{(y-y0)/(y1-y0):.3f}" stop-color="{c}"'+(f' stop-opacity="{o}"' if o!=1 else '')+'/>' for y,c,o in stops)+'</linearGradient>'
def mountains(w):
    defs=body=''
    for i,(p,l0,l1,foot,amp,seed) in enumerate(M[w]):
        top=min(q[1] for q in p);f=f'm{i}'
        defs+=grad(f,top,foot,[(top,n(l0),1),(top+(foot-top)*.5,n((l0*2+l1)/3),.96),(top+(foot-top)*.8,n(l1),.55),(foot,n(l1),0)])
        body+=f'<path d="{smooth(rough(p,amp,seed))}V632H{p[0][0]}Z" fill="url(#{f})"/>'
    return defs,body
def mirror(w):
    """The same mountains in still water. Their mist is mirrored too, so the far shore stays pale."""
    s={'a':.8,'b':1,'c':.8}[w]
    b=''.join(f'<path d="{smooth(p)}V632H{p[0][0]}Z" fill="url(#m{i})"/>' for i,(p,*_) in enumerate(M[w]))
    return f'<g mask="url(#deep)" opacity=".7"><g transform="translate(0 {Y*(1+s):.2f}) scale(1 {-s})" filter="url(#still)">{b}</g></g>'
def tongue(x0,x1,y,h,lean=.4):
    """One lens of mist lying on the water: thick off centre, thin at both ends."""
    m=x0+(x1-x0)*lean
    return f'M{x0} {y}C{x0+(m-x0)*.5:.0f} {y-h*.25:.1f} {m-20:.0f} {y-h*.6:.1f} {m:.0f} {y-h*.5:.1f}C{m+(x1-m)*.4:.0f} {y-h*.45:.1f} {x1-(x1-m)*.3:.0f} {y+h*.05:.1f} {x1} {y+.4}C{x1-(x1-m)*.4:.0f} {y+h*.35:.1f} {m+24:.0f} {y+h*.6:.1f} {m-6:.0f} {y+h*.5:.1f}C{x0+(m-x0)*.6:.0f} {y+h*.5:.1f} {x0+(m-x0)*.3:.0f} {y+h*.2:.1f} {x0} {y}Z'
def lantern(r=17):
    h=P['hull']
    return f'''<circle cy="-14.9" r="{r}" fill="url(#lg)"/>
<path d="M.2 -25V-22" stroke="{h}" stroke-width=".9"/><g transform="translate(0 -8) scale(1.16) translate(0 8)">
<path d="M-3.3 -18.7C-5.1 -16.6 -5.2 -12.2 -3.7 -9.4C-2 -8.7 2 -8.7 3.7 -9.4C5.2 -12.2 5.1 -16.6 3.3 -18.7C1.6 -19.5 -1.6 -19.5 -3.3 -18.7Z" fill="url(#glass)"/>
<path d="M.3 -18.2C.6 -16.3 2.9 -14.9 2.7 -12.3C2.5 -10.3 1.2 -9.5 -.1 -9.5C-1.6 -9.5 -2.8 -10.6 -2.7 -12.4C-2.6 -14.2 -1.1 -14.7 -.9 -16C-.3 -16.5 .2 -17.2 .3 -18.2Z" fill="{P['core']}"/>
<path d="M-3.7 -18.5C-2.9 -20 -1.3 -20.9 0 -20.9C1.3 -20.9 2.9 -20 3.7 -18.5C1.6 -19 -1.6 -19 -3.7 -18.5ZM-3.6 -9.5C-1.6 -9.1 1.6 -9.1 3.6 -9.5L3 -8.1C1.2 -7.8 -1.2 -7.8 -3 -8.1Z" fill="{h}"/></g>'''
def boat(x,k):
    h=P['hull'];rim=hx(.76,.115,74);coat=n(.285,.028,195)
    r=17 if k>1 else 10.8
    return f'''<g transform="translate({x} {Y}) scale({k})">
<path d="M-70 1.5C-61 -1 -52.6 -5 -43.5 -9.4" stroke="{h}" stroke-width="1" stroke-linecap="round" fill="none"/><path d="M-71.6 2.3C-69.8 .6 -66.6 -.5 -64.6 -.5C-65.6 1 -68.6 2.4 -71.6 2.3Z" fill="{h}"/>
<path d="M-31.3 -3C-32 -7.6 -30.9 -12.3 -27.5 -14.5C-25.7 -15.6 -23.4 -15.2 -22.2 -13.2C-21.3 -11.6 -20.6 -10 -19.2 -9.5C-16.8 -10 -14.6 -9.8 -13.5 -8.4C-12.5 -7 -12.5 -4.8 -12.8 -2.8Z" fill="url(#coat)"/>
<path d="M-23.5 -14.6C-22 -13.3 -21.1 -10.6 -19.5 -9.6C-17 -10.1 -14.9 -9.9 -13.8 -8.5C-13.1 -7.5 -12.9 -6.2 -12.9 -5" fill="none" stroke="{rim}" stroke-width=".75" stroke-linecap="round"/>
<path d="M-28.3 -14.3C-26.6 -15.3 -24.4 -15.4 -22.9 -14.5C-22.5 -13.9 -22.6 -13.2 -23 -12.8C-24.7 -13.4 -26.7 -13.4 -28.6 -12.7C-28.9 -13.3 -28.8 -13.9 -28.3 -14.3Z" fill="{hx(.52,.075,58)}"/>
<path d="M-25.6 -20.9C-23.9 -21.5 -21.8 -20.6 -21.2 -19.1C-20.9 -18.3 -20.8 -18 -20.3 -17.4C-20.2 -17.1 -20.8 -16.9 -20.9 -16.6C-20.9 -16 -21 -15.3 -21.8 -15C-22.9 -14.6 -24.6 -14.7 -25.4 -15.3Z" fill="{hx(.68,.085,64)}"/>
<path d="M-27.9 -16C-28.8 -18.2 -27.9 -21 -25.5 -21.7C-23.7 -22.2 -21.7 -21.4 -21.1 -19.7C-22.1 -19.9 -22.9 -19.5 -23.2 -18.6C-23.5 -17.5 -23.6 -16.1 -24.7 -15.2C-25.7 -14.4 -27.4 -14.8 -27.9 -16Z" fill="{hx(.245,.022,70)}"/>
<path d="M-23.4 -11.9C-21.6 -11.7 -19.9 -11.1 -18.2 -10.9" stroke="{coat}" stroke-width="2.1" stroke-linecap="round" fill="none"/>
<path d="M-18.9 -10.3L-16.9 -14.8C-15.9 -15.1 -14.8 -14.9 -14 -14.3L-15.8 -9.9C-16.7 -10.4 -17.8 -10.5 -18.9 -10.3Z" fill="{hx(.89,.07,88)}"/><path d="M-19.1 -10.1L-17 -14.9" stroke="{hx(.42,.09,40)}" stroke-width=".9" stroke-linecap="round"/>
<path d="M-64.6 -6.9C-57 -4.7 -47 -3.6 -34 -3.5C-20 -3.4 -8.6 -4.4 0 -7.1C-1 -3.9 -4 -.7 -9.3 1.2C-18 2.4 -44 2.6 -54 1.4C-60 .2 -63 -3.1 -64.6 -6.9Z" fill="{h}"/>
<path d="M-.7 -6.9C-8 -4.7 -17 -3.6 -33 -3.5C-18 -2.9 -8 -3.9 -.7 -6.9Z" fill="{rim}" stroke="{rim}" stroke-width=".35" stroke-linejoin="round"/>
<path d="M-9.6 -3.8C-7.6 -10.6 -4.4 -18.6 .5 -25.6" stroke="{h}" stroke-width="1.15" stroke-linecap="round" fill="none"/>
{lantern(r)}</g>'''
def line(x,e0=24):
    """Read: lamplight left on the water, thin where it is old. Ahead: a pale thread."""
    ahead=f'<path d="M{x+1} 629C{x+5} 628.5 {x+11} 628.3 {x+18} 628.3C{x+40} 628.1 {max(x+80,300):.1f} 628.4 369 628.4V629.8C{max(x+78,298):.1f} 629.7 {x+40} 630 {x+18} 629.8C{x+11} 629.8 {x+5} 629.6 {x+1} 629Z" fill="{n(.57,.02)}"/>'
    if x<60: return ahead+f'<path d="M24 629C25 628.2 26 627.9 27.5 627.9V630C26 630 25 629.7 24 629Z" fill="url(#lit)"/>'
    e=x-60
    return ahead+f'''<path d="M24 629.1C33 628.1 52 628 74 627.9C98 628.1 121 627.5 150 627.6C{e-20:.1f} 627.2 {e:.1f} 627.4 {x-30:.1f} 627.5V630.5C{e:.1f} 630.8 {e-22:.1f} 630.3 148 630.6C120 630.8 96 630.1 70 630.3C48 630.3 33 630 24 629.1Z" fill="url(#lit)"/>
<g stroke="{P['ember']}" stroke-linecap="round" fill="none"><path d="M49 633.9q9 .7 17 -.1" stroke-width=".8" opacity=".34"/><path d="M101 634.8q14 -.7 29 .2" stroke-width=".9" opacity=".42"/><path d="M141 638.1q7 .5 13 0" stroke-width=".7" opacity=".3"/><path d="M{x-71:.1f} 633.8q17 1 39 -.2" stroke-width="1" opacity=".55"/><path d="M{x-52:.1f} 637.3q10 -.6 21 .2" stroke-width=".8" opacity=".36"/></g>'''
def glints(x,w):
    rows=[(2.8,-4,8,1.9,1),(5.5,-4.9,9.3,1.7,.95),(8.4,-3.1,6.9,1.5,.85),(11.4,-5.2,9.6,1.4,.72),(15,-3.3,5.9,1.2,.58),(18.6,-3.9,8.6,1.1,.44),(22.6,-5.2,6.1,1,.3)]
    if w!='c': rows+=[(26.6,-1.4,5,.9,.2)]
    if w=='b': rows+=[(165,-8,15,1.3,.2),(171,-3,10,1.2,.16),(178.5,-9,13,1.1,.12),(188,-4,8,1,.08)]
    return ''.join(f'<path d="M{x+a:.1f} {Y+dy}q{l*.5:.1f} {-.6 if i%2 else .7} {l} .1" stroke="{P["lamp"] if i<5 else P["ember"]}" stroke-width="{s}" opacity="{o}" stroke-linecap="round" fill="none"/>' for i,(dy,a,l,s,o) in enumerate(rows))
VEIL={ # mist, drawn as long uneven tongues
 'a':[('M-30 611C0 604 34 609 62 606C96 603 120 611 156 608C196 605 214 612 262 608C300 605 322 611 356 606C380 603 400 607 430 604V624C330 626 240 622 160 625C80 627 20 622 -30 625Z',.62),('M-30 619C30 614 84 622 138 618C196 614 250 622 306 617C350 613 390 619 430 616V629H-30Z',.7),('M26 597C48 594 70 599 96 597C80 602 50 603 26 597Z',.6),('M300 600C330 595 352 601 384 597C366 604 330 606 300 600Z',.5)],
 'c':[('M20 620C80 614 140 623 200 618C260 614 320 622 380 617V630H20Z',.8)]}
VEIL['b']=VEIL['a']+[('M-20 574C6 569 30 575 58 571C40 578 6 580 -20 579Z',.3),('M336 566C356 561 380 567 410 562V570C386 573 356 573 336 566Z',.28)]
def water(w):
    """Mist lying on the water, in few uneven tongues."""
    t={'a':[(-14,92,637.3,2.2,.5,.42),(272,408,640,2.4,.6,.42),(-10,112,647.4,1.9,.3,.28),(306,402,650.6,1.8,.5,.24)],
       'c':[(44,126,640,1.9,.4,.35),(276,344,642,1.9,.5,.35)]}
    t['b']=t['a']
    low=[(-50,128,681,9,.45,.34),(270,450,677,9,.6,.32),(-60,150,767,11,.4,.26),(250,460,781,10,.55,.2),(30,330,816,13,.45,.24),(190,470,840,10,.6,.2)] if w=='b' else []
    return f'<g fill="{P["mist"]}">'+'<g filter="url(#soft)">'+''.join(f'<path d="{tongue(*q)}" opacity="{o}"/>' for *q,o in t[w])+'</g>'+(('<g filter="url(#low)">'+''.join(f'<path d="{tongue(*q)}" opacity="{o}"/>' for *q,o in low)+'</g>') if low else '')+'</g>'
def scene(w,x):
    k=.97 if w=='c' else 1.1
    bot={'a':692,'b':852,'c':656}[w]
    L={'a':[(500,.25),(526,.285),(552,.335),(578,.372),(594,.385),(612,.44),(629,.45),(629.1,.405),(642,.38),(658,.32),(676,.268),(692,.25)],
       'b':[(500,.25),(526,.29),(552,.338),(578,.372),(594,.385),(612,.44),(629,.45),(629.1,.41),(650,.38),(690,.335),(760,.295),(852,.262)],
       'c':[(604,.38),(618,.43),(629,.44),(629.1,.40),(642,.36),(656,.31)]}[w]
    y0=L[0][0]
    mdefs,mts=mountains(w)
    deep={'a':(629,682),'b':(629,752),'c':(629,654)}[w]
    kh={'a':(92,56),'b':(96,56),'c':(84,26)}[w]
    veil=''.join(f'<path d="{d}" opacity="{o}"/>' for d,o in VEIL[w])
    bank='' if w=='c' else f'''<path d="{smooth(rough(BANK[:-1],.5,2,2.6)+[BANK[-1]])}Z" fill="{n(.235)}"/><g transform="translate(0 1258) scale(1 -1)"><path d="{smooth(BANK)}Z" fill="{n(.25)}" opacity=".6" filter="url(#soft)"/></g>
<circle cx="351.5" cy="622.6" r="5.5" fill="url(#lg)" opacity=".55"/><path d="M350.6 621.5L352.3 621.4L352.4 623.7L350.7 623.8Z" fill="{P['lamp']}"/><path d="M350.5 633.4h2M350.2 636.1h1.5" stroke="{P['ember']}" stroke-width=".8" stroke-linecap="round" opacity=".55"/>'''
    defs=f'''<defs>{grad('air',y0,bot,[(y,n(l,.021+.008*max(0,l-.3)/.1),1) for y,l in L])}{mdefs}{grad('dg',*deep,[(deep[0],'#fff',1),((deep[0]+deep[1])/2,'#fff',.75),(deep[1],'#fff',0)])}
<filter id="soft" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation=".8 .35"/></filter><filter id="still" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="2.2 .7"/></filter><filter id="low" filterUnits="userSpaceOnUse" x="-80" y="640" width="560" height="230"><feGaussianBlur stdDeviation="8 2"/></filter><filter id="veil" filterUnits="userSpaceOnUse" x="-60" y="540" width="520" height="120"><feGaussianBlur stdDeviation="9 2.4"/></filter>
<mask id="deep" maskUnits="userSpaceOnUse" x="0" y="629" width="393" height="{deep[1]-629}"><rect y="629" width="393" height="{deep[1]-629}" fill="url(#dg)"/></mask>
<radialGradient id="lg"><stop stop-color="{P['lamp']}" stop-opacity=".95"/><stop offset=".3" stop-color="{P['lamp']}" stop-opacity=".5"/><stop offset=".62" stop-color="{P['lamp']}" stop-opacity=".14"/><stop offset="1" stop-color="{P['lamp']}" stop-opacity="0"/></radialGradient>
<radialGradient id="glass" gradientUnits="userSpaceOnUse" cx="0" cy="-12.8" r="7"><stop stop-color="{hx(.94,.10,92)}"/><stop offset="1" stop-color="{hx(.835,.14,77)}"/></radialGradient>
<radialGradient id="halo"><stop stop-color="{P['lamp']}" stop-opacity=".46"/><stop offset=".26" stop-color="{hx(.76,.12,75)}" stop-opacity=".25"/><stop offset=".6" stop-color="{P['ember']}" stop-opacity=".08"/><stop offset="1" stop-color="{P['ember']}" stop-opacity="0"/></radialGradient>
<linearGradient id="coat" gradientUnits="userSpaceOnUse" x1="-26" x2="-12" y1="-9" y2="-7"><stop stop-color="{n(.27,.028,195)}"/><stop offset="1" stop-color="{hx(.43,.05,80)}"/></linearGradient>
<linearGradient id="lit" gradientUnits="userSpaceOnUse" x1="24" x2="{max(x-20,60):.1f}" y1="0" y2="0"><stop stop-color="{hx(.66,.105,70)}"/><stop offset="1" stop-color="{hx(.755,.12,75)}"/></linearGradient>
<filter id="ends" filterUnits="userSpaceOnUse" x="-60" y="590" width="520" height="80"><feGaussianBlur stdDeviation="21 3.2"/></filter><mask id="strip" maskUnits="userSpaceOnUse" x="0" y="604" width="393" height="52"><path d="M58 622C96 617 128 612 176 611.5C232 611 268 612 300 616C322 619 336 622 344 628C330 636 300 641 262 645C214 649 166 648 122 643C90 639 62 634 50 629Z" fill="#fff" filter="url(#ends)"/></mask></defs>'''
    shore=grad('sea',629,bot,[(max(y,629),n(l,.021+.008*max(0,l-.3)/.1),1) for y,l in L if y>629])
    defs=defs.replace('</defs>',shore+'</defs>')
    # back to front; the water is painted after the mist, so the shore stays a clean line
    body=f'''<rect y="{y0}" width="393" height="{bot-y0}" fill="url(#air)"/>{mts}<g fill="{P['mist']}" filter="url(#veil)">{veil}</g>
<rect y="629" width="393" height="{bot-629}" fill="url(#sea)"/>{mirror(w)}{bank}{water(w)}<ellipse cx="{x}" cy="{Y-14*k:.1f}" rx="{kh[0]}" ry="{kh[1]}" fill="url(#halo)"/>'''
    if w=='c': body=f'<g mask="url(#strip)">{body}</g>'
    return defs+body+line(x)+glints(x,w)+boat(x,k)+f'<circle id="place" cx="{x}" cy="629" r="1" fill="none"/>'
