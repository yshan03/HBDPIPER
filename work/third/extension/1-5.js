import {read,stage,svg,piece,seconds,ramp,uid} from '../paper/pieces.js';

export async function mount(face,ctx){
  const {art}=await read('1-5');
  const {layer,view}=stage(art);
  const parts=[...art.children];
  if(!parts[16]?.getAttribute('d')?.startsWith('M132,131'))throw Error('1-5 원화 레이어를 확인해 줘.');
  const id=uid()+'focus',defs=svg('defs',{},view);
  const blur=svg('feGaussianBlur',{stdDeviation:0},svg('filter',{id},defs));
  const fields=piece(art,parts.slice(1,7),view);
  const actor=piece(art,parts.slice(7,20),view);
  piece(art,[parts[20]],view).style.mixBlendMode='multiply';
  layer.style.opacity=0;
  face.insertBefore(layer,face.querySelector('.holo'));
  let near=0;
  return (u,v,dt)=>{
    const goal=ramp(.04,.98,Math.abs(v));
    if(near===goal)return;
    near+=(goal-near)*(ctx.reduced?1:1-Math.exp(-seconds(dt)*8));
    if(Math.abs(goal-near)<.0005)near=goal;
    layer.style.opacity=ramp(0,.025,near);
    const size=1+1.35*near;
    const bounce=ctx.reduced?0:Math.sin(near*Math.PI*3)*Math.sin(near*Math.PI)*6;
    actor.setAttribute('transform',`translate(${168+2*near} ${119-19*near-bounce}) scale(${size}) translate(-168 -119)`);
    if(near>0){
      fields.setAttribute('filter','url(#'+id+')');
      blur.setAttribute('stdDeviation',near*2.2);
      fields.setAttribute('transform',`translate(170 105) scale(${1+.09*near}) translate(-170 -105)`);
    }else{
      fields.removeAttribute('filter');
      fields.removeAttribute('transform');
    }
  };
}
