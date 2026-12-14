

import {svg,uid,ramp,pose,mix} from '../meadow/shared.js';

const upper=[[42,234,182],[73,216,164],[112,191,145],[143,181,134],[182,164,130],
  [220,141,125],[264,117,118],[304,101,118],[343,95,124],[381,96,131],[420,100,137],
  [464,105,142],[498,109,146],[529,116,151],[558,126,156],[591,151,170],[621,189,193]];
const lower=[[42,234,182],[91,209,187],[130,188,191],[162,216,209],[201,232,218],
  [249,241,224],[292,244,227],[338,249,227],[384,245,224],[426,244,220],
  [466,243,215],[501,235,209],[543,222,204],[585,210,199],[621,189,193]];
const fold=[[9,188,115],[42,149,86],[74,129,68],[108,106,54],[137,88,48],
  [166,73,42],[190,64,40],[210,51,37],[234,48,39],[248,41,36],[279,35,37],
  [301,26,35],[314,22,39],[333,14,36],[353,11,39],[375,14,41],[395,10,43],
  [408,13,46],[419,10,44],[431,14,49],[448,12,49],[469,20,54],[490,26,58],
  [518,33,67],[538,44,74],[565,59,89],[591,80,108],[615,101,129],[642,126,153]];

const topLashes=[
  [102,5,-9,-18,-11,-29],[119,6,-9,-8,-15,-12],[136,5,-18,-12,-24,-24],
  [154,10,-39,-54,-51,-60],[162,6,-10,-22,-19,-32],[169,5,-12,-21,-17,-31],
  [178,6,-12,-19,-16,-27],[187,5,-11,-14,-14,-28],[195,5,-11,-13,-13,-25],
  [207,6,-9,-14,-12,-24],[231,6,-33,-6,-61,-54],[243,5,-12,-20,-15,-25],
  [254,5,-10,-16,-18,-24],[271,4,-14,-12,-19,-23],[279,8,-21,-4,-28,-64],
  [297,5,-25,-4,-19,-28],[309,5,-27,-6,-20,-13],[342,9,-18,-15,-20,-30],
  [358,7,-13,-8,-16,-25],[375,6,-10,-10,-14,-21],[397,5,-6,-9,-9,-20],
  [404,5,-4,-34,-3,-61],[437,6,-15,-20,-16,-36],[451,6,-10,-11,-12,-23],
  [460,7,5,-43,-1,-68],[482,5,-2,-29,9,-28],[512,6,-2,-19,9,-18],
  [523,6,33,-12,45,-51],[562,6,7,-24,22,-40],[598,6,31,-14,37,-39]];
const lowLashes=[
  [138,7,-12,25,-40,39],[154,8,-36,49,-36,57],[169,6,-18,29,-30,48],
  [187,5,-17,27,-22,44],[211,6,-16,21,-18,54],[249,7,-7,21,-23,42],
  [254,7,-18,48,-5,53],[286,7,-9,32,-21,62],[301,5,-6,27,-14,52],
  [328,6,0,13,6,23],[353,6,-5,21,-14,36],[369,5,-1,20,8,30],
  [392,5,-8,26,-9,47],[397,5,9,17,24,25],[438,6,-5,23,-5,40],
  [444,5,1,14,8,28],[471,6,1,14,11,25],[485,5,13,23,25,36],
  [519,5,4,4,10,7],[546,5,13,12,24,13],[576,5,9,2,21,2]];

function knots(points,f){
  return points.map(([x,y,end])=>[x,mix(y,end,f)]);
}
function curve(points){
  const at=i=>points[Math.max(0,Math.min(points.length-1,i))];
  let path='M'+points[0];
  for(let i=1;i<points.length;i++){
    const [x,y]=at(i-1),[a,b]=at(i),[l,m]=at(i-2),[r,s]=at(i+1);
    path+='C'+[x+(a-l)/6,y+(b-m)/6,a-(r-x)/6,b-(s-y)/6,a,b];
  }
  return path;
}
function height(points,x){
  const j=points.findIndex(p=>p[0]>=x);
  if(j<1)return points[j<0?points.length-1:0][1];
  const [a,b]=points[j-1],[c,d]=points[j];
  return mix(b,d,(x-a)/(c-a));
}

function expression(q){
  const ink=q('ink'),blush=q('blush'),opening=q('opening'),shadow=q('shadow');
  const line=(width,parent=ink,color='currentColor',opacity=1)=>svg('path',
    {fill:'none',stroke:parent===ink?'#1d1520':color,'stroke-width':width,opacity},parent);
  const wash=svg('path',{fill:'#ffadaa'},blush);
  const daubs=Array.from({length:3},(_,i)=>line([39,34,25][i],blush,['#ff969e','#ff747c','#ff626a'][i],[.67,.59,.46][i]));
  const crease=line(6.8),top=line(15),base=line(13),corner=line(9),tip=line(10),wing=line(9);
  const hairs=[topLashes,lowLashes].map(rows=>rows.map(([x,w,...stroke])=>[line(w),x,...stroke]));
  let prev=-1;
  return f=>{
    if(f===prev)return;
    prev=f;
    const a=knots(upper,f),b=knots(lower,f),c=knots(fold,f);
    const openingD=curve(a)+curve(b.slice().reverse()).replace('M','L')+'Z';
    opening.setAttribute('d',openingD);
    shadow.setAttribute('d',openingD);
    const blushLine=b.slice(1).map(([x,y],i)=>[x,y+32+Math.sin(i*1.78)*5]);
    wash.setAttribute('d',curve(c.slice(2,-1))+' Q660 180 666 202'+curve(blushLine.slice().reverse()).replace('M','L')+'Z');
    daubs[0].setAttribute('d',curve(blushLine)+'q62 -18 83 -17');
    daubs[1].setAttribute('d',curve(c.slice(2,-1).map(([x,y],i)=>[x,y+20+Math.sin(i*2)*5])));
    daubs[2].setAttribute('d',curve(a.slice(1).map(([x,y],i)=>[x,y-21+Math.cos(i*1.7)*5])));
    crease.setAttribute('d',curve(c));
    top.setAttribute('d',curve(a));
    base.setAttribute('d',curve(b.slice(2)));

    corner.setAttribute('d',curve(b.slice(0,3)));
    corner.setAttribute('opacity',ramp(.12,.54,f));
    const left=a[0][1];
    wing.setAttribute('d','M16 '+(left-3-f*9)+'q16 9 39 -3 M26 '+(left+3-f*6)+'l42 -15');
    tip.setAttribute('d','M582 '+height(a,582)+'Q611 186 674 '+(199+f*9)+'Q635 186 603 '+height(b,603));
    hairs.forEach((set,i)=>{
      for(const [path,x,cx,cy,ex,ey] of set){
        const root=height(i?b:a,x);
        const sweep=(x-340)*f*.062;
        path.setAttribute('d','M'+x+' '+root+'q'+[cx+sweep*.6,cy,ex+sweep,ey*(1-.15*f)]);
      }
    });
  };
}

function gild(q){
  const fibres=q('fibres'),stars=q('stars'),rays=q('rays');
  for(let i=0;i<76;i++){
    const a=i*2.4,x=Math.cos(a),y=Math.sin(a),r=60+i%7*4,R=108+(i*17)%26;
    svg('path',{d:'M'+[382+x*r,163+y*r]+'L'+[382+x*R,163+y*R],
      stroke:['#385862','#d4e4a7','#b7ddce','#48645a'][i%4],'stroke-width':2+i%3,opacity:.33},fibres);
  }

  for(let i=0;i<72;i++){
    const a=i*Math.PI/36,c=Math.cos(a),s=Math.sin(a);
    if(Math.abs(s)<.41)continue;
    const r=1+.045*Math.cos(i*45),far=r+(i%6===0?.28:i%3===0?.17:.074);
    const xy=z=>[202+151*c*z,222+97*s*z];
    svg('path',{d:'M'+xy(r)+'L'+xy(far),'stroke-width':i%6===0?1.6:.94,opacity:i%3===0?.88:.58},rays);
    if(i%6===0)svg('circle',{cx:xy(far+.065)[0],cy:xy(far+.065)[1],r:1.4,stroke:'none'},rays);
  }
  for(const [x,y,r] of [[45,86,5],[327,74,8],[65,148,10],[282,110,3],[155,62,4],[106,117,5],[354,167,5],
    [202,74,13],[48,297,4],[87,321,9],[319,333,5],[199,370,8],[276,350,3],[352,273,7]]){
    svg('path',{d:'M0 -1Q.06 -.08 .68 0Q.08 .05 0 1Q-.1 .06 -.68 0Q-.08 -.09 0 -1',
      transform:'translate('+x+' '+y+') scale('+r+')'},stars);
  }
}

const template=new URL('./5-3-eye.svg',import.meta.url);
let art;
export async function secretCard(parent,ext){
  art??=fetch(template).then(res=>{
    if(!res.ok)throw Error('시크릿 카드 그림을 불러오지 못했어.');
    return res.text();
  }).catch(e=>{art=null;throw e});
  const prefix=uid();
  const source=(await art).replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix);
  const card=document.importNode(new DOMParser().parseFromString(source,'image/svg+xml').documentElement,true);
  if(card.localName!=='svg')throw Error('시크릿 카드 형식을 확인해 줘.');
  for(const img of card.querySelectorAll('image'))img.setAttribute('href',new URL(img.getAttribute('href').replace('stars.svg','stars.'+ext),template).href);
  const q=name=>card.querySelector('[data-part="'+name+'"]');
  card.setAttribute('x','-200');card.setAttribute('y','-279.5');
  gild(q);
  const draw=expression(q);
  const rim=q('rim'),foil=card.querySelector('#'+prefix+'foil'),stars=q('stars'),freckles=q('freckles'),glint=q('reflection');
  parent.append(card);
  let last='',lid=0,clock=0;
  function paint(u,v){
    const tilt=Math.hypot(u,v);




    const goal=ramp(.45,.75,tilt)*(1-ramp(1,1.3,tilt));
    const now=performance.now(),dt=Math.min(64,now-(clock||now));
    clock=now;
    lid+=(goal-lid)*(1-Math.exp(-dt/(goal>lid?190:260)));
    if(Math.abs(goal-lid)<.004)lid=goal;
    const key=u+','+v+','+lid;
    if(key===last)return;
    last=key;



    draw(Math.round(80*lid)/80);
    foil.setAttribute('gradientTransform','translate('+(u*245+v*160)+' 0)');
    rim.setAttribute('opacity',.27+.57*Math.min(1,tilt));
    stars.setAttribute('opacity',.9+.1*Math.cos(u*5+v*2));
    freckles.setAttribute('opacity',.28+.38*ramp(.1,.9,tilt));
    pose(glint,'translate('+(-u*14)+' '+(-v*9)+')');
  }
  paint(0,0);
  return paint;
}
