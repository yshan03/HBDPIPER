

import {read,svg,clamp,ramp,imageOf,data} from '../parts.js';

const W=248,H=282,X=66,Y=-12;
const tau=Math.PI*2;
const rect=[X,Y,W,H];

function sheet(art,nodes,density){
  const crop=svg('svg',{viewBox:rect.join(' '),width:W*density,height:H*density});
  crop.append(art.querySelector('defs').cloneNode(true),...nodes.map(n=>n.cloneNode(true)));
  return imageOf(crop);
}



function fadeMap(){
  const matte=document.createElement('canvas');
  matte.width=W;matte.height=H;
  const m=matte.getContext('2d'),pixels=m.createImageData(W,H);
  const map=new Float32Array(W*H);
  for(let k=0;k<map.length;k++){
    const x=k%W+X-192,y=Math.floor(k/W)+Y-139;
    const d=Math.hypot(x*1.19,y*.86);
    const curl=5*Math.sin(x*.13+Math.sin(y*.095)*2)+3.4*Math.cos(.21*y-.07*x)+
      2.4*Math.sin(.33*x+.25*y)+1.9*Math.cos(1.4*x+1.3*y);
    map[k]=(135-d+curl)/160;
  }
  return (g,p)=>{
    if(p===0)return;
    for(let k=0;k<map.length;k++){
      pixels.data[k*4+3]=255*clamp((map[k]-p)*6.5+.55);
    }
    m.putImageData(pixels,0,0);
    g.globalCompositeOperation='destination-in';
    g.drawImage(matte,...rect);
    g.globalCompositeOperation='source-over';
  };
}



function veil(g,p,t){
  const amount=ramp(.025,.23,p)*(1-ramp(.56,.79,p));
  if(!amount)return;
  g.save();
  g.translate(192,142);
  const turn=p*4.6+.07*Math.sin(t*2);
  for(let i=0;i<4;i++){
    const r=(1-ramp(.14,.84,p)*.62)*(i%2?104:90);
    g.save();
    g.rotate(turn+i*tau/4);
    g.scale(r/100,r/100);
    const wave=5*Math.sin(t*2.9+i*1.32);
    g.beginPath();
    g.moveTo(-95,20);
    g.bezierCurveTo(-97,-17,-88,-31,-70,-55);
    g.bezierCurveTo(-55,-76,-71,-82,-36,-99+wave);
    g.bezierCurveTo(-56,-80,-42,-70,-51,-60);
    g.bezierCurveTo(-57,-48,-78,-38,-74,-20);
    g.bezierCurveTo(-72,-7,-65,-12,-62,-21);
    g.bezierCurveTo(-65,7,-90,-17,-78,-36);
    g.quadraticCurveTo(-96,-16,-95,20);
    const ink=g.createLinearGradient(0,-94,0,18);
    ink.addColorStop(0,'#f9b8ad');
    ink.addColorStop(.5,'#b83458');
    ink.addColorStop(1,'#8b1d54');
    g.globalAlpha=amount*(i%2?.46:.7);
    g.fillStyle=ink;g.fill();
    g.lineWidth=1.2;g.strokeStyle='#872143';g.stroke();
    g.restore();
  }
  for(let i=0;i<26;i++){
    const phase=(i*.618+t*.31)%1,a=i*2.4+turn+phase*.41;
    const r=99+17*phase-54*p+Math.sin(i*8.1)*14;
    g.globalAlpha=amount*Math.sin(phase*Math.PI)*.8;
    g.fillStyle=i%3?'#c33a50':'#ffdfb5';
    g.beginPath();
    g.ellipse(Math.cos(a)*r,Math.sin(a)*r-phase*19,1.1,1.8+(i%3),a+.3,0,tau);
    g.fill();
  }
  g.restore();
}

function roll(g,img,phase,t,elapsed,reduced){
  const drift=ramp(.57,.92,phase);
  const chew=reduced?0:Math.sin(Math.PI*ramp(.24,.52,elapsed));
  const bitten=elapsed>.36;
  g.save();
  g.translate(201+drift*5*Math.sin(1.8*t)-chew*2,167+drift*4*Math.cos(2.7*t)-chew*6);
  g.rotate(.12*drift*Math.sin(2.5*t)-.15*chew);
  g.scale(1+.03*chew,1-.16*chew);
  g.translate(-201,-167);
  if(bitten){

    g.beginPath();
    g.rect(...rect);
    g.moveTo(216,132);
    g.quadraticCurveTo(207,144,219,145);
    g.quadraticCurveTo(211,155,225,152);
    g.quadraticCurveTo(220,163,240,160);
    g.lineTo(245,124);g.closePath();
    g.clip('evenodd');
  }
  g.drawImage(img,...rect);
  if(!reduced&&bitten&&elapsed<1.12){
    const f=(elapsed-.36)/.76;
    g.globalAlpha=1-ramp(.5,1,f);
    for(let i=0;i<7;i++){
      g.fillStyle=['#a35a36','#f2b862','#fff1cb'][i%3];
      g.beginPath();
      g.ellipse(220+f*(i-2)*8,149+86*f*f-f*(i%4)*14,1.6,.94,i*f*5,0,tau);
      g.fill();
    }
  }
  g.restore();
}

export async function mount(face,ctx){
  const {card,art}=await read('4-4');
  const scene=art.children[2],nodes=[...scene.children];
  const start=nodes.length-25;
  const [wisps,outline,...figure]=nodes.slice(start);
  const sushi=figure.pop(),features=figure[18];
  if(features?.children.length!==13||!sushi.querySelector('clipPath'))throw Error('4-4 원화 구조 확인 필요');
  const eyes=features.cloneNode(true);
  [...eyes.children].slice(10).forEach(n=>n.remove());
  [...features.children].slice(0,10).forEach(n=>n.remove());
  nodes.slice(start).forEach(n=>n.remove());
  const density=Math.min(3,Math.max(2,window.devicePixelRatio));
  const [base,fog,body,gaze,food]=await Promise.all([
    imageOf(card),sheet(art,[wisps,outline],density),sheet(art,figure,density),
    sheet(art,[eyes],density),sheet(art,[sushi],density)
  ]);
  const img=face.querySelector('img');
  base.alt=img.alt;
  const canvas=document.createElement('canvas');
  canvas.width=W*density;canvas.height=H*density;
  canvas.setAttribute('aria-hidden','true');
  const unit=.97849;
  const left=4.301+(15+X)*unit,top=6.011+(11+22+Y)*unit;
  canvas.style.cssText='position:absolute;pointer-events:none;left:'+left/4+'%;top:'+top/5.59+
    '%;width:'+W*unit/4+'%;height:'+H*unit/5.59+'%';


  const prism=face.querySelector('.holo.prism'),glints=prism.querySelector('.h-pr-eyes');
  const stamp=card.querySelector('.birthday-mark');
  const reserve=svg('svg',{viewBox:'0 0 400 559',preserveAspectRatio:'none'});
  svg('path',{d:stamp.querySelector('path').getAttribute('d'),stroke:'black',
    'stroke-width':4,'stroke-linejoin':'round',
    transform:'translate(4.301 6.011) scale(.97849) '+stamp.getAttribute('transform')},reserve);
  prism.style.setProperty('--h-pr-body','url("'+data(reserve)+'")');
  img.replaceWith(base);
  glints.before(canvas);
  const g=canvas.getContext('2d');
  g.scale(density,density);g.translate(-X,-Y);
  const dissolve=fadeMap();
  let p=0,t=0,elapsed=0,painted=false;
  return (u,v,dt)=>{
    const goal=clamp(Math.hypot(u,v*.84));
    const delta=goal-p;
    if(painted&&delta===0&&(!p||ctx.reduced))return;
    painted=true;
    if(!ctx.reduced)t+=dt;

    p=ctx.reduced?goal:p+clamp(delta,-dt*1.38,dt*.8);
    if(p>.95)elapsed=ctx.reduced?1.2:elapsed+dt;
    else if(p<.84)elapsed=0;
    g.clearRect(...rect);
    if(p<.755){
      g.save();
      g.globalAlpha=1-ramp(.11,.61,p);
      g.translate(190,151);
      g.rotate(-p*.52);
      g.scale(1+p*.34,1+p*.17);
      g.translate(-190,-151);
      g.drawImage(fog,...rect);
      g.restore();
      g.drawImage(body,...rect);
      dissolve(g,ramp(.09,.76,p));
      veil(g,p,t);
    }
    glints.style.opacity='calc(var(--on) * '+(1-ramp(.71,.78,p))+')';
    if(p<.956){
      const open=1-.96*ramp(.78,.837,p)+.96*ramp(.837,.9,p);
      g.save();
      g.globalAlpha=1-ramp(.88,.956,p);

      g.translate(191,135);
      g.rotate(-.248);g.scale(1,open);g.rotate(.248);
      g.translate(-191,-135);
      g.drawImage(gaze,...rect);
      g.restore();
    }
    roll(g,food,p,t,elapsed,ctx.reduced);
  };
}
