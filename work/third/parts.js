

const ns = 'http://www.w3.org/2000/svg';



const BAKED = true;
export const baked = () => BAKED;
let serial = 0;
export const uid = () => 'mv' + (++serial) + '-';
export const clamp = (x,min=0,max=1) => Math.max(min, Math.min(max,x));
export function ramp(a,b,x) {
  const t = clamp((x-a)/(b-a));
  return t*t*(3-2*t);
}
export const attr = (e, attrs) => {
  for (const [key,value] of Object.entries(attrs)) e.setAttribute(key,value);
  return e;
};
export function svg(name,attrs={},parent) {
  const e = attr(document.createElementNS(ns,name), attrs);
  parent?.append(e);
  return e;
}
export function data(node) {
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(node));
}
export async function read(id) {
  const result = await fetch(new URL('../cards/'+id+'/block-layout.svg', import.meta.url));
  if (!result.ok) throw Error(id+' 원본을 읽지 못했어.');
  const doc = new DOMParser().parseFromString(await result.text(), 'image/svg+xml');
  doc.documentElement.setAttribute('data-third', id);
  const art = doc.documentElement.querySelector('svg');
  if (!art) throw Error(id+' 그림 칸을 찾을 수 없어.');
  return {card:doc.documentElement,art};
}
export async function imageOf(card) {
  const img = new Image();
  const id = card.getAttribute('data-third');
  if (BAKED && id) img.src = new URL('baked/'+id+'.webp', import.meta.url);
  else {
    img.src = data(card);
    if (id) globalThis.__thirdBake?.(id, img.src);
  }
  img.draggable = false;
  await img.decode();
  return img;
}
export function stage(art) {
  const layer = svg('svg',{viewBox:'0 0 400 559','aria-hidden':'true',preserveAspectRatio:'none'});
  layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden';
  const frame = svg('g',{transform:'translate(4.301 6.011) scale(.97849)'},layer);
  const view = svg('svg',Object.fromEntries(['x','y','width','height','viewBox'].map(k=>[k,art.getAttribute(k)])),frame);
  view.style.overflow='hidden';
  return {layer,view};
}
