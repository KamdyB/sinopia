export const PI = Math.PI;
export const cl = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const sm = (a: number, b: number, v: number) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const lr = (a: number, b: number, t: number) => a + (b - a) * t;
export function rng(s: number) { return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function pts(kind: string, tear: number, r: () => number, w: number, h: number) {
 const P: number[][] = [];
 if (kind === 'jag' || kind === 'rect') { const q=20; for(let s=0;s<4;s++) for(let j=0;j<q;j++){const t=j/q,px=tear*(2+r()*10)*(r()>.9?2.2:1);let x:number,y:number;if(s===0){x=t*100;y=px/h*100}else if(s===1){x=100-px/w*100;y=t*100}else if(s===2){x=100-t*100;y=100-px/h*100}else{x=px/w*100;y=100-t*100}P.push([x,y]);}}
 else if(kind==='hex'){const V=[[50,0],[100,25],[100,75],[50,100],[0,75],[0,25]];for(let i=0;i<6;i++){const p=V[i],n=V[(i+1)%6];for(let j=0;j<10;j++){const t=j/10;P.push([lr(p[0],n[0],t),lr(p[1],n[1],t)]);}}}
 else {let mn=[9e9,9e9],mx=[-9e9,-9e9];const raw:number[][]=[];for(let i=0;i<72;i++){const t=i/72*2*PI,x=16*Math.pow(Math.sin(t),3),y=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));raw.push([x,y]);mn=[Math.min(mn[0],x),Math.min(mn[1],y)];mx=[Math.max(mx[0],x),Math.max(mx[1],y)];}raw.forEach(p=>P.push([(p[0]-mn[0])/(mx[0]-mn[0])*100,(p[1]-mn[1])/(mx[1]-mn[1])*100]));}
 return P;
}
export const str=(P:number[][])=>'polygon('+P.map(p=>p[0].toFixed(2)+'% '+p[1].toFixed(2)+'%').join(',')+')';
export function crumple(n:number,kind:string,cx:number,w:number,h:number,r:()=>number){const P:number[][]=[],a0=kind==='hex'||kind==='heart'?-PI/2:-3*PI/4;for(let j=0;j<n;j++){const th=a0+j/n*2*PI,rad=16+r()*18+(r()>.82?12:0);P.push([cx+Math.cos(th)*rad/w*100,50+Math.sin(th)*rad/h*100]);}return P;}
export function scrapClips(kind:string,tear:number,seed:number,w:number,h:number,side:string){const r=rng(seed),P=pts(kind,tear,r,w,h),cx=side==='l'?92:side==='r'?8:50;return{clip:str(P),c0:str(crumple(P.length,kind,cx,w,h,r)),ox:cx};}
