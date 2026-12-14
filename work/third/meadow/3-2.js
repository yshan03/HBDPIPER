import {read,svg,stage,pose,at,mark,mix,baseLayer,ramp,tick} from './shared.js';
import {piece} from '../paper/pieces.js';

const artFood=[
 '<path d="M-12 -4C-13 -14 11 -15 12 -4Q10 6 1 14Q-9 11 -12 -4Z" fill="#ef5955"/><path d="M-10 -11L-3 -10 0 -16 3 -11 10 -11 4 -7 6 -3 0 -7 -5 -4 -5 -8Z" fill="#82b341"/><path stroke="#fff5b2" d="M-6 -3l1 2M1 -3v2M6 -5v2M-2 4v2M4 2v2"/>',
 '<path d="M0 -17Q-19 8 -3 14Q8 17 10 5Q9 -4 0 -17" fill="#493d3a"/><path d="M0 -15Q-6 0 -3 12M1 -14Q7 3 4 12" stroke="#faf0bb" stroke-width="2.7" fill="none"/>',
 '<rect x="-13" y="-4" width="26" height="15" rx="6" fill="#fff6df"/><path d="M-15 1Q-16 -11 -5 -11L8 -11Q15 -10 15 -3L13 2Q0 -1 -15 1Z" fill="#fc895d"/><path d="M-7 -10l6 9M4 -10l6 10" stroke="#ffe4aa" stroke-width="2.5"/>'
];
export async function mount(face,ctx){
  const {card,art}=await read('3-2');
  const {view,layer}=stage(art);
  const nodes=[...art.children];

  const grass=[48,49,50].map(i=>{
    const n=nodes[i].cloneNode(true);
    for(const pass of n.children) [...pass.children].forEach((blade,j)=>{if(j%3)blade.remove()});
    return piece(art,[n],view);
  });
  piece(art,nodes.slice(52,60),view);
  nodes.slice(52,60).forEach(n=>n.remove());
  const hearts=[...card.querySelectorAll('.piper-mark')].map(n=>mark(n,view.parentNode));
  const snacks=artFood.map(s=>{
    const g=svg('g',{stroke:'#5d372e','stroke-width':1.65,'stroke-linejoin':'round','stroke-linecap':'round'},view);
    g.innerHTML=s;return g;
  });
  const cheek=svg('ellipse',{fill:'#ef98b0',opacity:0},view);
  await baseLayer(face.querySelector('img'),card,layer);
  let t=0,selected=-1,phase=10,armed=true;
  const origins=[[35,166],[151,191],[300,157]];
  return (u,v,dt)=>{
    dt=tick(dt);t+=dt;phase+=dt;
    const choice=Math.abs(u)>Math.max(.46,v)?(u<0?0:2):v>.46?1:-1;
    if(choice<0||choice!==selected)armed=true;
    if(choice>=0&&armed&&phase>1.24){
      phase=0;selected=choice;armed=false;
    }
    const bite=Math.sin(Math.PI*ramp(.65,1.33,phase));
    const cx=selected===2?196:142,cy=selected===2?77:93;
    for(const [k,n] of grass.entries())pose(n,'translate(0 210) skewX('+(-u*11+v*(k===1?-8:7))+') translate(0 -210)');
    snacks.forEach((s,i)=>{
      const current=selected===i,p=current?ramp(.08,.76,phase):0;
      const [x,y]=origins[i];
      const h=hearts[i],jump=current?bite:0;
      const size=(current?1-ramp(.59,.79,phase)+ramp(1.3,1.65,phase):1);
      const arc=ctx.reduced?0:Math.sin(Math.PI*p);
      pose(s,at(mix(x+u*18,170,p),mix(y+v*3,91,p)-45*arc)+' rotate('+(u*35+300*p+3*Math.sin(t*3+i))+') scale('+size+')');
      pose(h.image,at(h.cx,h.cy-jump*13)+' scale('+h.s*(1+jump*.32)+')');
    });
    cheek.setAttribute('opacity',bite>0?1:0);
    pose(cheek,at(cx,cy));cheek.setAttribute('rx',9+5*bite);cheek.setAttribute('ry',9+4*bite);
  };
}
