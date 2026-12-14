
import {svg, data, imageOf} from '../parts.js';
export {svg, read, uid, ramp, clamp, stage} from '../parts.js';

export function piece(art,nodes,parent,attrs={}) {
  const width=+art.getAttribute('width'), height=+art.getAttribute('height');
  const layer=svg('svg',{width,height,viewBox:art.getAttribute('viewBox')});
  layer.append(art.querySelector('defs').cloneNode(true), ...nodes.map(n=>n.cloneNode(true)));
  return svg('image',{width,height,href:data(layer),...attrs},parent);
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
