from make import *
def rr(x,y,w,h,f): # a small worn stone, for a colour
    return f'<path transform="translate({x} {y}) scale({w/178:.3f} {h/132:.3f}) translate(-107.5 -658)" d="{STONE}" fill="{f}"/>'
h=P['hull'];rim=hx(.76,.115,74)
icon=f'''<svg id="icon" style="left:40px;top:44px" width="108" height="108" viewBox="0 0 120 120" role="img" aria-label="App icon"><defs><clipPath id="ic"><rect width="120" height="120" rx="28"/></clipPath>{grad('isky',0,120,[(0,n(.285),1),(48,n(.37),1),(80,n(.475,.025),1),(80.1,n(.40,.023),1),(120,n(.285),1)])}{grad('imt',26,80,[(26,n(.31),1),(54,n(.335),.95),(76,n(.4),0)])}
<radialGradient id="ih"><stop stop-color="{P['lamp']}" stop-opacity=".7"/><stop offset=".4" stop-color="{P['lamp']}" stop-opacity=".25"/><stop offset="1" stop-color="{P['ember']}" stop-opacity="0"/></radialGradient>
<radialGradient id="lg"><stop stop-color="{P['lamp']}" stop-opacity=".9"/><stop offset=".4" stop-color="{P['lamp']}" stop-opacity=".4"/><stop offset="1" stop-color="{P['lamp']}" stop-opacity="0"/></radialGradient><radialGradient id="glass" gradientUnits="userSpaceOnUse" cx="0" cy="-12.8" r="7"><stop stop-color="{hx(.94,.10,92)}"/><stop offset="1" stop-color="{hx(.835,.14,77)}"/></radialGradient></defs>
<g clip-path="url(#ic)"><rect width="120" height="120" fill="url(#isky)"/><path d="M76 82C85 74 88 62 90 50C92 38 97 30 104 28C112 26 118 32 124 42V82Z" fill="url(#imt)"/><path d="M-8 82C2 70 6 54 10 44C14 34 22 32 28 40C33 48 34 62 46 78L50 82Z" fill="url(#imt)"/>
<circle cx="70" cy="47" r="58" fill="url(#ih)"/>
<path d="M-4 69C18 72 44 71 70 61C67 73 58 81 44 85C26 88 8 88 -4 87Z" fill="{h}"/><path d="M69 61.6C50 68.6 24 71 6 69.6C28 74 54 71 69 61.6Z" fill="{rim}"/>
<path d="M44 69C50 50 58 30 71 13" stroke="{h}" stroke-width="3.2" stroke-linecap="round" fill="none"/>
<g transform="translate(70 77) scale(2.35)">{lantern(14)}</g>
<g stroke="{P['lamp']}" stroke-linecap="round" fill="none"><path d="M58 87q11 1.6 24 .2" stroke-width="3.6"/><path d="M61 95q9 -1.4 19 .2" stroke-width="3.2" opacity=".85"/><path d="M56 103q12 1.4 23 0" stroke-width="3" opacity=".6"/><path d="M63 111q7 -1 15 .2" stroke-width="2.6" opacity=".38"/></g></g></svg>'''
def spruce(x,y,t,f,l=0): # one tree, uneven on both sides
    q=[(0,-1),(-.05,-.86),(-.11,-.78),(-.06,-.76),(-.15,-.6),(-.1,-.59),(-.22,-.4),(-.14,-.4),(-.27,-.18),(-.18,-.19),(-.3,0),(.28,0),(.17,-.17),(.25,-.19),(.13,-.37),(.2,-.41),(.09,-.57),(.14,-.62),(.05,-.75),(.08,-.8),(.02,-.9)]
    return f'<path d="M'+'L'.join(f'{x+(a+l*b*.06)*t*(1+.1*math.sin(i*2.3+x)):.1f} {y+b*t:.1f}' for i,(a,b) in enumerate(q))+f'Z" fill="{f}" stroke="{f}" stroke-width=".8" stroke-linejoin="round"/>'
pine=n(.30,.035,178)
cover=f'''<svg style="left:18px;top:18px" width="104" height="156" viewBox="0 0 104 156" role="img" aria-label="Cover of Walden"><defs><clipPath id="cv"><path d="M3 0H98Q104 0 104 6V150Q104 156 98 156H3Q0 156 0 153V3Q0 0 3 0Z"/></clipPath>{grad('cs',0,102,[(0,hx(.50,.095,42),1),(62,hx(.63,.105,56),1),(102,hx(.76,.09,74),1)])}{grad('cw',102,156,[(102,hx(.62,.045,150),1),(156,n(.42,.045,190),1)])}</defs><g clip-path="url(#cv)">
<rect width="104" height="103" fill="url(#cs)"/><circle cx="67" cy="73" r="9.5" fill="{hx(.93,.06,88)}"/>
<path d="M0 96C10 90 20 93 31 90C44 86 56 92 70 89C84 86 94 91 104 88V103H0Z" fill="{hx(.47,.05,110)}"/>
{spruce(10,104,46,pine,1)}{spruce(24,104,33,pine)}{spruce(36,104,23,pine,-1)}{spruce(97,104,37,pine,-1)}{spruce(85,104,22,pine)}
<rect y="102" width="104" height="54" fill="url(#cw)"/><g transform="translate(0 205) scale(1 -1)" opacity=".34">{spruce(10,103,34,pine,1)}{spruce(24,103,25,pine)}{spruce(36,103,17,pine)}{spruce(97,103,28,pine)}{spruce(85,103,16,pine)}</g>
<g stroke="{hx(.93,.06,88)}" stroke-linecap="round" fill="none"><path d="M59 108q8 .8 17 0" stroke-width="1.8" opacity=".9"/><path d="M62 114q5 -.7 11 .1" stroke-width="1.6" opacity=".7"/><path d="M57 121q8 .8 15 0" stroke-width="1.5" opacity=".5"/><path d="M63 129q4 -.6 10 0" stroke-width="1.3" opacity=".32"/></g>
<text x="52" y="29" text-anchor="middle" font-size="25" font-weight="600" letter-spacing="-.3" fill="{P['cream']}">Walden</text>
<path d="M0 0H5V156H0Z" fill="{h}" opacity=".16"/></g></svg>'''
sw=[P['night'],P['button'],P['mist'],P['cream'],P['lamp'],P['ember']]
colours=''.join(f'<div style="position:absolute;left:{40+i*58}px;top:270px;width:58px"><svg width="46" height="42" viewBox="0 0 46 42"><g>{rr(1,1,44,40,c)}</g></svg></div>' for i,c in enumerate(sw))
html=f'''<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Readalez</title><style>{fonts([400,500,600])}
*{{box-sizing:border-box;margin:0;padding:0}}body{{background:{P['night']}}}button{{font:inherit;border:0}}svg{{display:block}}
#strip{{position:relative;width:786px;height:372px;overflow:hidden;background:linear-gradient({n(.258)},{n(.275)} 45%,{n(.325,.023)} 78%,{n(.285)});color:{P['cream']};font-family:Newsreader,serif}}
#strip>*,.card>*{{position:absolute}}.name{{left:168px;top:52px;font-size:62px;line-height:80px;font-weight:600;letter-spacing:-1px}}
.card{{left:436px;top:44px;width:310px;height:268px;border-radius:22px;background:linear-gradient({n(.33,.022)},{n(.355,.023)})}}
.t{{left:140px;top:24px;font-size:25px;line-height:28px;font-weight:600}}.au{{left:140px;top:54px;font-size:15px;line-height:20px;color:{P['soft']}}}.pc{{left:140px;top:120px;font-size:17px;line-height:22px}}
.go{{left:18px;top:192px;width:274px;height:58px;border-radius:24px/27px;background:{P['lamp']};color:{n(.2)};font-size:19px;font-weight:600;text-align:center}}</style>
<div id="strip">{icon}<div class="name">Readalez</div>{colours}
<div class="card">{cover}<div class="t">Walden</div><div class="au">Henry David Thoreau</div><div class="pc">62%</div>
<svg style="left:140px;top:146px" width="152" height="26" viewBox="0 0 152 26"><defs>{grad('x',0,1,[(0,'#000',1)])}<radialGradient id="dot"><stop stop-color="{P['lamp']}" stop-opacity=".8"/><stop offset="1" stop-color="{P['lamp']}" stop-opacity="0"/></radialGradient></defs><path d="M94 12.4H152V13.8H94Z" fill="{n(.58,.02)}"/><path d="M0 13C10 11.9 40 11.7 94 11.5V14.7C40 14.5 10 14.3 0 13Z" fill="{hx(.74,.12,74)}"/><circle cx="94.2" cy="13" r="12" fill="url(#dot)"/><circle cx="94.2" cy="13" r="4.2" fill="{P['core']}"/></svg>
<button class="go">Continue</button></div></div></html>'''
open(f'{out}/strip.html','w').write(html)
