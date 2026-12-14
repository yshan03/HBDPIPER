import {read,svg,data,stage,tick,at,pose,mark,mix,clamp,baseLayer,ramp} from './shared.js';

export async function mount(face,ctx) {
  if(ctx.back) return;
  const img=face.querySelector('img');
  const {card,art}=await read('1-1');
  const {layer,view}=stage(art);
  const nodes=[...art.children];
  const start=nodes.indexOf(art.querySelector('path[d^="M150,44 "]'));
  const end=nodes.indexOf(art.querySelector('rect[filter="url(#art-paper)"]'));
  if(start<0 || end<start) throw Error('푸푸린 레이어를 찾지 못했어.');
  const character=svg('svg',{viewBox:'76 0 204 212',width:204,height:212});
  character.append(nodes[0].cloneNode(true),...nodes.slice(start,end));
  const shade=svg('ellipse',{cx:172,cy:203,rx:68,ry:5,fill:'#594655',opacity:.17},view);
  const puff=svg('image',{x:76,y:0,width:204,height:212,href:data(character)},view);
  const glasses=mark(card.querySelector('.piper-mark[data-kind="glasses-clear"]'),view.parentNode);


  const stamp=card.querySelector('.birthday-mark'),outline=stamp?.querySelector('path');
  const reserve=svg('svg',{viewBox:'0 0 400 559',preserveAspectRatio:'none'});
  if(outline)svg('path',{d:outline.getAttribute('d'),stroke:'black','stroke-width':4,'stroke-linejoin':'round',
    transform:'translate(4.301 6.011) scale(.97849) '+(stamp.getAttribute('transform')||'')},reserve);
  const clear='url("'+data(reserve)+'")';
  await baseLayer(img,card,layer);
  face.querySelector('.holo')?.style.setProperty('--h-sh-body',clear);

  const petals=Array.from({length:8},(_,i)=>svg('ellipse',{rx:3.8,ry:2,fill:['#ffa5ae','#fff2ad','#e5beff'][i%3],opacity:0},view));
  let x=172,y=107,vx=0,vy=0,flatX=0,flatY=0,wear=0,down=false,age=1,origin=0;
  let prevU=0,prevV=0;
  return (u,v,dt)=>{
    dt=tick(dt);
    const du=u-prevU,dv=v-prevV;
    prevU=u;prevV=v;
    down = v>(down ? .24 : .48);

    const restX=172+92*u,restY=105+48*v;
    if(ctx.reduced) {
      x=clamp(restX,78,258); y=clamp(restY,84,126); wear=down?1:0;
    } else {
      vx+=du*112; vy+=dv*104;
      for(let i=0;i<4;i++){
        const h=dt/4;
        vx+=(106*(restX-x)-5.3*vx)*h;
        vy+=(135*(restY-y)-5*vy)*h;
        x+=vx*h; y+=vy*h;
        flatX*=Math.exp(-h*14);
        flatY*=Math.exp(-h*14);
        if(x<78 || x>258){
          flatX=Math.max(flatX,Math.min(.22,Math.abs(vx)*.00038));
          x=clamp(x,78,258); vx*=-.76;
        }
        if(y<84 || y>126){
          if(y>126&&vy>97&&age>.4){age=0;origin=x;}
          flatY=Math.max(flatY,Math.min(.24,Math.abs(vy)*.00057));
          y=clamp(y,84,126); vy*=-.76;
        }
      }
      wear=mix(wear,down?1:0,1-Math.exp(-dt*7.5));
    }
    age+=dt;
    for(const [i,p] of petals.entries()){
      const z=Math.min(1,age*1.65);
      pose(p,at(origin+(i-3.5)*29*z,190-(75+i%3*21)*4*z*(1-z))+' rotate('+(z*407+i*40)+')');
      p.setAttribute('opacity',1-z);
    }
    const t=ramp(.008,.99,wear),arc=Math.sin(t*Math.PI);
    const a=clamp((x-172)*.19+vx*.011,-19,19)*(1-t);
    const size=.78+.18*(1-ramp(0,.55,Math.hypot(u,v)));
    const sx=size*(1-flatX+flatY*.38),sy=size*(1-flatY+flatX*.33);

    view.style.overflow=wear>.008?'visible':'hidden';
    const px=mix(x+Math.sign(x-172)*flatX*72,glasses.cx-31,t);
    const py=mix(y+Math.sign(y-105)*flatY*78,glasses.cy-54,t)+arc*12;
    const transform=at(px,py)+' rotate('+a+') scale('+sx+' '+sy+') '+at(-172,-106);
    pose(puff,transform);
    shade.setAttribute('cx',px); shade.setAttribute('rx',42+(y-84)*.49);
    shade.setAttribute('opacity',(.08+(y-84)*.004)*(1-t));

    const posX=glasses.cx;
    const posY=glasses.cy+12*arc;
    pose(glasses.image,at(posX,posY)+' rotate('+(a*t-17*arc)+') scale('+mix(glasses.s,.50*sx,t)+' '+mix(glasses.s,.50*sy,t)+') '+at(-4*t,7*t)+' rotate('+(-20*t)+') '+at(0,-19*t));
  };
}
