// parse "M x y C ..." paths, sample y at x
export const segs=d=>{const n=d.match(/-?\d+(\.\d+)?/g).map(Number);let p=[n[0],n[1]],o=[];for(let i=2;i+5<n.length;i+=6){o.push([p,[n[i],n[i+1]],[n[i+2],n[i+3]],[n[i+4],n[i+5]]]);p=[n[i+4],n[i+5]]}return o};
const B=(a,b,c,d,t)=>{const u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d};
export const yAt=(d,x)=>{for(const s of segs(d)){if(x>=s[0][0]&&x<=s[3][0]){let l=0,h=1;for(let i=0;i<40;i++){const m=(l+h)/2;B(s[0][0],s[1][0],s[2][0],s[3][0],m)<x?l=m:h=m}return B(s[0][1],s[1][1],s[2][1],s[3][1],l)}}return NaN};
export const down=(d,y=860)=>d+` L400 ${y} L-7 ${y}Z`;
