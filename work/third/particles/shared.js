export const tau=Math.PI*2;
export const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export function seed(n){
  return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
}
export function layer(face){
  const canvas=document.createElement('canvas');
  const res=2;
  canvas.width=400*res;
  canvas.height=559*res;
  canvas.style.cssText='position:absolute;inset:0;pointer-events:none;width:100%;height:100%;z-index:3';
  canvas.setAttribute('aria-hidden','true');
  face.append(canvas);
  const c=canvas.getContext('2d');
  c.scale(res,res);
  return c;
}
