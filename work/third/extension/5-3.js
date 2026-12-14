

import {read,svg,stage,data,clamp,ramp,uid,attr,at,pose,mix} from '../meadow/shared.js';
import {secretCard} from './5-3-eye.js?v=3';
import {install,piece} from '../paper/pieces.js';

function glyph(node,art,view){
  const [x,y,rot,s]=node.getAttribute('transform').match(/-?[\d.]+/g).map(Number);
  const g=svg('g',{},view);
  const print=node.cloneNode(true);
  print.removeAttribute('transform');
  const tile=svg('svg',{width:240,height:240,viewBox:'-60 -60 120 120'});
  tile.append(art.querySelector('defs').cloneNode(true),print);
  const attrs={x:-60,y:-60,width:120,height:120,href:data(tile)};
  const shade=svg('image',{...attrs,opacity:0},g);
  svg('image',attrs,g);
  node.setAttribute('opacity','.12');
  pose(g,at(x,y)+' rotate('+rot+') scale('+s+')');
  return {g,shade,x,y,r:s*20.5,rot,s,ox:x,oy:y,vx:0,vy:0,spin:0,a:0};
}


function tumble(bodies,u,v,dt){
  const steps=Math.ceil(dt*120),h=dt/steps;
  for(let k=0;k<steps;k++){
    for(const p of bodies){
      p.vx=(p.vx+u*1030*h)*(1-h*.91);
      p.vy=(p.vy+(v*940+150)*h)*(1-h*.91);
      p.x+=p.vx*h;p.y+=p.vy*h;
      p.a+=p.spin*h;p.spin*=1-h*1.8;
    }
    for(let pass=0;pass<3;pass++){
      for(let i=0;i<bodies.length;i++){
        const p=bodies[i];
        for(let j=-1;j<i;j++){

          const b=j<0?{x:58,y:74,r:37,vx:0,vy:0}:bodies[j];
          const dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy)||.01;
          const gap=p.r+b.r-d;
          if(gap<=0)continue;
          const nx=dx/d,ny=dy/d,w=j<0?1:b.r/(p.r+b.r);
          const speed=(b.vx-p.vx)*nx+(b.vy-p.vy)*ny;
          const f=Math.max(0,speed)*(speed<40?1:1.42);
          p.x+=w*nx*gap;p.y+=w*ny*gap;
          p.vx+=w*nx*f;p.vy+=w*ny*f;
          p.spin+=ny*f*.39;
          if(j>=0){
            b.x-=(1-w)*nx*gap;b.y-=(1-w)*ny*gap;
            b.vx-=(1-w)*nx*f;b.vy-=(1-w)*ny*f;b.spin-=ny*f*.39;
          }
        }
      }


      for(const p of bodies){
        const x=clamp(p.x,p.r,340-p.r),y=clamp(p.y,p.r,210-p.r);
        if(x!==p.x){p.vx*=-.37;p.vy*=.97;p.spin=.68*p.spin+.32*p.vy*(x<100?-1:1)}
        if(y!==p.y){p.vy*=-.37;p.vx*=.97;p.spin=.68*p.spin+.32*p.vx*(y<100?1:-1)}
        p.x=x;p.y=y;
      }
    }
  }
}

async function prize(face,ctx){
  const layer=svg('svg',{viewBox:'0 0 400 559','aria-hidden':true});
  layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5';
  face.append(layer);
  const spark=svg('path',{fill:'#fff5c6',d:'M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9'},layer);
  const back=ctx.backSrc;
  const draw=(parent,href)=>svg('image',{x:-200,y:-279.5,width:400,height:559,href},parent);
  const hint=svg('g',{},layer);
  svg('rect',{x:-219,y:-299,width:438,height:598,rx:40,fill:'#ffeb9c'},hint);
  draw(hint,back);



  hint.style.display=spark.style.display='none';
  const dim=svg('rect',{width:400,height:559,rx:18,fill:'#20132e',opacity:0},layer);
  const deck=svg('g',{},layer);
  deck.style.display='none';
  const paper={x:-200,y:-279.5,width:400,height:559,rx:20};
  for(let i=6;i>=1;i--){
    svg('rect',{...paper,x:-200+i*1.5,y:-279.5+i*4,fill:'#1c1048',opacity:.08},deck);
  }
  svg('rect',{...paper,y:-273,fill:'#d1a982'},deck);
  svg('rect',{...paper,stroke:'#fff2ba','stroke-width':5,fill:'#fff5e3'},deck);
  const reverse=draw(deck,back);
  const final=svg('g',{},deck);
  const paintEye=await secretCard(final,ctx.ext);
  const foil=uid()+'foil',shimmer=svg('linearGradient',{id:foil,x2:1,y2:'.42'},layer);
  for(const [offset,opacity] of [[0,0],[.37,.02],[.49,.53],[.6,.07],[1,0]])
    svg('stop',{offset,'stop-color':'#fffaed','stop-opacity':opacity},shimmer);
  const gloss=svg('rect',{...paper,fill:'url(#'+foil+')'},deck);

  let phase='hidden',age=0;
  function close(){
    phase='hidden';age=0;idle=false;
    ctx.aim(0,0);
  }
  function advance(){
    if(phase==='hidden'){
      phase='back';
    }else if(phase==='back'){
      phase='reveal';

      ctx.aim(0,0);
    }else return close();
    age=0;
  }
  ctx.tap=({x,y})=>{
    const px=x*400,py=y*559;
    if(phase==='hidden'){
      if(Math.hypot(px-98,py-124)>=50)return false;
      advance();
    }else if(phase==='back'){
      if(Math.abs(px-208)>108||Math.abs(py-279)>146)close();
      else advance();
    }else close();
    return true;
  };
  let idle=false;
  function paint(dt,light,t,u,v){
    if(phase==='hidden'&&idle&&!light)return;
    idle=phase==='hidden'&&!light;
    if(age>=.72&&phase!=='hidden'){
      if(phase==='reveal')paintEye(u,v);
      return;
    }
    age+=dt;
    const hidden=phase==='hidden';
    hint.style.display=spark.style.display=!hidden||!light?'none':'';
    deck.style.display=hidden?'none':'';
    if(hidden){
      dim.setAttribute('opacity',0);
      pose(hint,at(98,124)+' rotate(-15) scale('+.042*light+')');
      pose(spark,at(106,114)+' scale('+light*(ctx.reduced?1:.68+.31*Math.sin(5*t))+')');
      return;
    }
    const flip=phase==='reveal',f=ctx.reduced?1:ramp(0,flip ? .72 : .57,age);
    dim.setAttribute('opacity',flip ? .21+.62*f : .21*f);
    const showFront=flip&&f>=.5;
    reverse.style.display=showFront?'none':'';
    final.style.display=showFront?'':'none';
    if(showFront)paintEye(u,v);
    const size=flip?mix(.465,.945,f):mix(.035,.465,f),arc=Math.sin(Math.PI*f);
    const x=flip?mix(208,200,f):mix(98,208,f)+arc*25;
    const y=flip?mix(279,279.5,f):mix(124,279,f)-arc*18;
    const rotation=flip?-5+5*f:mix(-18,-5,f);
    pose(deck,at(x,y)+' rotate('+rotation+') scale('+size*(flip?Math.max(.02,Math.abs(Math.cos(f*Math.PI))):1)+' '+size+')');
    gloss.setAttribute('opacity',flip ? .85*arc : .18+.78*arc);
  }
  return {paint,revealed:()=>phase==='reveal'};
}

export async function mount(face,ctx){
  const {card,art}=await read('5-3');
  const {view,layer}=stage(art);
  const nodes=[...art.children];
  const bits=piece(art,[nodes[4]],view);
  nodes[4].remove();
  const bodies=nodes.slice(6,16).map(n=>glyph(n,art,view));
  await install(face,card,layer);
  const foil=face.querySelector('.holo');

  foil?.style.setProperty('--h-sh-body','linear-gradient(transparent,transparent)');
  const showPrize=await prize(face,ctx);
  let loose=false,departure=0,t=0,rest=false;


  return (u,v,dt,hu=u,hv=v)=>{
    t+=dt;
    const tilt=Math.hypot(u,v);
    if(showPrize.revealed()||(rest&&!tilt)){showPrize.paint(dt,0,t,hu,hv);return}
    if(tilt>.44)loose=true;
    if(tilt<.19)loose=false;
    departure=clamp(departure+(loose?1:-1)*dt*3.7);
    pose(bits,at(u*12,v*12));
    if(loose&&!ctx.reduced)tumble(bodies,u,v,dt);
    rest=!loose&&!tilt;
    for(const [i,p] of bodies.entries()){
      const shift=ctx.reduced&&loose?25:5;
      if(!loose||ctx.reduced){
        const f=ctx.reduced?1:1-Math.exp(-dt*(9+i*.52));
        p.vx=p.vy=p.spin=0;
        p.x=mix(p.x,p.ox+u*shift,f);p.y=mix(p.y,p.oy+v*shift,f);
        p.a=mix((p.a%360+540)%360-180,0,f);
      }
      if(rest&&Math.abs(p.x-p.ox)+Math.abs(p.y-p.oy)+Math.abs(p.a)>.02)rest=false;
      pose(p.g,at(p.x,p.y)+' rotate('+(p.rot+p.a)+') scale('+p.s+')');
      attr(p.shade,{opacity:.24*departure,transform:at(-2*departure,4*departure)});
    }
    showPrize.paint(dt,ramp(.07,.58,departure),t,hu,hv);
  };
}
