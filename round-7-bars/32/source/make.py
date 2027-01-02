import re
base=open('../common/base/middle.html').read(); st=open('../common/base/start.html').read()
# let the mountains show softly through the two side bands
band='fill="#29203a"/>'
assert base.count(band)==1
m=base.replace(band,'fill="#2b2140" fill-opacity=".5"/>')
open('middle.src.html','w').write(m)
# the start screen: same light and colours as the middle one, since the scene is the same
s=m
for a,b in [('Chapter 10</span>Baker Farm','Chapter 1</span>Economy'),('>62%<','>4%<'),('<b>3:23</b>','<b>1:20:15</b>'),('<b>2:33:15</b>','<b>6:27:09</b>'),('left:203.9px;top:612px','left:3.8px;top:612px')]:
    assert s.count(a)==1 and b in st; s=s.replace(a,b)
open('start.src.html','w').write(s)

L="M-30 660C-14 640 2 631 16 622C30 612 41 604 57 602C68 600 75 604 84 610C93 615 99 625 110 629C121 632 128 638 136 649C146 662 150 680 160 697C172 718 184 752 204 788L204 830H-30Z"
R="M430 640C414 633 404 622 390 618C377 614 368 611 357 614C344 617 338 628 327 634C317 639 311 642 304 653C296 666 293 684 284 700C274 722 262 750 244 786L244 830H430Z"
F="M120 700C140 672 158 660 172 651C183 644 191 641 201 643C213 645 220 654 233 657C250 661 262 655 274 659C290 664 300 676 320 700V800H120Z"
scene=f'''<svg style="left:0;top:500px" width="393" height="352" viewBox="0 500 393 352" aria-hidden="true"><defs>
<linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="588" x2="0" y2="700"><stop offset="0" stop-color="#211b34"/><stop offset=".25" stop-color="#352a4b"/><stop offset=".55" stop-color="#543f66"/><stop offset="1" stop-color="#7d5873"/></linearGradient>
<radialGradient id="dusk" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(262 672) scale(120 52)"><stop offset="0" stop-color="#e09a8c" stop-opacity=".62"/><stop offset=".5" stop-color="#b0788a" stop-opacity=".3"/><stop offset="1" stop-color="#7d5873" stop-opacity="0"/></radialGradient>
<linearGradient id="ml" gradientUnits="userSpaceOnUse" x1="40" y1="600" x2="70" y2="815"><stop offset="0" stop-color="#33284a"/><stop offset=".5" stop-color="#2a2140"/><stop offset=".85" stop-color="#2e2444"/><stop offset="1" stop-color="#352a4b"/></linearGradient>
<linearGradient id="mr" gradientUnits="userSpaceOnUse" x1="350" y1="610" x2="330" y2="810"><stop offset="0" stop-color="#43345a"/><stop offset=".45" stop-color="#362a4d"/><stop offset="1" stop-color="#312746"/></linearGradient>
<linearGradient id="mf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d4669"/><stop offset=".5" stop-color="#755470"/></linearGradient>
<linearGradient id="wat" gradientUnits="userSpaceOnUse" x1="0" y1="775" x2="0" y2="852"><stop offset="0" stop-color="#372b4d"/><stop offset=".45" stop-color="#2b2240"/><stop offset="1" stop-color="#1f182f"/></linearGradient>
<radialGradient id="sheen" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(218 792) scale(84 44)"><stop offset="0" stop-color="#b87f88" stop-opacity=".6"/><stop offset=".5" stop-color="#86607a" stop-opacity=".3"/><stop offset="1" stop-color="#5a4467" stop-opacity="0"/></radialGradient>
<radialGradient id="lamp"><stop offset="0" stop-color="#ffc98c" stop-opacity=".55"/><stop offset="1" stop-color="#ffc98c" stop-opacity="0"/></radialGradient>
<filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="3" seed="8"/><feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".45"/></filter>
<filter id="b1" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="2.4 .7"/></filter>
<filter id="b5" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="mist" x="-30%" y="-150%" width="160%" height="400%"><feGaussianBlur stdDeviation="12 4"/></filter>
<clipPath id="cl"><path d="{L}"/></clipPath><clipPath id="cr"><path d="{R}"/></clipPath></defs>
<rect y="586" width="393" height="266" fill="url(#sky)"/><rect y="600" width="393" height="160" fill="url(#dusk)"/>
<g filter="url(#b1)"><path d="M128 609C170 606 214 610 262 607C292 606 318 608 340 606C316 612 284 611 256 613C212 616 168 612 128 609Z" fill="#2c2341" opacity=".75"/><path d="M168 619C204 616 240 620 300 616C282 622 246 623 218 623C198 624 182 622 168 619Z" fill="#a87286" opacity=".4"/><path d="M196 644C226 641 262 643 302 640C284 647 238 648 196 644Z" fill="#d2938d" opacity=".42"/></g>
<path d="{F}" fill="url(#mf)" filter="url(#rough)"/>
<ellipse cx="225" cy="684" rx="95" ry="12" fill="#a5748a" opacity=".3" filter="url(#mist)"/>
<path d="{R}" fill="url(#mr)" filter="url(#rough)"/>
<g clip-path="url(#cr)"><g filter="url(#b5)"><path d="M350 612C340 628 322 640 312 658C302 682 296 704 276 746C300 720 318 690 330 664C338 646 350 634 350 612Z" fill="#6b4f70" opacity=".45"/><path d="M366 612C362 650 340 690 320 840H400V650C384 640 376 628 366 612Z" fill="#2a2040" opacity=".5"/></g></g>
<path d="{L}" fill="url(#ml)" filter="url(#rough)"/>
<g clip-path="url(#cl)"><g filter="url(#b5)"><path d="M62 600C78 618 92 634 104 646C124 668 140 700 168 742C152 690 142 654 118 630C100 618 82 604 62 600Z" fill="#5d4669" opacity=".5"/><path d="M58 604C60 640 34 676 10 840H150C116 740 84 660 58 604Z" fill="#211a35" opacity=".4"/></g></g>
<path d="M-10 814C24 812 52 805 84 799C114 794 140 786 172 782H250C280 785 304 793 334 797C360 801 380 807 403 808V860H-10Z" fill="url(#wat)" filter="url(#b1)"/>
<g filter="url(#mist)"><path d="M-20 808C30 806 70 796 130 788" stroke="#4a3a5d" stroke-width="7" opacity=".4" fill="none"/><path d="M262 786C310 792 350 800 410 804" stroke="#46365a" stroke-width="6" opacity=".12" fill="none"/></g>
<rect y="740" width="393" height="112" fill="url(#sheen)"/>
<g filter="url(#b1)"><path d="M236 803C262 801 284 803 304 802C284 806 256 806 236 803Z" fill="#c68d8c" opacity=".3"/><path d="M118 810C134 808 150 810 166 809C150 812 132 812 118 810Z" fill="#a37285" opacity=".3"/><path d="M214 836C248 833 286 836 318 834C290 839 246 839 214 836Z" fill="#8a647c" opacity=".3"/><path d="M84 841C112 839 140 841 166 840C142 844 108 844 84 841Z" fill="#6d5171" opacity=".35"/></g>
<g id="boat" transform="translate(203 819) scale(.5)">
<path d="M-42 4C-20 6 24 6 40 4C34 9 18 12 0 12C-20 12 -36 9 -42 4Z" fill="#1c152b" opacity=".6" filter="url(#b1)"/>
<path d="M-20 7L-10 7L-12 19L-17 19Z" fill="#ffc98c" opacity=".3" filter="url(#b1)"/>
<path d="M44 -24L61 5" stroke="#211829" stroke-width="1.8" stroke-linecap="round"/>
<path d="M-12 -3L-13 -19.5C2 -21.5 16 -20.5 25 -18.5C30 -16 32 -10 32 -3Z" fill="#765460"/>
<path d="M-12 -3C2 -7 20 -7 32 -4V-2H-12Z" fill="#4a3446"/>
<path d="M-1 -20.4C4 -16 5 -9 4.5 -3M10 -20.6C15 -16 16 -9 15.5 -3M20.5 -19.6C25 -15 26 -9 25.5 -3" fill="none" stroke="#3a2838" stroke-width="1.7"/>
<path d="M-25 -3C-26 -13 -21 -20 -14 -20C-8 -20 -5 -12 -5.5 -3Z" fill="#2a1b2a" stroke="#93696a" stroke-width="1.8"/>
<circle cx="-15" cy="-9" r="17" fill="url(#lamp)"/><circle cx="-15" cy="-9" r="3.3" fill="#ffd9a4"/>
<path d="M-65 -15C-48 -7 -30 -4 -6 -3.6C18 -3.3 36 -5 52 -12L55 -11C53 -3 46 2.5 38 4C14 5.5 -18 5.5 -40 4C-50 2 -58 -6 -65 -15Z" fill="#211829"/>
<path d="M-64 -14.5C-48 -7 -30 -4.3 -6 -3.8C18 -3.5 36 -5 52 -11.8" fill="none" stroke="#9a6e70" stroke-width="1.3" opacity=".8"/></g>
</svg>'''
for p in (62,4):
    open(f'scene-{p}.svg','w').write(scene)
    x=round(24+345*p/100,1)
    open(f'bar-{p}.svg','w').write(f'''<svg role="slider" tabindex="0" aria-label="Place in the book" aria-valuemin="0" aria-valuemax="100" aria-valuenow="{p}" style="left:0;top:594px" width="393" height="64" viewBox="0 0 393 64"><defs><linearGradient id="fill" gradientUnits="userSpaceOnUse" x1="24" y1="0" x2="369" y2="0"><stop offset="0" stop-color="#ffc27e"/><stop offset="1" stop-color="#ffd9a6"/></linearGradient></defs>
<path d="M24 35H369" stroke="#1b142b" stroke-opacity=".6" stroke-width="10" stroke-linecap="round"/><path d="M24 35H369" stroke="#786a8e" stroke-width="6" stroke-linecap="round"/><path d="M24 35H{x}" stroke="url(#fill)" stroke-width="6" stroke-linecap="round"/>
<circle cx="{x}" cy="35" r="12" fill="#1b142b" fill-opacity=".6"/><circle cx="{x}" cy="35" r="10" fill="#ffecd2"/><circle id="place" cx="{x}" cy="35" r="1" fill="none"/><rect x="{round(x-22,1)}" y="13" width="44" height="44" fill="transparent"/></svg>''')
