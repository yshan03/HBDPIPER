import {layer,clamp,tau} from '../particles/shared.js';

export async function mount(face,ctx){
  const img=face.querySelector('img');
  const ox=203.5,oy=447.5,theta=5*Math.PI/180;
  const flames=[[-37.0, -23.7], [-28.8, -25.8], [-20.6, -27.3], [-12.3, -28.2], [-4.1, -28.5], [4.1, -28.3], [12.3, -27.5], [20.6, -26.1], [28.8, -24.2], [37.0, -21.8], [-33.0, -19.3], [-24.8, -21.1], [-16.5, -22.3], [-8.2, -22.9], [0.0, -23.0], [8.2, -22.4], [16.5, -21.4], [24.8, -19.7], [33.0, -17.6]].map(([x,y])=>({
    x:ox+x*Math.cos(theta)-y*Math.sin(theta),y:oy+x*Math.sin(theta)+y*Math.cos(theta),out:false,age:10
  }));
  const base=new Image();
  base.src=new URL('../unlit.'+ctx.ext,import.meta.url);
  await base.decode();
  base.alt=img.alt;img.replaceWith(base);
  const s=ctx.state.wish??={flames,left:19,pulse:10};
  const c=layer(face);
  c.scale(400/378,559/528);
  const stars=new Image();stars.src=new URL('../../card-plan/card-back-stars.'+ctx.ext,import.meta.url);await stars.decode();
  const glow=new Image();glow.src=new URL('../../card-plan/card-back-stars-glow.'+ctx.ext,import.meta.url);await glow.decode();
  let finished=false,t=0,wind=0,prior=0,last;

  ctx.onCake=({x,y})=>Math.abs(x*378-ox)<62&&Math.abs(y*528-oy+26)<30;
  ctx.wipe=p=>{
    if(!p.down){last=null;return}
    const x=p.x*378,y=p.y*528,[ax,ay]=last||[x,y],dx=x-ax,dy=y-ay;
    for(const f of s.flames){
      const k=clamp(((f.x-ax)*dx+(f.y-4-ay)*dy)/(dx*dx+dy*dy||1),0,1);
      if(!f.out&&Math.hypot(f.x-ax-dx*k,(f.y-4-ay-dy*k)*.62)<12){
        f.out=true;f.age=0;
        if(--s.left===0)s.pulse=0;
      }
    }
    last=[x,y];
  };
  function halo(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'rgba(255,138,49,0)');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  return (u,v,dt)=>{
    if(s.left===0&&s.pulse>3&&last===null&&finished)return;
    if(!ctx.reduced)t+=dt;
    s.pulse+=dt;finished=s.left===0&&s.pulse>3;
    wind=clamp((wind+12*(u-prior))*Math.exp(-dt*6),-5,5);prior=u;
    c.clearRect(0,0,378,528);
    if(s.left)halo(ox,oy-23,87,'rgba(255,164,50,'+(.32*s.left/19)+')');
    else{
      const f=ctx.reduced?1:clamp(s.pulse*2,0,1);
      c.fillStyle='rgba(25,12,50,'+(.22*f)+')';c.fillRect(0,0,378,528);
      c.save();c.globalCompositeOperation='screen';
      const a=ctx.reduced?.85:.14+.86*Math.exp(-((s.pulse-1)**2)/.7);
      c.globalAlpha=a*f;c.drawImage(glow,0,0,378,528);c.drawImage(stars,0,0,378,528);c.restore();
    }
    s.flames.forEach(({x,y,out},i)=>{
      const f=s.flames[i],age=(f.age+=dt);
      c.save();c.translate(x,y);
      c.lineCap='round';c.strokeStyle='#4b355b';c.lineWidth=1.15;
      c.beginPath();c.moveTo(0,2);c.lineTo(-.4,-2);c.stroke();
      if(out){
        if(age<1.6&&!ctx.reduced){
          c.globalAlpha=.6*(1-age/1.6);c.strokeStyle='#fdf1fc';c.lineWidth=1.1;
          c.beginPath();
          for(let n=0;n<=16;n++){
            const z=age*(25+i%5*4)*(.33+.67*n/16);
            c.lineTo(Math.sin(z*.19+i+t*3)*z*.12-u*z*.24,-z);
          }
          c.stroke();
        }
      }else{
        const h=9+1.4*Math.sin(5*t+i)+.9*Math.sin(11*t+i*2.2);
        const d=-u*3.4+wind+.95*Math.sin(8*t+i);
        halo(0,-4,10,'rgba(255,176,57,.63)');
        c.beginPath();c.moveTo(0,.6);c.bezierCurveTo(-3.6,0,-3.4,-5,d,-h);
        c.bezierCurveTo(d+.3,-5,5.7,-1.3,0,.6);c.fillStyle='#ffad3f';c.fill();
        c.beginPath();c.ellipse(0,-2.4,1.65,2.8,d*.09,0,tau);c.fillStyle='#fff9c4';c.fill();
      }
      c.restore();
    });
  };
}
