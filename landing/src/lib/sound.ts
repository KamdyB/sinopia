let ctx: AudioContext | null=null; let on=false; try{on=localStorage.getItem('sinopia-sound')==='1'}catch{}
export const soundOn=()=>on;
export function setSound(v:boolean){on=v;try{localStorage.setItem('sinopia-sound',v?'1':'0')}catch{}}
export function scratch(d=0.4,v=0.05){if(!on)return;try{ctx=ctx||(new (window.AudioContext)());const n=Math.floor(ctx.sampleRate*d),b=ctx.createBuffer(1,n,ctx.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n)*(0.55+0.45*Math.sin(i/160));const s=ctx.createBufferSource();s.buffer=b;const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=2800;f.Q.value=.9;const g=ctx.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(ctx.destination);s.start()}catch{}}
