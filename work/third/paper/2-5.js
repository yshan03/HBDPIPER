import {read,stage,piece,svg,install,seconds,ramp} from './pieces.js';

export async function mount(face,ctx){
  const {card,art}=await read('2-5');
  const {layer,view}=stage(art);
  const parts=[...art.children];
  if(!parts[25].querySelector('path[d^="M85,93"]'))throw Error('달리기 그림을 확인해 줘.');
  const belts=[];

  for(const [a,b,speed] of [[4,5,65],[5,18,36],[18,19,212],[19,22,325]]){
    const strip=svg('g',{},view);
    const tile=piece(art,parts.slice(a,b),strip);
    const prev=tile.cloneNode();prev.setAttribute('x','-340');strip.append(prev);
    belts.push({strip,speed,x:0});
  }
  const shadow=svg('ellipse',{cx:176,cy:177,rx:97,ry:6,fill:'#533665',opacity:.24},view);
  const runner=svg('g',{},view);
  const lines=piece(art,[parts[22]],runner);

  function cut(index,colors,edge){
    const fill=parts[index].cloneNode(true),ink=parts[index+1].cloneNode(true);
    for(const pass of fill.children)
      [...pass.children].forEach((n,i)=>{if(!colors.includes(i))n.remove()});
    [...ink.children].forEach((n,i)=>{if(i!==edge)n.remove()});
    return piece(art,[fill,ink],runner);
  }
  const tail=cut(23,[0,1],0),farEar=cut(23,[2,3],1);
  const rear=cut(23,[4],2),fore=cut(29,[0],0);
  piece(art,parts.slice(25,27),runner);
  const ear=piece(art,parts.slice(27,29),runner);
  const front=cut(29,[1],1),hind=cut(29,[2],2);
  piece(art,parts.slice(31,34),runner);

  const feet=[
    [fore,147,126,-38,14,.82,8],[front,134,121,-43,9,0,-9],
    [rear,220,145,34,12,.33,19],[hind,211,150,31,17,.51,-7]
  ];
  const flecks=feet.map(()=>Array.from({length:4},(_,i)=>svg('ellipse',{
    fill:['#fff1c9','#bca2ef','#fff8d7','#775bb3'][i],rx:i%2?4:2.5,ry:1.45
  },view)));
  parts.slice(4,34).forEach(n=>n.remove());
  await install(face,card,layer);
  let speed=0,phase=0;
  return (u,v,dt)=>{
    dt=seconds(dt);
    const r=ctx.reduced?0:Math.min(1,Math.hypot(u,v));
    speed+=(r-speed)*(1-Math.exp(-dt*9));
    const run=ramp(.015,.22,speed);
    const cadence=run*(1.25+1.55*speed);
    phase=(phase+dt*cadence)%1;
    const stride=75+67*speed;
    for(const b of belts){
      b.x=(b.x+dt*b.speed/325*stride*cadence)%340;
      b.strip.setAttribute('transform','translate('+b.x+' 0)');
    }
    const angle=phase*2*Math.PI;
    const height=10-run*(5+speed*5)+(3+speed*3)*run*Math.cos(2*angle);
    const dx=-speed*23;
    const lean=-.15+.045*run*Math.sin(2*angle);
    const cos=Math.cos(lean),sin=Math.sin(lean);
    runner.setAttribute('transform','translate('+dx+' '+height+') rotate('+(lean*180/Math.PI)+' 215 145)');
    shadow.setAttribute('cx',176+dx);
    shadow.setAttribute('opacity',.18+.009*height);
    lines.setAttribute('opacity',speed);
    ear.setAttribute('transform','rotate('+(run*6*Math.sin(2*angle-.9))+' 123 70)');
    farEar.setAttribute('transform','rotate('+(run*6*Math.sin(2*angle-1.4))+' 117 70)');
    tail.setAttribute('transform','rotate('+(10+run*6*Math.sin(angle-1.2))+' 235 112)');
    feet.forEach(([foot,x,y,ox,oy,delay,rest],i)=>{
      const t=(phase-delay+1)%1;
      const stance=.37-.11*speed;

      const flight=Math.max(0,(t-stance)/(1-stance));
      const swing=Math.sin(flight*Math.PI);
      const reach=t<stance?stride*(t-stance/2):
        stride*stance/2*Math.cos(Math.PI*flight)+(10+speed*10)*Math.sin(2*Math.PI*flight);
      const forward=rest+run*reach;
      const ground=(i%2?178:172)-height-145-run*swing*(i<2?26:15);

      const px=cos*(x+forward-215)+sin*ground+215-x;
      const py=cos*ground-sin*(x+forward-215)+145-y;
      const a=Math.atan2(py,px)-Math.atan2(oy,ox);
      const k=Math.hypot(px,py)/Math.hypot(ox,oy);
      const c=Math.cos(a),s=Math.sin(a),q=(k-1)/(ox*ox+oy*oy);
      const m=1+q*ox*ox,n=q*ox*oy,h=1+q*oy*oy;
      foot.setAttribute('transform','translate('+x+' '+y+') matrix('+
        [c*m-s*n,s*m+c*n,c*n-s*h,s*n+c*h,0,0].join(' ')+') translate('+-x+' '+-y+')');
      flecks[i].forEach((e,j)=>{
        const z=(t-stance)/.52;
        const visible=run>.2&&z>0&&z<1;
        e.setAttribute('opacity',visible?run*(1-z)*.86:0);
        if(visible)e.setAttribute('transform','translate('+(x+dx+rest+stride*stance/2+z*(31+j*12))+' '+(177-(10+j*4)*4*z*(1-z))+') rotate('+(j*33+z*160)+')');
      });
    });
  };
}
