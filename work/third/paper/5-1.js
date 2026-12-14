import {svg,read,uid,ramp,stage,piece,install,seconds} from './pieces.js';

export async function mount(face,ctx) {
  if(ctx.back) return ()=>{};
  const [{card,art},fox]=await Promise.all([read('5-1'),read('5-2')]);
  const shell=art.querySelector('g[transform="rotate(-12 175 104)"]');
  const eyes=[...fox.art.querySelector('g[transform="scale(1)"]').children].slice(33,43);
  if (eyes[2].getAttribute('fill')!=='url(#art-iris)' || !shell)
    throw Error('하이퍼볼과 조로아 원본을 확인해 줘.');
  const {layer,view}=stage(art);
  const body=svg('g',{},view);

  const half=top=>{
    const clone=shell.cloneNode(true);
    clone.removeAttribute('transform');
    const [ink,line]=clone.children;
    for(const pass of ink.children){
      [...pass.children].forEach((n,i)=>{ if(top?i===0:i!==0)n.remove(); });
    }
    if(!top) [...line.children].slice(1).forEach(n=>n.remove());
    line.firstElementChild.setAttribute('d',`M105,104 A70,70 0 0 ${top?1:0} 245,104`);
    return clone;
  };
  const id=uid();
  const defs=svg('defs',{},layer);
  const aperture=svg('clipPath',{id:id+'c'},defs);
  const gap=svg('path',{},aperture);
  const tint=svg('radialGradient',{id:id+'light',cx:'.5',cy:'.8',r:'.62'},defs);
  for (const [offset,col] of [[0,'#865777'],[.6,'#483252'],[1,'#170e2c']])
    svg('stop',{offset,'stop-color':col},tint);
  const peek=svg('g',{'clip-path':'url(#'+id+'c)'},body);
  svg('rect',{x:104,y:48,width:142,height:68,fill:'url(#'+id+'light)'},peek);
  const gaze=svg('g',{},peek);
  piece(fox.art,eyes,gaze);
  piece(art,[half(false)],body);
  svg('path',{d:'M106 104 Q175 109 244 104',fill:'none',stroke:'#20152d','stroke-width':3},body);
  const lid=svg('g',{},body);
  piece(art,[half(true)],lid);
  const led=svg('circle',{cx:175,cy:104,r:9,fill:'#ffe888',opacity:0},lid);
  led.style.filter='drop-shadow(0 0 4px #ffe888)';
  const grass=[shell.nextElementSibling,shell.nextElementSibling.nextElementSibling];
  piece(art,grass,view);
  [shell,...grass].forEach(n=>n.remove());
  await install(face,card,layer);
  face.querySelector('.holo').style.setProperty('--h-sh-body','linear-gradient(transparent,transparent)');
  face.append(layer);
  let open=0,time=0;
  return (u=0,v=0,dt)=>{
    const step=seconds(dt);
    time+=step;
    const target=ramp(.24,.77,Math.hypot(u,v));
    open+=(target-open)*(ctx.reduced?1:1-Math.exp(-step*11));
    const rock=ctx.reduced?0:Math.sin(time*2.75)*(1-open)*2.85;
    const h=43*open;
    led.setAttribute('opacity',ramp(.04,.25,Math.hypot(u,v))*(1-open)*.88);

    body.setAttribute('transform',`rotate(${rock+u*3} 175 174) rotate(-12 175 104)`);
    lid.setAttribute('transform',`translate(175 ${104-h}) scale(1 ${1-open*.36}) translate(-175 -104)`);
    gap.setAttribute('d',`M105 105Q101 ${105-h*.7} 105 ${103-h}H245Q249 ${105-h*.7} 245 105Z`);
    gaze.setAttribute('transform',`translate(${175+u*4} ${87+v*2}) rotate(8) scale(1 .93) translate(-186 -117)`);
    peek.setAttribute('opacity',ramp(.05,.26,open));
  };
}
