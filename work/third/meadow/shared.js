import {read,svg,stage,data,imageOf,attr,clamp,ramp,uid} from '../parts.js';
export {read,svg,stage,data,imageOf,attr,clamp,ramp,uid};
export const tick = dt => clamp(dt || 1/60,.001,.05);
export const mix = (a,b,f) => a+(b-a)*f;
export const pose = (el,s) => el.setAttribute('transform',s);
export const at = (x,y) => 'translate('+x+' '+y+')';
export const scale = s => ' scale('+s+')';


export function mark(node,parent){
  const [,x,y,s]=node.getAttribute('transform').match(/translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)/).map(Number);
  const src=node.querySelector('image');
  const width=+src.getAttribute('width'),height=+src.getAttribute('height');
  const wrap=svg('svg',{viewBox:'0 0 '+width+' '+height,width,height});
  node.removeAttribute('transform');
  wrap.append(node);
  const image=svg('image',{x:-width/2,y:-height/2,width,height,href:data(wrap)},parent);
  const cx=x+width*s/2,cy=y+height*s/2;
  const origin=at(cx,cy)+scale(s);
  pose(image,origin);
  return {image,cx,cy,s,origin};
}
export async function baseLayer(img,card,layer){
  const base=await imageOf(card);
  base.alt=img.alt;
  img.replaceWith(base,layer);
}
