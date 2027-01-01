// Hand-placed points -> a line with changing width. Points: [x,y,w,k] ; k=1 is a sharp break.
let WANDER=1.5;export const still=()=>{WANDER=0};const wob=x=>noise(x*17)+.5*noise(x*17*2.3+300);
export function sample(P,step=.8){
  const n=P.length,out=[];
  const tan=i=>{ if(P[i][3])return null; const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];return [(b[0]-a[0]),(b[1]-a[1])]};
  for(let i=0;i<n-1;i++){const p=P[i],q=P[i+1],d=Math.hypot(q[0]-p[0],q[1]-p[1]);
    const nd=t=>{const l=Math.hypot(...t)||1;return [t[0]/l*d*.33,t[1]/l*d*.33]};
    const ch=[q[0]-p[0],q[1]-p[1]];
    const t0=nd(tan(i)||ch),t1=nd(tan(i+1)||ch);
    const a=[p[0]+t0[0],p[1]+t0[1]],b=[q[0]-t1[0],q[1]-t1[1]],m=Math.max(2,Math.ceil(d/step));
    for(let j=i?1:0;j<=m;j++){const t=j/m,u=1-t,s=t*t*(3-2*t),v=Math.min(1,t*4,u*4)*WANDER,bx=-ch[1]/(d||1)*v*wob(t*d/8+p[0]*3.1+p[1]),by=ch[0]/(d||1)*v*wob(t*d/8+p[0]*3.1+p[1]);
      out.push([u*u*u*p[0]+3*u*u*t*a[0]+3*u*t*t*b[0]+t*t*t*q[0]+bx,u*u*u*p[1]+3*u*u*t*a[1]+3*u*t*t*b[1]+t*t*t*q[1]+by,p[2]+(q[2]-p[2])*s])}}
  return out}
const f=v=>+v.toFixed(2);
const smooth=A=>A.map((p,i)=>{if(i==0||i==A.length-1)return p;const a=A[i-1],b=A[i+1];return[(a[0]+2*p[0]+b[0])/4,(a[1]+2*p[1]+b[1])/4]});
export function outline(S,{cap0=1,cap1=1}={}){
  let L=[],R=[];const n=S.length;
  S.forEach((p,i)=>{const a=S[Math.max(0,i-2)],b=S[Math.min(n-1,i+2)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
    // the two sides wander a little on their own
    const w=p[2]/2,q=.2*p[2]*noise(p[0]+p[1]*1.3),r=.2*p[2]*noise(p[0]-p[1]*1.7+500);
    L.push([p[0]+dy*(w+q),p[1]-dx*(w+q)]);R.push([p[0]-dy*(w+r),p[1]+dx*(w+r)])});
  for(let k=0;k<3;k++){L=smooth(L);R=smooth(R)}
  R.reverse();const w1=S[n-1][2]/2,w0=S[0][2]/2;
  const pt=A=>A.map(p=>`L${f(p[0])} ${f(p[1])}`).join("");
  return `M${f(L[0][0])} ${f(L[0][1])}${pt(L.slice(1))}A${f(w1)} ${f(w1)} 0 0 1 ${f(R[0][0])} ${f(R[0][1])}${pt(R.slice(1))}A${f(w0)} ${f(w0)} 0 0 1 ${f(L[0][0])} ${f(L[0][1])}Z`}
export const line=S=>"M"+S.map(p=>`${f(p[0])} ${f(p[1])}`).join("L");
export function cut(S,t){ // first part of a sampled line, t 0..1 by length
  let len=[0];for(let i=1;i<S.length;i++)len.push(len[i-1]+Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1]));
  const L=len.at(-1)*t;return S.filter((_,i)=>len[i]<=L+1e-6)}
export const cutX=(S,x)=>S.filter(p=>p[0]<=x);

const h1=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)-.5};
function noise(x){const o=(s,k)=>{const a=x/s+k,i=Math.floor(a),t=a-i,u=t*t*(3-2*t);return h1(i)*(1-u)+h1(i+1)*u};return o(17,0)*.7+o(7,91)*.45}
// gold pools in the corner between two lines that leave one point
export function pool(J,a,b,wa,wb,r){
  const A=Math.atan2(a[1]-J[1],a[0]-J[0]),B=Math.atan2(b[1]-J[1],b[0]-J[0]);let d=B-A;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;
  if(Math.abs(d)>2.7||Math.abs(d)<.15)return"";const s=Math.sign(d),w=(wa+wb)/4;const m=A+d/2,k=w/Math.sin(Math.abs(d)/2);
  const c=[J[0]+Math.cos(m)*k,J[1]+Math.sin(m)*k],R=r*(1+.6*Math.cos(d)*.5);
  const e=(t,sg,w0)=>[c[0]+Math.cos(t)*R,c[1]+Math.sin(t)*R];const p=e(A),q=e(B);
  let P=[J,p,c,q];return `M${f(J[0])} ${f(J[1])}L${f(p[0])} ${f(p[1])}Q${f(c[0])} ${f(c[1])} ${f(q[0])} ${f(q[1])}Z`}
