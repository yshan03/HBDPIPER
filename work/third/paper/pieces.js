
import {svg, data, imageOf, baked} from '../parts.js';
export {svg, read, uid, ramp, clamp, stage} from '../parts.js';





const PRINTED=['4-3'];
const counts=new WeakMap();
export function piece(art,nodes,parent,attrs={}) {
  const width=+art.getAttribute('width'), height=+art.getAttribute('height');
  const id=art.ownerDocument?.documentElement.getAttribute('data-third');
  const listed=PRINTED.includes(id);
  const n=counts.get(art)||0;
  if(listed)counts.set(art,n+1);
  if(listed&&baked())
    return svg('image',{width,height,href:new URL('../baked/pieces/'+id+'-'+n+'.webp',import.meta.url).href,...attrs},parent);
  const layer=svg('svg',{width,height,viewBox:art.getAttribute('viewBox')});
  layer.append(art.querySelector('defs').cloneNode(true), ...nodes.map(n=>n.cloneNode(true)));
  const href=data(layer);
  if(listed)globalThis.__thirdBake?.(id+'-'+n,href);
  return svg('image',{width,height,href,...attrs},parent);
}

export async function install(face,card,layer,wrap) {
  const original=face.querySelector('img');
  const image=await imageOf(card);
  image.alt=original.alt;
  original.replaceWith(image);
  if(wrap) wrap.append(layer);
  else face.insertBefore(layer,face.querySelector('.holo'));
}

export function seconds(dt) {
  return Math.min(Math.max(dt || 0, 0), .05);
}
