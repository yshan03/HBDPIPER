import {svg,stage,uid,at,pose,ramp,mix,tick} from './shared.js';



export async function mount(face,ctx){
  if(ctx.back) return;
  const frame=svg('svg',{viewBox:'0 0 340 211',x:30,y:55,width:340,height:211});
  const {layer,view}=stage(frame),id=uid();
  const defs=svg('defs',{},view);
  const gradient=svg('radialGradient',{id:id+'glow'},defs);
  for(const [offset,color,alpha] of [[0,'#fffbc2',1],[.11,'#f7ff85',.9],[.28,'#c5fa60',.53],[.62,'#b3e85b',.18],[1,'#b5ec7c',0]])
    svg('stop',{offset,'stop-color':color,'stop-opacity':alpha},gradient);
  layer.style.mixBlendMode='screen';
  const lights=svg('g',{},view);
  const swarm=[
    [72,66],[35,129],[52,51],[88,158],[143,33],[203,84],[248,52],[305,109],[290,168],[227,184],[77,121],[193,43],[321,65],[26,170],[132,175]
  ].map(([x,y],i)=>{
    const g=svg('g',{},lights);
    const s=i===0?1.4:.45+((i*13)%11)/15;
    svg('circle',{r:28*s,fill:'url(#'+id+'glow)'},g);
    svg('ellipse',{rx:1.95*s,ry:2.2*s,fill:'#fffacf'},g);
    if(i<8) svg('path',{d:'M0 -1Q-6 -6 -4 -2L0 0Q7 -5 4 -6Z',fill:'#eaffd8',opacity:.52,transform:'scale('+s+')'},g);
    return {g,x,y,s,phase:Math.random()*6.28,rate:.48+Math.random()*.66};
  });
  const wash=svg('circle',{r:52,fill:'url(#'+id+'glow)',opacity:.37},view);
  const spark=svg('path',{d:'M0 -6Q.4 0 4 0Q.4 0 0 6Q-.4 0 -4 0Q-.4 0 0 -6Z',fill:'#fff8d4'},view);
  const foil=face.querySelector('.holo');
  if(foil) foil.after(layer); else face.append(layer);
  let time=0,visit=2+Math.random()*2;
  const paint=(u,v,dt)=>{
    if(!ctx.reduced)time+=tick(dt);
    const elapsed=time-visit;
    if(elapsed>4.1)visit=time+5+Math.random()*7;
    const land=ramp(0,1.45,elapsed)*(1-ramp(2.45,4,elapsed));
    let center;
    swarm.forEach(({g,x,y,s,phase,rate},i)=>{
      const a=phase+rate*time,depth=s-.72;
      const px=x+(16+13*s)*Math.sin(a)+12*Math.sin(a*1.77)+u*depth*17;
      const py=y+18*Math.cos(a*1.23)+9*Math.sin(a*.76)+v*depth*11;
      const approach=i===0?land:0;
      const fx=mix(px,138,approach);
      const fy=mix(py,93,approach)-18*Math.sin(approach*Math.PI);
      const blink=.5+.5*Math.cos(a*2.55+phase);
      const foliage=ramp(148,196,fy)*(.7+.3*Math.sin(a+phase));
      const brightness=mix(.18+.78*blink,.98,approach)*(1-foliage);
      pose(g,at(fx,fy)+' scale('+(1-.42*approach)+')');
      g.setAttribute('opacity',brightness);
      if(i===0)center=at(fx,fy);
    });
    pose(wash,center);
    wash.setAttribute('opacity',.13+land*.19);
    pose(spark,center+' scale('+(land*(.72+.14*Math.sin(time*4)))+')');
  };
  paint(0,0,0);
  return paint;
}
