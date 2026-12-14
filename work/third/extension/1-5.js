import {read,stage,svg,piece,seconds,ramp} from '../paper/pieces.js';





const W=340,H=211;
let prints;

function load(src){
  const img=new Image();
  img.src=src;
  return img.decode().then(()=>img);
}
function canvasOf(source,width,height){
  const c=document.createElement('canvas');
  c.width=Math.round(width);c.height=Math.round(height);
  const g=c.getContext('2d');
  g.imageSmoothingQuality='high';
  g.drawImage(source,0,0,c.width,c.height);
  return c;
}
const address=canvas=>new Promise((done,fail)=>
  canvas.toBlob(b=>b?done(URL.createObjectURL(b)):fail(Error('bitmap')),'image/png'));

async function bitmaps(art,parts){
  const sheet=nodes=>{
    const holder=svg('svg',{});
    return load(piece(art,nodes,holder).getAttribute('href'));
  };
  const [fields,actor,shade]=await Promise.all([sheet(parts.slice(1,7)),sheet(parts.slice(7,20)),sheet([parts[20]])]);

  const sharp=canvasOf(fields,W*3,H*3);

  let soft=canvasOf(sharp,W*1.5,H*1.5);
  soft=canvasOf(soft,W*.6,H*.6);
  soft=canvasOf(soft,W*1.5,H*1.5);


  const big=canvasOf(actor,W*4,H*4);
  for(const c of [sharp,soft,big]){
    const g=c.getContext('2d');
    g.globalCompositeOperation='multiply';
    g.drawImage(shade,0,0,c.width,c.height);
  }

  const g=big.getContext('2d');
  g.globalCompositeOperation='destination-in';
  g.drawImage(actor,0,0,big.width,big.height);
  return Promise.all([sharp,soft,big].map(address));
}

export async function mount(face,ctx){
  const {art}=await read('1-5');
  const {layer,view}=stage(art);
  const parts=[...art.children];
  if(!parts[16]?.getAttribute('d')?.startsWith('M132,131'))throw Error('1-5 원화 레이어를 확인해 줘.');
  let hrefs;
  try{
    hrefs=await (prints??=bitmaps(art,parts));
  }catch(e){

    prints=null;
    hrefs=[parts.slice(1,7),null,parts.slice(7,20)].map(nodes=>nodes&&piece(art,nodes,svg('svg',{})).getAttribute('href'));
  }
  const print=href=>svg('image',{width:W,height:H,href},view);
  const fields=print(hrefs[0]);
  const haze=hrefs[1]?print(hrefs[1]):null;
  haze?.setAttribute('opacity',0);
  const actor=print(hrefs[2]);
  layer.style.opacity=0;
  layer.style.display='none';
  face.insertBefore(layer,face.querySelector('.holo'));
  let near=0;
  return (u,v,dt)=>{
    const goal=ramp(.04,.98,Math.abs(v));
    if(near===goal)return;
    near+=(goal-near)*(ctx.reduced?1:1-Math.exp(-seconds(dt)*8));
    if(Math.abs(goal-near)<.0005)near=goal;
    layer.style.opacity=ramp(0,.025,near);

    layer.style.display=near>0?'':'none';
    const size=1+1.35*near;
    const bounce=ctx.reduced?0:Math.sin(near*Math.PI*3)*Math.sin(near*Math.PI)*6;
    actor.setAttribute('transform',`translate(${168+2*near} ${119-19*near-bounce}) scale(${size}) translate(-168 -119)`);
    const spread=near>0?`translate(170 105) scale(${1+.09*near}) translate(-170 -105)`:'';
    fields.setAttribute('transform',spread);
    if(haze){
      haze.setAttribute('transform',spread);
      haze.setAttribute('opacity',ramp(0,.85,near));
    }
  };
}
