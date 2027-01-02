import math, random, base64, re
W,H=393,852
def f(v): return f"{v:.1f}".rstrip('0').rstrip('.')
def poly(ps): return "M"+"L".join(f"{f(x)} {f(y)}" for x,y in ps)+"Z"
def spline(pts,n=12):
    P=[pts[0]]+list(pts)+[pts[-1]]; out=[]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1:i+3]
        for k in range(n):
            t=k/n
            out.append(tuple(.5*((2*b[j])+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(-a[j]+3*b[j]-3*c[j]+d[j])*t**3) for j in range(len(b))))
    out.append(pts[-1]); return out
def stroke(pts,seed=1,rough=.12,n=12):
    """A brushstroke: points are (x, y, width)."""
    r=random.Random(seed); s=spline(pts,n); L=[];R=[]
    for i,(x,y,w) in enumerate(s):
        a=s[max(0,i-1)];b=s[min(len(s)-1,i+1)]
        dx,dy=b[0]-a[0],b[1]-a[1];m=math.hypot(dx,dy) or 1
        nx,ny=-dy/m,dx/m; w=max(w,.15)/2
        L.append((x+nx*w*(1+r.uniform(-rough,rough)),y+ny*w*(1+r.uniform(-rough,rough))))
        R.append((x-nx*w*(1+r.uniform(-rough,rough)),y-ny*w*(1+r.uniform(-rough,rough))))
    return poly(L+R[::-1])
def P(d,fill,extra=""): return f'<path d="{d}" fill="{fill}" {extra}/>'

def leaf(base,tip,width,bend=0,seed=1,fill="#2c1e45",vein="#1b102e",hole=None,light="#6a5290"):
    """Aubergine leaf: broad, with wavy lobes. Veins go in while the wash is wet."""
    r=random.Random(seed)
    bx,by=base;tx,ty=tip;dx,dy=tx-bx,ty-by;l=math.hypot(dx,dy);ux,uy=dx/l,dy/l;nx,ny=-uy,ux
    def mid(t): 
        o=bend*math.sin(math.pi*t); return bx+dx*t+nx*o,by+dy*t+ny*o
    def half(t,s):
        w=width/2*(math.sin(math.pi*min(1,t**.72))**.8)
        return w*(1+.13*math.sin(t*19+s*1.3+seed))
    A=[];B=[]
    for i in range(41):
        t=i/40;x,y=mid(t)
        a,b=half(t,0)*.92,half(t,2)*1.06
        A.append((x+nx*a,y+ny*a));B.append((x-nx*b,y-ny*b))
    d=poly(A+B[::-1])
    if hole:
        for hx,hy,hr in hole:
            d+=poly([(hx+hr*(1+.25*math.sin(3*q))*math.cos(q),hy+hr*.75*math.sin(q)) for q in [k*math.pi/8 for k in range(16)]])
    g=f'<g filter="url(#wash)">{P(d,fill,"fill-rule=evenodd")}</g>'
    v=[]
    m=[mid(t/10) for t in range(0,10)]
    v.append(stroke([(x,y,2.4*(1-i/10)+.3) for i,(x,y) in enumerate(m)],seed))
    for i,t in enumerate([.13,.27,.42,.57,.72]):
        for s in (1,-1):
            x,y=mid(t);h=half(t+.1,0 if s>0 else 2)*.82
            ex,ey=x+ux*l*.15+nx*h*s,y+uy*l*.15+ny*h*s
            v.append(stroke([(x,y,1.3),((x+ex)/2+ux*-2,(y+ey)/2+uy*-2,.9),(ex,ey,.2)],seed+i,n=6))
    g+=f'<path d="{"".join(v)}" fill="{vein}" opacity=".85" filter="url(#line)"/>'
    # one lit edge on the midrib, left unpainted
    g+=P(stroke([(x+nx*1.8,y+ny*1.8,.9*(1-i/10)) for i,(x,y) in enumerate(m)],seed),light,'opacity=".55"')
    return g

def aubergine(x,y,l,w,ang,uid):
    """Hangs from (x,y) downwards, then turned by ang. One loaded stroke, its light left dry."""
    o=[]
    for i in range(49):
        q=i/48*2*math.pi
        t=(1-math.cos(q))/2
        h=w/2*(math.sin(math.pi*t**1.0)**.62)*(.58+.5*t) if 0<t<1 else 0
        o.append(((1 if q<math.pi else -1)*h+ .09*l*math.sin(math.pi*t),t*l))
    g=f'<g transform="translate({x} {y}) rotate({ang})">'
    g+=f'<linearGradient id="au{uid}" x1="0" x2="1" y1="0" y2=".25"><stop offset="0" stop-color="#25123b"/><stop offset=".34" stop-color="#6b3a8c"/><stop offset=".62" stop-color="#35194f"/><stop offset="1" stop-color="#180c28"/></linearGradient>'
    g+=f'<g filter="url(#wash)">{P(poly(o),f"url(#au{uid})")}</g>'
    g+=P(stroke([(-w*.02,l*.36,.5),(-w*.08,l*.5,w*.07),(-w*.1,l*.66,w*.08),(-w*.03,l*.8,.4)],uid,.3),"#cdb0e8",'opacity=".75" filter="url(#line)"')
    # calyx: pointed lobes and a bent stalk
    c=[];k=w*.36
    for i,(a,b) in enumerate([(-1,.10),(-.86,.30),(-.5,.13),(-.22,.36),(.12,.15),(.45,.33),(.7,.13),(1.02,.25),(.95,.04)]): c.append((a*k,b*l*.8))
    c+=[(k*.3,-l*.045),(-k*.3,-l*.045)]
    g+=f'<g filter="url(#line)">{P(poly(c),"#8a6fb0")}{P(stroke([(0,l*.03,w*.16),(w*.02,-l*.1,w*.12),(w*.12,-l*.2,w*.13)],uid),"#8a6fb0")}'
    g+=P(stroke([(-k*.5,l*.02,.6),(-k*.25,l*.13,1.3),(-k*.2,l*.22,.3)],3)+stroke([(k*.35,0,.6),(k*.45,l*.1,1.2),(k*.5,l*.2,.3)],4),"#4b3470")+'</g></g>'
    return g

def flower(x,y,r,rot,seed=1):
    g=f'<g transform="translate({x} {y}) rotate({rot})"><g filter="url(#petal)">'
    rr=random.Random(seed)
    for i in range(5):
        a=i*72+rr.uniform(-6,6);l=r*rr.uniform(.92,1.1)
        g+=f'<g transform="rotate({f(a)}) scale(1 .96)">'+P(f"M0 0C{f(-l*.62)} {f(-l*.28)} {f(-l*.5)} {f(-l*.82)} 0 {f(-l)}C{f(l*.46)} {f(-l*.8)} {f(l*.6)} {f(-l*.3)} 0 0Z",["#b596d8","#a686cc","#c0a4e0"][i%3])+P(stroke([(0,-l*.25,r*.13),(0,-l*.85,.2)],i),"#7450a0")+'</g>'
    g+='</g>'
    for i in range(5):
        g+=f'<g transform="rotate({i*72+20})">'+P(stroke([(0,0,r*.22),(0,-r*.24,r*.26),(0,-r*.43,r*.08)],i),["#f7c64e","#ffdd80"][i%2])+'</g>'
    return g+f'<circle r="{f(r*.1)}" fill="#a8671c"/></g>'

def scene():
    g='<rect width="393" height="852" fill="url(#dusk)"/><rect width="393" height="852" filter="url(#paper)"/>'
    # diluted ink, far off: bean canes tied at the top
    far="".join([stroke([(18,640,1.6),(44,566,1.3),(62,508,.8)],1),stroke([(52,640,1.8),(56,570,1.4),(58,505,.8)],2),stroke([(94,640,1.6),(72,566,1.3),(55,510,.8)],3),
      stroke([(118,640,1.3),(134,590,1),(147,541,.6)],4),stroke([(146,640,1.3),(144,590,1),(143,539,.6)],5),stroke([(172,640,1.3),(154,590,1),(140,543,.6)],6)])
    r=random.Random(5);lv=""
    for (x0,y0,x1,y1,n) in [(20,636,58,520,13),(93,636,62,524,12),(119,636,143,550,8),(170,636,146,552,8)]:
        for i in range(n):
            t=(i+.5)/n;x=x0+(x1-x0)*t+r.uniform(-7,7);y=y0+(y1-y0)*t;s=r.uniform(2.5,5)*(1.25-.6*t);a=r.uniform(0,6)
            lv+=stroke([(x,y,.3),(x+s*math.cos(a),y+s*math.sin(a)*.7,s),(x+2*s*math.cos(a),y+2*s*math.sin(a)*.7,.2)],i,n=5)
    g+=f'<g filter="url(#line)" opacity=".5">{P(far+lv,"#35255080")}{P(far,"#2c1d46")}</g>'
    # the ground, wet
    g+='<rect y="630" width="393" height="222" fill="url(#earth)"/>'
    # the near plant
    st="#1d1130"
    g+=f'<g filter="url(#line)">'+P(stroke([(344,870,13),(338,790,10),(348,700,8.5),(341,620,7),(350,560,5.5),(372,500,4.5)],8,.08),st)+P(stroke([(342,640,5),(318,654,3.5),(300,650,2)],9),st)+P(stroke([(345,590,4),(356,586,2.6),(366,594,1.8)],9),st)
    g+=P(stroke([(338,800,6),(318,806,4.5),(300,808,4)],3),st)+P(stroke([(345,690,1),(337,790,1.4),(342,852,1.6)],8),"#5d467f",'opacity=".6"')+'</g>'
    g+=leaf((349,568),(212,536),74,-16,4,"#33234e","#20133a",light="#4d3a6c")
    g+=leaf((350,560),(428,640),62,10,7,"#2b1c44")
    g+=leaf((340,646),(262,684),48,8,2,"#21143a","#120a20",[(287,668,3.4),(294,673,2)])
    g+=leaf((338,800),(408,870),74,-8,3,"#20133a","#120a20")
    g+=leaf((-16,876),(96,806),78,12,6,"#1f1338","#120a20")
    g+=leaf((20,880),(168,842),50,-10,9,"#2a1b45","#170d29")
    g+=aubergine(284,810,104,44,77,1)
    g+=flower(104,822,13,14,3)
    return g
def snail():
    return '<g transform="translate(311 647)" filter="url(#line)">'+P(stroke([(-9,5.6,.6),(-3,5.2,3),(5,5,3),(10,1.6,2.6),(11,-.6,1.8)],2,n=6),"#b9a0d6")+P(stroke([(10.6,0,.8),(13,-4.6,.5)],1,n=4)+stroke([(11.4,.2,.8),(15.4,-3,.5)],1,n=4),"#b9a0d6")+'<circle cx="-.5" cy="0" r="5.6" fill="#7a569f"/><path d="M-.4.2C.8-.8 1.8.8.6 1.8S-2.9 1.6-2.8-.4S-.4-4 1.8-3 4.4.8 3.2 3" fill="none" stroke="#f3cf7a" stroke-width=".9" stroke-linecap="round"/></g>'

def bar(x):
    g='<g id="bar">'
    # the rail runs on past the edges of the page
    g+=P(stroke([(-6,625.9,1.5),(120,626.1,1.3),(260,625.8,1.4),(400,626,1.3)],4,.3),"#8a76aa",'opacity=".75"')
    # still to come: dry underpainting
    g+=f'<g filter="url(#dry)">{P(stroke([(24,629.3,5.4),(110,629.6,6),(230,629,6),(330,629.5,6),(369,629.2,5)],6,.08,20),"#9884b8")}</g>'
    # done: one wet stroke
    n=max(2,int((x-24)/30)+1)
    pts=[(24+(x-24)*i/n,629.2+.35*math.sin(i*1.7),8.6+.7*math.sin(i*2.3)) for i in range(n+1)]
    pts[0]=(23,629.2,6)
    g+=f'<g filter="url(#wet)">{P(stroke(pts,7,.07,8),"#f4bd48")}</g>'
    if x>60:
        g+=P(stroke([(30,627.2,.3),(70,626.8,1.3),(150,627.3,1),(x-6,626.9,1.2)],8,.5),"#ffe39a")
        g+=P(stroke([(26,631.8,.3),(100,631.9,1.1),(170,631.4,.6),(x-2,631.9,1)],9,.5),"#c98426",'opacity=".8"')
    # the end of the book: a flower over the last of the line
    return g+'</g>'+flower(371,608,13.5,172,1)

def train(x):
    ink="#170c26"; g=f'<g id="train" transform="translate({f(x)} 625.4)">'
    g+='<ellipse cx="-30" cy="-6" rx="46" ry="15" fill="url(#glow)"/>'
    # smoke: three touches of a damp brush
    g+='<g filter="url(#smoke)">'+P(stroke([(-8,-16,2),(-14,-20.5,5),(-24,-22.5,7),(-37,-22,5),(-52,-24,1)],3,.2),"#c9b4e2",'opacity=".6"')+'</g>'
    g+='<g filter="url(#line)">'
    for i,cx in enumerate((-66,-45.4)):
        # coach: one flat stroke, the windows left open
        g+=P(f"M{cx} -11.2Q{cx+9} -12.5 {cx+18.6} -11.4L{cx+18.9} -2.1Q{cx+9} -1.6 {cx+.3} -2Z",ink)
        g+=P(stroke([(cx-1,-11.2,1.2),(cx+9,-12.5,2.4),(cx+19.8,-11.3,1.2)],i+2,.1,6),"#c4a9e4")
        for k in range(3): g+=f'<rect x="{f(cx+2+k*5.4)}" y="{f(-9.3-.2*(k==1))}" width="4" height="4.7" rx=".7" fill="{["#ffd874","#ffe7a6","#fdc759"][(k+i)%3]}"/>'
        g+=P(stroke([(cx+1.5,-3.1,.8),(cx+17.5,-3.2,.6)],3,n=4),"#8b62b4")
        for w in (4,14.8): g+=f'<circle cx="{f(cx+w)}" cy="-1.1" r="1.9" fill="{ink}"/><circle cx="{f(cx+w)}" cy="-1.1" r=".65" fill="#c4a9e4"/>'
        g+=P(stroke([(cx+18,-3.4,1.2),(cx+21.4,-3.4,1.2)],1,n=3),ink)
    # a reader in the second coach
    g+=f'<path d="M-36.9 -4.6C-36.9 -6.6 -36.4 -7.9 -35.6 -7.9S-34.4 -6.6 -34.4 -4.6Z" fill="{ink}"/>'
    # engine: cab, boiler, chimney, dome
    g+=P("M-24.6 -13.2L-14.4 -13.2L-14.2 -9.9Q-8 -10.6 -3.2 -9.9Q-.9 -8.6 -1 -6Q-1.1 -3.8 -2 -3L0 -.6L-3.4 -1.6L-24.2 -1.9Z",ink)
    g+=P(stroke([(-26,-13.1,1.3),(-20,-14.3,2.4),(-13,-13.2,1.3)],5,.1,6),"#c4a9e4")
    g+=P("M-7.6 -9.6L-8 -13.4L-9 -15.6L-3.4 -15.8L-4.4 -13.4L-4.3 -9.6Z",ink)+P(stroke([(-9.1,-15.6,1),(-3.3,-15.8,1)],2,n=4),"#c4a9e4")
    g+=P(stroke([(-13.4,-9.4,1),(-11.6,-11.4,2.6),(-9.9,-9.4,1)],2,n=4),"#f0b443")
    g+='<path d="M-22.6 -11.3H-16.6V-6.2H-22.6Z" fill="#ffe08a"/>'
    g+=P(stroke([(-13,-8.3,.5),(-8,-8.9,1.3),(-3.5,-8.2,.5)],2,n=5),"#8b62b4")
    for w,r in ((-20.6,2.5),(-14.2,2.5),(-7.6,1.8),(-3.6,1.5)): g+=f'<circle cx="{w}" cy="{f(.8-r)}" r="{r}" fill="{ink}"/><circle cx="{w}" cy="{f(.8-r)}" r=".7" fill="#c4a9e4"/>'
    g+='<circle cx="-1.2" cy="-7.4" r="1.6" fill="#fff0bd"/></g>'
    g+='<rect x="-67" y="-22" width="68" height="46" fill="transparent" pointer-events="all"/></g>'
    return g+f'<circle id="place" cx="{f(x)}" cy="629" r="1" fill="none"/>'

DIAL="M125 666.5Q133.5 658 145.5 658L247.5 658Q259.5 658 268 666.5L277 675.5Q285.5 684 285.5 696L285.5 752Q285.5 764 277 772.5L268 781.5Q259.5 790 247.5 790L145.5 790Q133.5 790 125 781.5L116 772.5Q107.5 764 107.5 752L107.5 696Q107.5 684 116 675.5Z"
def svg(x):
    defs='''<defs>
<linearGradient id="dusk" x1="0" y1="490" x2="0" y2="852" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3a2957"/><stop offset=".3" stop-color="#4c386e"/><stop offset=".42" stop-color="#57407a"/><stop offset=".55" stop-color="#3a2857"/><stop offset="1" stop-color="#281a3e"/></linearGradient>
<linearGradient id="earth" x1="0" x2="0" y1="0" y2="1"><stop offset=".03" stop-color="#24163a" stop-opacity="0"/><stop offset=".2" stop-color="#24163a" stop-opacity=".75"/><stop offset="1" stop-color="#24163a"/></linearGradient><linearGradient id="strip"><stop offset="0" stop-color="#45315f"/><stop offset=".5" stop-color="#35244f"/><stop offset="1" stop-color="#45315f"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ffcf6b" stop-opacity=".42"/><stop offset=".6" stop-color="#ffcf6b" stop-opacity=".13"/><stop offset="1" stop-color="#ffcf6b" stop-opacity="0"/></radialGradient>
<radialGradient id="dial" cx=".42" cy=".35" r=".8"><stop offset="0" stop-color="#503a70"/><stop offset=".7" stop-color="#412d5f"/><stop offset="1" stop-color="#362450"/></radialGradient>
<filter id="paper" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".004 .03" numOctaves="4" seed="8" result="a"/><feColorMatrix in="a" values="0 0 0 0 .09  0 0 0 0 .05  0 0 0 0 .16  2.6 0 0 0 -1.12" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="3"/><feColorMatrix values="0 0 0 0 .08  0 0 0 0 .04  0 0 0 0 .14  0 .6 0 0 -.24" result="c"/><feMerge><feMergeNode in="b"/><feMergeNode in="c"/></feMerge></filter>
<filter id="wash" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="4" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="12"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .41  0 0 0 0 .74  0 2.2 0 0 -1" result="t"/><feComposite in="t" in2="d" operator="in" result="bloom"/><feGaussianBlur in="d" stdDeviation="2.2" result="b"/><feComposite in="d" in2="b" operator="out"/><feColorMatrix values="0 0 0 0 .06  0 0 0 0 .03  0 0 0 0 .11  0 0 0 1.5 0" result="e"/><feComponentTransfer in="bloom" result="bl"><feFuncA type="linear" slope=".42"/></feComponentTransfer><feMerge><feMergeNode in="d"/><feMergeNode in="bl"/><feMergeNode in="e"/></feMerge></filter>
<filter id="line" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".22" numOctaves="2" seed="2"/><feDisplacementMap in="SourceGraphic" scale="1.1" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="petal" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="wet" x="-10" y="615" width="400" height="28" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".05 .2" numOctaves="2" seed="6"/><feDisplacementMap in="SourceGraphic" scale="1.8" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="smoke" x="-30%" y="-80%" width="160%" height="260%"><feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="3" seed="9"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".7"/></filter>
<filter id="dry" x="0" y="600" width="393" height="60" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".03 .55" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 5 0 0 -1.45" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
<filter id="edge" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="4" seed="21" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.4" result="b"/><feComposite in="d" in2="b" operator="out"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .18  0 0 0 1.5 0" result="e"/><feMerge><feMergeNode in="d"/><feMergeNode in="e"/></feMerge></filter>
</defs>'''.replace('id="dry" x="0" y="600" width="393" height="60" filterUnits="userSpaceOnUse"','id="dry" x="-10%" y="-60%" width="120%" height="220%"')
    g=scene()
    # the strip of the sentence buttons: one pass of a flat brush
    g+=f'<g filter="url(#edge)" opacity=".93">{P("M-12 690Q90 685 200 689T405 687L405 760Q300 763 190 759T-12 761Z","url(#strip)")}</g>'
    g+=f'<g filter="url(#edge)">{P(DIAL,"url(#dial)")}</g>'
    g+=P(stroke([(196.5,671,.8),(196.2,684,2.4),(196.6,699,1)],1)+stroke([(196.5,757,.8),(196.8,767,2.4),(196.4,776,1)],2),"#8a72ae")
    g+=snail()+bar(x)+train(x)
    # the sheet, with a wet lower edge
    g+=f'<g filter="url(#edge)">{P("M-20 -20H413V486Q404 501 372 499Q290 496 200 501T24 499Q-8 501 -20 484Z","#251838")}</g>'
    return f'<svg style="left:0;top:0" width="393" height="852" viewBox="0 0 393 852">{defs}{g}</svg>'

def font(fam,w,p): return '@font-face{font-family:"%s";font-weight:%d;src:url(data:font/woff2;base64,%s) format("woff2")}'%(fam,w,base64.b64encode(open("fonts/"+p,"rb").read()).decode())
fonts="".join([font("Alegreya",400,"alegreya/files/alegreya-latin-400-normal.woff2"),font("Alegreya",700,"alegreya/files/alegreya-latin-700-normal.woff2"),font("Alegreya Sans",400,"alegreya-sans/files/alegreya-sans-latin-400-normal.woff2"),font("Alegreya Sans",500,"alegreya-sans/files/alegreya-sans-latin-500-normal.woff2")])
css=fonts+'''
body{background:#1a1028}#screen{background:#3a2957;color:#f8edd8;font-family:"Alegreya Sans",sans-serif;font-variant-numeric:lining-nums;word-spacing:.08em}
.i{stroke-width:2.2}.head h1{font-family:Alegreya,serif;font-size:23px}.head p{font-size:15.5px;color:#b3a3cb}
.chn{font-size:15.5px;color:#ddd0ec}.chn span{color:#a897c2}
.text{font-family:Alegreya,serif;font-size:20.5px;color:#a392be}.text b{color:#f8edd8}.text mark{background:#f4c25a;color:#21132f;border-radius:5px 3px 6px 3px;padding:0 4px}
.word{font-family:Alegreya,serif;font-size:65px;letter-spacing:-.5px;color:#fff4dc}
.speed{font-size:14px;color:#cdbde2}.speed b{font-family:Alegreya,serif;font-size:35px;color:#fff4dc}
.sent{font-size:14.5px;color:#e2d6f0}.sent svg{color:#f4c96c}.half svg{color:#f4c96c}
.stat{font-size:13.5px;color:#c0b0d8}.stat b{font-family:Alegreya,serif;font-size:19px;color:#f8edd8}.one{font-family:Alegreya,serif;font-size:18px;color:#f6cd74}
'''
for name,x in (("middle",237.9),("start",37.8)):
    h=open(f"../common/base/{name}.html").read()
    h=h.replace("</style>",css+"</style>",1)
    h=re.sub(r'<svg style="left:0;top:0".*?</svg>(?=<button class="sent prev")','',h,flags=re.S)
    h=re.sub(r'(<div id="screen">)<div style="left:0;right:0;top:0;height:500px[^>]*></div>',lambda m:m[1]+svg(x),h)
    open(name+".html","w").write(h)
