import math,random
R=random.Random(33)
f=lambda v:('%.2f'%v).rstrip('0').rstrip('.')
def smooth(p,close=True):
    n=len(p);o='M%s %s'%(f(p[0][0]),f(p[0][1]))
    for i in range(n if close else n-1):
        a,b,c,d=[p[(i+k)%n] if close else p[max(0,min(n-1,i+k))] for k in(-1,0,1,2)]
        o+='C'+' '.join(f(v) for v in(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1]))
    return o+('Z' if close else '')
def stroke(cx,cy,w,h,slope=0):
    n=max(6,int(w/11));top=[];bot=[];ph=R.random()*6
    for i in range(n+1):
        t=i/n;x=cx-w/2+w*t;e=math.sin(math.pi*t)**.7
        m=cy+slope*(t-.5)+math.sin(t*5+ph)*h*.22
        top.append((x,m-h/2*e*R.uniform(.55,1.2)));bot.append((x,m+h/2*e*R.uniform(.45,1.1)))
    return smooth(top+bot[::-1])
def band(cx,cy,w,h,cols,op,k=4):
    o=''
    for i in range(k):
        o+='<path d="%s" fill="%s" opacity="%s"/>'%(stroke(cx+R.uniform(-.28,.28)*w,cy+R.uniform(-.5,.5)*h,w*R.uniform(.45,.85),h*R.uniform(.35,.8),R.uniform(-1,1)),R.choice(cols),f(op*R.uniform(.7,1.1)))
    return o
def scene(top,low):
    s='<svg style="left:0;top:500px" width="393" height="352" viewBox="0 500 393 352"><defs>'
    s+=f'<linearGradient id="s-sky" x1="0" y1="574" x2="0" y2="630" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2d2441" stop-opacity="0"/><stop offset=".3" stop-color="#32284a"/><stop offset=".62" stop-color="#48395f"/><stop offset="1" stop-color="#725571"/></linearGradient>'
    s+=f'<linearGradient id="s-wat" x1="0" y1="627" x2="0" y2="657" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4a3854"/><stop offset=".3" stop-color="#34284a"/><stop offset="1" stop-color="{low}"/></linearGradient>'
    s+='<radialGradient id="s-glow" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(330 628) scale(210 30)"><stop offset="0" stop-color="#e8a98f" stop-opacity=".5"/><stop offset=".5" stop-color="#b87888" stop-opacity=".25"/><stop offset="1" stop-color="#a96a86" stop-opacity="0"/></radialGradient>'
    s+='<linearGradient id="s-m1" x1="0" y1="607" x2="0" y2="629" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4b3b62"/><stop offset="1" stop-color="#6b5070"/></linearGradient><linearGradient id="s-m2" x1="0" y1="612" x2="0" y2="629" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4b3b60"/><stop offset="1" stop-color="#674d6d"/></linearGradient>'
    s+='<filter id="s-b" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="2 .6"/></filter><filter id="s-b2" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation=".5"/></filter></defs>'
    s+='<rect y="574" width="393" height="55" fill="url(#s-sky)"/><rect y="596" width="393" height="33" fill="url(#s-glow)"/><g filter="url(#s-b)">'
    dark=['#3a2e50','#3f3256','#372b4c'];mid=['#8a647f','#7a5a7a'];lit=['#c98f90','#d9a08f','#b87f8a']
    s+=band(70,600,210,4.5,dark,.75,5)+band(250,597.5,230,4,dark,.7,5)+band(150,609,190,4,dark,.6,4)
    s+=band(320,604,170,3.6,mid,.7,4)+band(345,608.5,130,2.6,lit,.6,4)+band(60,612,150,2.4,mid,.45,3)+band(236,613,120,2,mid,.5,3)+'</g>'
    far=[(-20,631),(-20,622),(8,620.4),(30,617.4),(46,613.4),(58,611.6),(70,612.9),(84,615.6),(104,618.2),(128,621.4),(156,624.6),(190,627),(214,631)]
    near=[(206,631),(222,627.4),(243,625),(262,621.6),(277,617.2),(288,615.4),(299,611.4),(309,609.6),(321,609.9),(331,608),(341,609.4),(351,613),(366,615.2),(384,616),(414,619.5),(414,631)]
    s+=f'<g filter="url(#s-b2)"><path d="{smooth(far)}" fill="url(#s-m2)"/><path d="{smooth(near)}" fill="url(#s-m1)"/></g>'
    s+='<rect y="628" width="393" height="32" fill="url(#s-wat)"/>'
    # mist hides where the land meets the water
    s+='<g filter="url(#s-b)">'+band(110,625,250,3.4,['#80617c','#8a6880'],.6,5)+band(310,624.5,220,3.4,['#9a7082','#8a6880'],.6,5)+band(90,641,130,1.3,['#6a5070'],.5,3)+band(320,640,120,1.5,['#a87884','#8a6478'],.5,3)+band(290,646.5,90,1.1,['#7a5a74'],.45,2)+'</g>'
    return s+f'<rect y="656" width="393" height="0" fill="{low}"/></svg>'
def line(x0,x1,y,h):
    r=h/2;x0+=r;x1-=r;n=max(1,int((x1-x0)/14));T=[];B=[]
    for i in range(n+1):
        x=x0+(x1-x0)*i/n;k=0 if i in(0,n) else .28
        T.append((x,y-r+R.uniform(-k,k)));B.append((x,y+r+R.uniform(-k,k)))
    A=lambda p:'A%s %s 0 0 1 %s %s'%(f(r),f(r),f(p[0]),f(p[1]))
    return smooth(T,False)+A(B[-1])+smooth(B[::-1],False).replace('M','L',1)+A(T[0])+'Z'
def boat():
    hull='M-70.6 -10.9C-62 -7.6 -52 -5.6 -37 -5.1C-21 -4.8 -7 -6.4 3.4 -10.2L5 -9.1C2.6 -4.7 -2.6 -.8 -9 1.2C-25 2.3 -46 2.4 -56.6 1.1C-63.4 -1.1 -68.6 -5.3 -71.8 -9.8Z'
    cab='M-52.6 -4.6C-53.4 -10.6 -52.2 -15.6 -48.2 -16.7C-40 -18.1 -29 -18 -20.6 -17.3C-23.6 -15.8 -24.9 -10.4 -24.7 -4.2Z'
    door='M-24.7 -4.2C-25 -10.6 -23.6 -16.9 -20.5 -17.2C-17 -17.3 -14.7 -11.6 -14.9 -5.2Z'
    o='<path d="M-57.5 -14.6L-71 -4.3" stroke="#8c6058" stroke-width="1.1" stroke-linecap="round"/><path d="M-70.6 -5C-73.6 -3.5 -76.9 -1 -78.8 1.6C-75.9 1.5 -72.4 -1.1 -70 -4.1Z" fill="#6d4a50"/>'
    o+=f'<path d="{cab}" fill="url(#b-mat)"/><g clip-path="url(#b-cab)" fill="none">'
    for i in range(-1,12):
        x=-55+i*3.1
        o+=f'<path d="M{f(x)} -3.5L{f(x+6.5+R.uniform(-.4,.4))} -19M{f(x+6)} -3.5L{f(x-.5+R.uniform(-.4,.4))} -19" stroke="#4f3444" stroke-width=".42" opacity=".6"/>'
    for x in(-43.6,-34):
        o+=f'<path d="M{x} -4C{x-.9} -10 {x-.2} -15.4 {x+2.4} -18.6" stroke="#4a303f" stroke-width="1.1"/><path d="M{x+.9} -4C{x} -10 {x+.7} -15.4 {x+3.3} -18.6" stroke="#dca272" stroke-width=".5" opacity=".8"/>'
    o+='</g>'
    o+=f'<path d="{door}" fill="url(#b-in)"/><path d="M-24.7 -4.4C-25 -10.6 -23.6 -16.9 -20.5 -17.2C-17 -17.3 -14.7 -11.6 -14.9 -5.2" fill="none" stroke="#5b3b43" stroke-width="1.3" stroke-linecap="round"/>'
    o+=f'<path d="{hull}" fill="url(#b-hull)"/><path d="M-69 -7.9C-60 -4.3 -50 -2.5 -37 -2.1C-22 -1.9 -8 -3.1 2.2 -6.5" fill="none" stroke="#79504f" stroke-width=".7" opacity=".85"/>'
    o+='<path d="M-70.6 -10.7C-62 -7.4 -52 -5.4 -37 -4.9C-21 -4.6 -7 -6.2 3.6 -10" fill="none" stroke="#a87460" stroke-width="1.1" stroke-linecap="round"/><path d="M-15.5 -5.4C-9 -6 -3 -7.6 3.2 -9.9" fill="none" stroke="#ffc98a" stroke-width="1" stroke-linecap="round"/>'
    # bow lantern, hung from a bent pole
    o+='<path d="M-6.6 -6.9C-6.4 -12 -6 -18.4 -4.4 -20.6C-3 -22.1 -1 -21.9 0 -20.4L0 -18.6" fill="none" stroke="#3a2634" stroke-width="1.1" stroke-linecap="round"/>'
    o+='<path d="M-2 -18.2L2 -18.2C3 -16.4 3 -13.9 1.9 -12.2L-1.9 -12.2C-3 -13.9 -3 -16.4 -2 -18.2Z" fill="#ffe3a6"/><path d="M-2.2 -18.3H2.2M-1.9 -12H1.9" stroke="#3a2634" stroke-width="1.1" stroke-linecap="round"/>'
    return o
def bar(p):
    x=24+345*p/100
    s=f'<svg role="slider" tabindex="0" aria-label="Place in the book" aria-valuemin="0" aria-valuemax="100" aria-valuenow="{p}" style="left:0;top:594px" width="393" height="64" viewBox="0 0 393 64"><defs>'
    s+='<linearGradient id="b-hull" x1="0" y1="-10" x2="0" y2="2" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#53353f"/><stop offset="1" stop-color="#2b1c2e"/></linearGradient><linearGradient id="b-mat" x1="0" y1="-18" x2="0" y2="-4" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#c48f6e"/><stop offset=".45" stop-color="#9b6c5d"/><stop offset="1" stop-color="#664552"/></linearGradient>'
    s+='<linearGradient id="b-in" x1="0" y1="-17" x2="0" y2="-4" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e79a58"/><stop offset=".6" stop-color="#ffd088"/><stop offset="1" stop-color="#ffdf9f"/></linearGradient><clipPath id="b-cab"><path d="M-52.6 -4.6C-53.4 -10.6 -52.2 -15.6 -48.2 -16.7C-40 -18.1 -29 -18 -20.6 -17.3C-23.6 -15.8 -24.9 -10.4 -24.7 -4.2Z"/></clipPath>'
    s+='<linearGradient id="b-fill" x1="24" y1="0" x2="238" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f5bd72"/><stop offset="1" stop-color="#ffd184"/></linearGradient><radialGradient id="b-lamp"><stop offset="0" stop-color="#ffc985" stop-opacity=".5"/><stop offset="1" stop-color="#ffbd85" stop-opacity="0"/></radialGradient><filter id="b-soft" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="1 .6"/></filter></defs>'
    s+=f'<path d="{line(x-4,369,36.5,3.4)}" fill="#8b7595"/><path d="{line(24,x+1,36.5,4.8)}" fill="url(#b-fill)"/>'
    s+=f'<g transform="translate({f(x)} 35)"><g filter="url(#b-soft)"><path d="M-62 5.2C-45 4.6 -18 4.6 -4 5.2C-12 9.4 -48 9.8 -62 5.2Z" fill="#1f1730" opacity=".6"/><path d="{stroke(0,8,11,1.5)}" fill="#ffc985" opacity=".7"/><path d="{stroke(-.6,11.6,7.5,1.3)}" fill="#ffc985" opacity=".45"/></g><circle cx="0" cy="-15" r="12" fill="url(#b-lamp)"/>{boat()}</g>'
    return s+f'<circle id="place" cx="{f(x)}" cy="35" r="1" fill="none"/><rect x="{f(x-22)}" y="10" width="44" height="44" fill="transparent"/></svg>'
for p,t,l in((62,'#211b34','#1d172c'),(4,'#241c33','#1f1930')):
    R.seed(33);open(f'scene-{p}.svg','w').write(scene(t,l))
    R.seed(7);open(f'bar-{p}.svg','w').write(bar(p))
