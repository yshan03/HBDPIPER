import {svg,read,ramp,stage,piece,install,seconds} from './pieces.js';


export async function mount(face,ctx) {
  if(ctx.back) return ()=>{};
  const {card,art}=await read('4-3');
  const bird=art.querySelector('g[transform="translate(0.0 0) scale(1)"]');
  const parts=[...bird.children];
  if(!parts[8]?.getAttribute('d')?.startsWith('M48,6') || !parts[18]?.getAttribute('transform')?.includes('scale(-1 1)'))
    throw Error('4-3 날개 레이어를 확인해 줘.');
  const {view,layer}=stage(art);
  layer.style.overflow=view.style.overflow='visible';
  const wings=[];
  for(const side of [-1,1]) {
    const wing=svg('g',{},view);
    const wingParts=side<0?parts.slice(8,18):[...parts[18].children];
    const print=nodes=>{
      if(side<0)return piece(art,nodes,wing);
      const reverse=parts[18].cloneNode(false);
      reverse.append(...nodes.map(n=>n.cloneNode(true)));
      return piece(art,[reverse],wing);
    };
    const printed=print(wingParts.slice(0,4));
    const crest=print(wingParts.slice(4));
    const thickness=printed.cloneNode(false);
    thickness.setAttribute('transform','translate(0 2.4)');
    thickness.setAttribute('style','filter:brightness(0) invert(96%) sepia(22%)');
    wing.prepend(thickness);
    wings.push({wing,crest,side,hinge:side<0?154:186});
  }
  const body=piece(art,parts.slice(19),view);
  parts.slice(8).forEach(n=>n.remove());
  await install(face,card,layer,ctx.wrap);
  let lift=0,lean=0;
  return (u=0,v=0,dt)=>{
    const t=ctx.reduced?1:1-Math.exp(-seconds(dt)*12);
    lift+=(ramp(.035,.9,Math.hypot(u,v))-lift)*t;
    lean+=(u-lean)*t;
    body.setAttribute('transform','translate('+(-lean*3)+' '+(-lift*3)+')');
    body.style.filter='drop-shadow('+(-lean*3)+'px '+(lift*4)+'px 2px rgba(56,22,35,'+(.31*lift)+'))';
    for(const {wing,crest,side,hinge} of wings) {
      const amount=Math.max(0,lift+.21*side*lean);
      const sx=1+.51*amount;
      const sy=1+.06*amount;
      const angle=-side*(5.4*amount+2*v*lift);
      wing.setAttribute('transform',`translate(${hinge} 111) rotate(${angle}) scale(${sx} ${sy}) translate(${-hinge} -111)`);
      wing.style.filter=`drop-shadow(${-lean*4}px ${2+amount*7}px ${1+amount*3}px rgba(45,19,49,${.17+.18*lift}))`;
      wing.firstChild.setAttribute('opacity',amount);
      crest.setAttribute('transform','translate('+(-lean*1.6)+' '+(-2.7*amount)+')');
      crest.style.filter='drop-shadow(0 '+(2.7*amount)+'px 1px rgba(82,36,27,'+(.36*amount)+'))';
    }
  };
}
