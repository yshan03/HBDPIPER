window.mountEdition = (()=>{
// Original card files remain read-only. The static illustration is rasterized by the
// browser once, with small animated pieces in a separate art-local coordinate space.
const ns = 'http://www.w3.org/2000/svg';
let serial = 0;
const uid = () => 'mv' + (++serial) + '-';
const clamp = (x,min=0,max=1) => Math.max(min, Math.min(max,x));
function ramp(a,b,x) {
  const t = clamp((x-a)/(b-a));
  return t*t*(3-2*t);
}
const attr = (e, attrs) => {
  for (const [key,value] of Object.entries(attrs)) e.setAttribute(key,value);
  return e;
};
function svg(name,attrs={},parent) {
  const e = attr(document.createElementNS(ns,name), attrs);
  parent?.append(e);
  return e;
}

function stage(art) {
  const layer = svg('svg',{viewBox:'0 0 400 559','aria-hidden':'true',preserveAspectRatio:'none'});
  layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden';
  const frame = svg('g',{transform:'translate(4.301 6.011) scale(.97849)'},layer);
  const view = svg('svg',Object.fromEntries(['x','y','width','height','viewBox'].map(k=>[k,art.getAttribute(k)])),frame);
  view.style.overflow='hidden';
  return {layer,view};
}

function inertia(layer,paint) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const t = [0,0], p = [0,0], lag = [0,0];
  let frame=0, last=0;
  const step = now => {
    frame=0;
    if (!layer.parentNode) return;
    const dt = clamp(now-last,1,48);
    last = now;
    let moving = false;
    for (let i=0;i<2;i++){
      p[i] += (t[i]-p[i]) * (1-Math.exp(-dt/53));
      lag[i] += (p[i]-lag[i]) * (1-Math.exp(-dt/119));
      if(Math.abs(p[i]-t[i])+Math.abs(lag[i]-t[i])>.002) moving=true;
    }
    if(!moving || reduced.matches){
      p.splice(0,2,...t);
      lag.splice(0,2,...t);
    } else frame=requestAnimationFrame(step);
    paint(...p,...lag);
  };
  paint(0,0,0,0);
  return (u,v=0)=>{
    const x = clamp(u,-1,1), y = clamp(v,-1,1);
    if(x===t[0] && y===t[1]) return;
    t[0]=x; t[1]=y;
    if(!frame){
      last=performance.now()-16;
      frame=requestAnimationFrame(step);
    }
  };
}

const assets = new URL('.',document.currentScript.src);
const url=name=>new URL(name,assets).href;
function bitmap(src){
  const img=new Image();img.src=src;return img.decode().then(()=>img);
}
const recipes={};
recipes['1-4']=async function(face,img,ext){
const pen = {
 H:[9,'M2 1Q2 5 1 11M8 0L7 11M0 6L9 5'],
 a:[7,'M6 5C2 1 -1 11 2 11Q4 11 6 5L6 11'],
 p:[7,'M1 4L0 15M1 7C7 -2 9 12 1 10'],
 y:[7,'M1 4Q-1 16 6 6L6 4Q6 16 2 15Q-2 14 4 11'],
 B:[9,'M1 1V11C11 11 10 4 2 6C11 5 10 -1 0 1'],
 i:[3,'M1 5L1 11M1 1L1 1.4'],
 r:[6,'M1 4V11Q1 3 5 4'],
 d:[7,'M6 0L5 11M6 6C2 0 -2 10 2 11Q5 11 6 6'],
 P:[8,'M1 1L1 11M0 1C10 -2 10 8 1 7'],
 e:[7,'M1 8C10 6 4 1 1 6Q-1 13 6 10']
};
function script(text,width){
  let x=0;
  const strokes=[...text].map(c=>{
    const [advance,d]=pen[c];
    const line='<path transform="translate('+x+' 0)" d="'+d+'"/>';
    x+=advance+1;
    return line;
  }).join('');
  return '<g transform="scale('+width/x+' 1) skewX(-6) translate('+(-x/2+1)+' -7)">'+strokes+'</g>';
}
  const foil=document.createElementNS('http://www.w3.org/2000/svg','svg');
  foil.setAttribute('viewBox','0 0 400 559');
  foil.classList.add('inscription');
  const tags=[['Happy',98,134,48,-90,26,36],['Bday',258,40,-28,90,26,32],['Piper',360,178,-8,90,23,30]];
  // A vertical i has no bounding-box width. Use the pen's coordinate system for every stroke.
  foil.innerHTML=`<defs>
    <linearGradient id="wishGold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="15"><stop stop-color="#fffdd5"/><stop offset=".58" stop-color="#ffe082"/><stop offset="1" stop-color="#fff3ae"/></linearGradient>
    <path id="glint" d="M0-5Q0 0 4 0Q0 0 0 5Q0 0-4 0Q0 0 0-5" fill="#fffad6"/>
  </defs><g transform="translate(4.301 6.011) scale(.97849) translate(.65 11) scale(1.00187)">
  ${tags.map(([word,x,y,rot,direction,cy,width],i)=>`
    <g data-wish="${i}" transform="translate(${x} ${y}) rotate(${rot})">
      <rect x="-10.5" y="6.5" width="21" height="${i===2?33:39}" rx="4" fill="#075451" opacity=".73" stroke="#fff0a6" stroke-width="1.3"/>
      <g transform="translate(0 ${cy}) rotate(${direction})" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <g stroke="#67360e" stroke-width="3.1" opacity=".76" transform="translate(0 .6)">${script(word,width)}</g>
        <g stroke="url(#wishGold)" stroke-width="1.95">${script(word,width)}</g>
      </g>
      <use href="#glint" x="-10" y="9"/><use href="#glint" x="10" y="${i===2?36:42}"/>
    </g>`).join('')}</g>`;
  face.append(foil);
  const wishes=foil.querySelectorAll('[data-wish]');
  return (u,v)=>{
    const t=Math.hypot(u,v);
    wishes.forEach((w,i)=>{
      const a=Math.max(0,Math.min(1,(t-.1-i*.09)/.32,(1.33-t)/.36));
      w.style.opacity=a*a*(3-2*a);
    });
  };
}

;
recipes['2-1']=async function(face,img,ext){
const meta={"frame":{"x":"15","y":"11","width":"370","height":"536","viewBox":"0 0 370 536"},"waves":"<path xmlns=\"http://www.w3.org/2000/svg\" d=\"M155,525 q21.1,-8.8 42.3,0\" stroke=\"#6E8CC8\" stroke-width=\"1.7\" fill=\"none\" opacity=\"0.35\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M307,500 q19.8,-8.2 39.6,0\" stroke=\"#6E8CC8\" stroke-width=\"1.7\" fill=\"none\" opacity=\"0.37\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M176,268 q7.1,-3.0 14.2,0\" stroke=\"#6E8CC8\" stroke-width=\"1.2\" fill=\"none\" opacity=\"0.54\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M333,266 q7.0,-2.9 14.1,0\" stroke=\"#6E8CC8\" stroke-width=\"1.2\" fill=\"none\" opacity=\"0.54\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M299,306 q9.2,-3.8 18.4,0\" stroke=\"#6E8CC8\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.51\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M236,462 q17.7,-7.4 35.4,0\" stroke=\"#6E8CC8\" stroke-width=\"1.6\" fill=\"none\" opacity=\"0.40\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M258,329 q10.4,-4.4 20.9,0\" stroke=\"#6E8CC8\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.49\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M169,267 q7.1,-2.9 14.1,0\" stroke=\"#6E8CC8\" stroke-width=\"1.2\" fill=\"none\" opacity=\"0.54\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M105,449 q17.0,-7.1 34.0,0\" stroke=\"#6E8CC8\" stroke-width=\"1.6\" fill=\"none\" opacity=\"0.41\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M332,518 q20.8,-8.7 41.5,0\" stroke=\"#6E8CC8\" stroke-width=\"1.7\" fill=\"none\" opacity=\"0.36\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M127,527 q21.3,-8.9 42.6,0\" stroke=\"#6E8CC8\" stroke-width=\"1.7\" fill=\"none\" opacity=\"0.35\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M213,274 q7.4,-3.1 14.9,0\" stroke=\"#6E8CC8\" stroke-width=\"1.2\" fill=\"none\" opacity=\"0.53\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M357,262 q6.8,-2.8 13.6,0\" stroke=\"#6E8CC8\" stroke-width=\"1.2\" fill=\"none\" opacity=\"0.54\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M180,394 q14.0,-5.8 28.0,0\" stroke=\"#6E8CC8\" stroke-width=\"1.5\" fill=\"none\" opacity=\"0.44\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M340,413 q15.1,-6.3 30.1,0\" stroke=\"#6E8CC8\" stroke-width=\"1.5\" fill=\"none\" opacity=\"0.43\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M340,467 q18.0,-7.5 35.9,0\" stroke=\"#6E8CC8\" stroke-width=\"1.6\" fill=\"none\" opacity=\"0.39\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M277,313 q9.6,-4.0 19.2,0\" stroke=\"#6E8CC8\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.50\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M71,320 q10.0,-4.1 19.9,0\" stroke=\"#6E8CC8\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.50\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M333,277 q7.6,-3.2 15.3,0\" stroke=\"#6E8CC8\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.53\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M174,294 q8.6,-3.6 17.1,0\" stroke=\"#6E8CC8\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.52\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M277,303 q9.0,-3.8 18.0,0\" stroke=\"#6E8CC8\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.51\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M148,258 q6.6,-2.7 13.1,0\" stroke=\"#6E8CC8\" stroke-width=\"1.2\" fill=\"none\" opacity=\"0.54\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M118,443 q16.7,-7.0 33.4,0\" stroke=\"#6E8CC8\" stroke-width=\"1.6\" fill=\"none\" opacity=\"0.41\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M-7,372 q12.8,-5.3 25.6,0\" stroke=\"#6E8CC8\" stroke-width=\"1.4\" fill=\"none\" opacity=\"0.46\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M346,304 q9.1,-3.8 18.2,0\" stroke=\"#6E8CC8\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.51\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M-8,314 q9.6,-4.0 19.2,0\" stroke=\"#6E8CC8\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.50\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M285,409 q14.8,-6.2 29.7,0\" stroke=\"#6E8CC8\" stroke-width=\"1.5\" fill=\"none\" opacity=\"0.43\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M99,434 q16.2,-6.7 32.3,0\" stroke=\"#6E8CC8\" stroke-width=\"1.5\" fill=\"none\" opacity=\"0.42\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M160,527 q21.3,-8.9 42.5,0\" stroke=\"#6E8CC8\" stroke-width=\"1.7\" fill=\"none\" opacity=\"0.35\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M137,399 q14.3,-5.9 28.5,0\" stroke=\"#6E8CC8\" stroke-width=\"1.5\" fill=\"none\" opacity=\"0.44\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M334,279 q7.7,-3.2 15.5,0\" stroke=\"#6E8CC8\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.53\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M116,413 q15.0,-6.3 30.1,0\" stroke=\"#6E8CC8\" stroke-width=\"1.5\" fill=\"none\" opacity=\"0.43\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M34,270 q7.2,-3.0 14.5,0\" stroke=\"#6E8CC8\" stroke-width=\"1.2\" fill=\"none\" opacity=\"0.53\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M29,347 q11.4,-4.8 22.8,0\" stroke=\"#6E8CC8\" stroke-width=\"1.4\" fill=\"none\" opacity=\"0.48\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M324,413 q15.0,-6.3 30.0,0\" stroke=\"#6E8CC8\" stroke-width=\"1.5\" fill=\"none\" opacity=\"0.43\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M150,307 q9.2,-3.8 18.5,0\" stroke=\"#6E8CC8\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.51\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M43,422 q15.5,-6.5 31.1,0\" stroke=\"#6E8CC8\" stroke-width=\"1.5\" fill=\"none\" opacity=\"0.43\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M242,354 q11.8,-4.9 23.7,0\" stroke=\"#6E8CC8\" stroke-width=\"1.4\" fill=\"none\" opacity=\"0.47\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M95,259 q6.6,-2.8 13.2,0\" stroke=\"#6E8CC8\" stroke-width=\"1.2\" fill=\"none\" opacity=\"0.54\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M-7,306 q9.2,-3.8 18.5,0\" stroke=\"#6E8CC8\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.51\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M135,445 q16.8,-7.0 33.6,0\" stroke=\"#6E8CC8\" stroke-width=\"1.6\" fill=\"none\" opacity=\"0.41\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M146,308 q9.3,-3.9 18.6,0\" stroke=\"#6E8CC8\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.51\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M20,322 q10.1,-4.2 20.1,0\" stroke=\"#6E8CC8\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.50\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M286,281 q7.8,-3.3 15.6,0\" stroke=\"#6E8CC8\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.53\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M140,299 q8.8,-3.7 17.6,0\" stroke=\"#6E8CC8\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.51\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M188,368 q12.6,-5.2 25.2,0\" stroke=\"#6E8CC8\" stroke-width=\"1.4\" fill=\"none\" opacity=\"0.46\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M199,371 q12.7,-5.3 25.5,0\" stroke=\"#6E8CC8\" stroke-width=\"1.4\" fill=\"none\" opacity=\"0.46\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M160,423 q15.6,-6.5 31.1,0\" stroke=\"#6E8CC8\" stroke-width=\"1.5\" fill=\"none\" opacity=\"0.42\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M346,352 q11.7,-4.9 23.4,0\" stroke=\"#6E8CC8\" stroke-width=\"1.4\" fill=\"none\" opacity=\"0.48\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M89,253 q6.3,-2.6 12.7,0\" stroke=\"#6E8CC8\" stroke-width=\"1.2\" fill=\"none\" opacity=\"0.55\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M83,268 q7.1,-3.0 14.2,0\" stroke=\"#6E8CC8\" stroke-width=\"1.2\" fill=\"none\" opacity=\"0.54\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M82,435 q16.3,-6.8 32.5,0\" stroke=\"#6E8CC8\" stroke-width=\"1.5\" fill=\"none\" opacity=\"0.42\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M27,490 q19.2,-8.0 38.4,0\" stroke=\"#6E8CC8\" stroke-width=\"1.6\" fill=\"none\" opacity=\"0.38\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M164,360 q12.1,-5.1 24.3,0\" stroke=\"#6E8CC8\" stroke-width=\"1.4\" fill=\"none\" opacity=\"0.47\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M225,465 q17.9,-7.5 35.8,0\" stroke=\"#6E8CC8\" stroke-width=\"1.6\" fill=\"none\" opacity=\"0.39\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M47,490 q19.2,-8.0 38.5,0\" stroke=\"#6E8CC8\" stroke-width=\"1.6\" fill=\"none\" opacity=\"0.38\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M52,466 q17.9,-7.5 35.8,0\" stroke=\"#6E8CC8\" stroke-width=\"1.6\" fill=\"none\" opacity=\"0.39\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M213,293 q8.5,-3.5 17.0,0\" stroke=\"#6E8CC8\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.52\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M229,399 q14.3,-6.0 28.6,0\" stroke=\"#6E8CC8\" stroke-width=\"1.5\" fill=\"none\" opacity=\"0.44\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M123,527 q21.3,-8.9 42.5,0\" stroke=\"#6E8CC8\" stroke-width=\"1.7\" fill=\"none\" opacity=\"0.35\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M342,519 q20.8,-8.7 41.6,0\" stroke=\"#6E8CC8\" stroke-width=\"1.7\" fill=\"none\" opacity=\"0.36\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M238,530 q21.4,-8.9 42.8,0\" stroke=\"#6E8CC8\" stroke-width=\"1.7\" fill=\"none\" opacity=\"0.35\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M301,524 q21.1,-8.8 42.2,0\" stroke=\"#6E8CC8\" stroke-width=\"1.7\" fill=\"none\" opacity=\"0.35\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M248,442 q16.6,-6.9 33.3,0\" stroke=\"#6E8CC8\" stroke-width=\"1.6\" fill=\"none\" opacity=\"0.41\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M31,475 q18.4,-7.7 36.9,0\" stroke=\"#6E8CC8\" stroke-width=\"1.6\" fill=\"none\" opacity=\"0.39\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M78,525 q21.2,-8.8 42.3,0\" stroke=\"#6E8CC8\" stroke-width=\"1.7\" fill=\"none\" opacity=\"0.35\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M57,254 q6.3,-2.6 12.7,0\" stroke=\"#6E8CC8\" stroke-width=\"1.2\" fill=\"none\" opacity=\"0.55\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M166,383 q13.4,-5.6 26.8,0\" stroke=\"#6E8CC8\" stroke-width=\"1.4\" fill=\"none\" opacity=\"0.45\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M129,261 q6.8,-2.8 13.5,0\" stroke=\"#6E8CC8\" stroke-width=\"1.2\" fill=\"none\" opacity=\"0.54\"/><path xmlns=\"http://www.w3.org/2000/svg\" d=\"M204,528 q21.3,-8.9 42.6,0\" stroke=\"#6E8CC8\" stroke-width=\"1.7\" fill=\"none\" opacity=\"0.35\"/>"};const {layer,view}=stage(svg("svg",meta.frame));
const id=uid();
        const [back,sky,front]=await Promise.all(['2-1','sky','boat'].map(n=>bitmap(url(n+ext))));
        if(!face.contains(img))return;
  const defs=svg('defs',{},view);
  const paint=(name)=>'url(#'+id+name+')';
  function gradient(name,stops,radial=false) {
    const grad = svg(radial?'radialGradient':'linearGradient',
      radial?{id:id+name}:{id:id+name,x1:0,y1:0,x2:0,y2:1},defs);
    for(const [offset,color,opacity=1] of stops) svg('stop',{offset,'stop-color':color,'stop-opacity':opacity},grad);
  }
  gradient('ocean',[[0,'#477fa6'],[.055,'#28568e'],[.33,'#193965'],[1,'#0d1837']]);
  gradient('shine',[[0,'#fff3a5',.87],[.42,'#ffbf4f',.53],[1,'#ff8833',0]],true);
  gradient('glass',[[0,'#8defff',.45],[.07,'#52c8e8',.29],[.36,'#3187ce',.24],[1,'#135caa',.09]]);
  const clip=svg('clipPath',{id:id+'clip'},defs);
  svg('rect',{width:370,height:536,rx:12},clip);
  const world=svg('g',{'clip-path':paint('clip')},view);
  svg('image',{href:sky.src,width:370,height:536},world);
  const sea=svg('g',{},world);
  svg('path',{d:'M-30 250Q90 246 190 247T400 243V640H-30Z',fill:paint('ocean')},sea);
  // A tiny second lip on the far edge keeps the waterline visible beside the hull.
  svg('path',{d:'M-30 250Q90 246 190 247T400 243',fill:'none',stroke:'#9ad3ec','stroke-width':1.9,opacity:.85},sea);
  const ripples=svg('g',{},sea);
  ripples.innerHTML=meta.waves;
  // Reflection broken up by the short waves below the lantern.
  const lantern=svg('g',{},sea);
  svg('ellipse',{rx:27,ry:110,cy:85,fill:paint('shine'),opacity:.57},lantern);
  const bars=Array.from({length:27},(_,i)=>{
    const w=4+(i%5)*1.6+(i/24)*4;
    return svg('path',{d:'M-'+w+' 0q'+w+' -2 '+2*w+' 0',fill:'none',stroke:i%3?'#ffd46f':'#fff6bd',
        'stroke-width':i%4===0?2.9:1.75,'stroke-linecap':'round'},lantern);
  });
  const fish=svg('g',{},world);
  // The silhouette looks up towards the hanging sushi at local (21,232).
  const body=svg('g',{fill:'#0a1839',stroke:'#0d2244','stroke-linejoin':'round'},fish);
  svg('path',{d:'M-14 0C-11 -6 -6 -8 0 -7L8 -11 7 -5Q10 -4 15 -1L23 -8 21 0 23 8 15 1Q8 5 4 6L1 10 -2 7Q-10 6 -14 0Z'},body);
  svg('path',{d:'M-10 -3Q-3 -8 5 -5',stroke:'#5696b8',fill:'none','stroke-linecap':'round','stroke-width':1.4},body);
  svg('circle',{cx:-8,cy:-1.4,r:1.1,fill:'#bbecde',stroke:'none'},body);
  const trail=Array.from({length:4},(_,i)=>svg('circle',{r:1+(i%3)*.56,stroke:'#82d4e8',fill:'none','stroke-width':1},world));
  const surface=svg('g',{},world);
  const wash=svg('path',{fill:paint('glass')},surface);
  const cap=svg('path',{stroke:'#cdf8ff','stroke-width':2.15,fill:'none'},surface);
  const echo=svg('path',{stroke:'#71c4ea','stroke-width':1.2,opacity:.86,fill:'none'},surface);
  const bubbles=Array.from({length:13},(_,i)=>{
    const g=svg('g',{},surface);
    const r=1.3+(i*11%7)*.48;
    svg('circle',{r,fill:'#80d9ff','fill-opacity':.22,stroke:'#b5e9fd','stroke-width':.8},g);
    svg('circle',{cx:-.32*r,cy:-.36*r,r:r*.27,fill:'#fff'},g);
    return g;
  });
  // Keep the border under the waves and the scene above them. Drawing paper
  // over transparent pixels would turn its multiply filter into a white veil.

  front.alt=img.alt;
  front.style.cssText='position:absolute;inset:0;';
  back.alt='';
  img.replaceWith(back,layer,front);
  return inertia(layer,(u,v,lag,lagY)=>{
    const tilt=Math.min(1,Math.hypot(u,v));
    const surge=(u-lag)*.5;
    const slope=-.216*(u+surge);
    const rise=13*v+8*(v-lagY);
    const level=x=>247+rise+(x-185)*slope;
    sea.setAttribute('transform','matrix(1 '+slope+' 0 1 0 '+(rise-slope*185)+')');
    ripples.setAttribute('transform','translate('+(lag*7)+' 0)');
    const origin=332-6*u;
    const y0=Math.max(253,278-rise-slope*(origin-185));
    lantern.setAttribute('transform','translate('+origin+' '+y0+')');
    bars.forEach((bar,i)=>{
      const phase=i*2.42+lag*9+u*2;
      const x=Math.sin(phase)*(4+i*.34) - i*(.67+u*1.45);
      attr(bar,{transform:'translate('+x+' '+(i*7.45+Math.cos(phase)*1.6)+')',
        opacity:(.8+.18*Math.sin(phase))*(1-i/31)});
    });
    // Keep the nose clear of the stern, and the tail above Quaking Fist.
    const x=23+lag*5+3*Math.sin(lagY*3)+5*(1-tilt);
    const y=Math.min(300,Math.max(level(x)+17,298+lagY*7-tilt*9));
    const rotation=Math.atan2(y-231,x-21)*180/Math.PI;
    fish.setAttribute('transform','translate('+x+' '+y+') rotate('+(rotation-10+surge*25)+') scale(.82)');
    trail.forEach((bubble,i)=>{
      const f=(i+1)/5;
      const targetY=Math.max(level(x)+3,238);
      attr(bubble,{cx:x+(21-x)*f+Math.sin(i*2+lagY*4)*3,cy:y+(targetY-y)*f-3,opacity:.6+tilt*.35});
    });
    // Separate transparent foreground wave in the sealed lower part of the card.
    // Its low side clears the text at rest and the raised side washes over it.
    const depth=ramp(.43,.98,tilt);
    surface.setAttribute('opacity',depth);
    if(depth===0) return;
    const surfaceY=x=>545-132*depth-(x-185)*(.48*u+.16*surge)+v*19+
      6*Math.sin(x*.035+lag*5)+2.7*Math.sin(x*.086-lagY*6);
    const curve=Array.from({length:76},(_,i)=> (i?'L':'M')+(i*5)+' '+surfaceY(i*5).toFixed(1)).join('');
    wash.setAttribute('d',curve+'V665H0Z');
    cap.setAttribute('d',curve);
    attr(echo,{d:curve,transform:'translate(0 5)'});
    bubbles.forEach((bubble,i)=>{
      const x=9+(i*83+25)%349+lag*6;
      const y=surfaceY(x)+11+((i*11)%7)*5;
      attr(bubble,{transform:'translate('+x+' '+y+')',opacity:.38+.49*(i%3)/2});
    });
  });
}

;
recipes['2-2']=async function(face,img,ext){
const meta={"frame":{"x":"15","y":"11","width":"370","height":"536","viewBox":"0 0 370 536"},"gold":"<g xmlns=\"http://www.w3.org/2000/svg\" transform=\"translate(126 262) rotate(10)\"><ellipse rx=\"9\" ry=\"6.5\" fill=\"#B9802A\"/><ellipse cy=\"-1.1\" rx=\"9\" ry=\"6.5\" fill=\"url(#art-coin)\" stroke=\"#6A3F12\" stroke-width=\"1\" stroke-opacity=\".6\"/><ellipse cy=\"-1.1\" rx=\"5.6\" ry=\"3.8\" fill=\"none\" stroke=\"#B9802A\" stroke-width=\"1\"/><ellipse cx=\"-3.1\" cy=\"-2.9\" rx=\"2.2\" ry=\"1.2\" fill=\"#FFF6D0\" opacity=\".7\"/></g>","tint":"<radialGradient xmlns=\"http://www.w3.org/2000/svg\" id=\"art-coin\" cx=\"0.4\" cy=\"0.35\" r=\"0.7\"><stop offset=\"0\" stop-color=\"#FFE9A0\"/><stop offset=\"0.7\" stop-color=\"#E9B44A\"/><stop offset=\"1\" stop-color=\"#B9802A\"/></radialGradient>"};const {layer,view}=stage(svg("svg",meta.frame));
const coins = [
  [32,78,17,-30,.72],[96,64,8,20,.72],[34,250,13,-20,.72],[340,92,18,-60,.72],
  [354,150,7,-40,.72],[198,62,6,15,.72],[214,74,11,55,.3],[18,192,11,-65,.3],
  [352,280,12,70,.3],[12,140,8,30,.7],[300,170,7,-30,.7]
];
const star = 'M0 -12Q.7 -1.1 8 0Q.7 1.1 0 12Q-.7 1.1 -8 0Q-.7 -1.1 0 -12Z';

const id=uid(),base=await bitmap(url('2-2'+ext));
        if(!face.contains(img))return;
        const parts=svg('svg');parts.innerHTML=meta.gold+meta.tint;
        const special=[parts.firstElementChild],art=parts;
  const defs=svg('defs',{},view);
  const metal=svg('linearGradient',{id:id+'silver',x1:0,y1:0,x2:'.74',y2:1},defs);
  ['#7d82a2','#d1d3eb','#fcffff','#aab3d5','#f8fdff','#848baa'].forEach((c,i)=>
    svg('stop',{offset:i/5,'stop-color':c},metal));
  const bloom=svg('radialGradient',{id:id+'bloom'},defs);
  for (const [offset,opacity] of [[0,.92],[.33,.48],[1,0]]) svg('stop',{offset,'stop-color':'#fff6b7','stop-opacity':opacity},bloom);
  const lights = coins.map(([x,y,r,a,h],i)=>{
    const holder=svg('g',{transform:'translate('+x+' '+y+') rotate('+a+')'},view);
    const shine=svg('g',{opacity:0},holder);
    svg('ellipse',{rx:r*1.65,ry:r*.96,fill:'url(#'+id+'bloom)'},shine);
    svg('path',{d:'M-'+r*.9+' 0Q-'+r*.65+' '+(-r*h*1.08)+' 0 '+(-r*h*.85),
      fill:'none',stroke:'#ffffed','stroke-width':1.45,'stroke-linecap':'round'},shine);
    const spark=svg('path',{d:star,fill:'#fffdf3'},shine);
    return {shine,spark,r,h,a,peak:.12+((i*7)%11)*.083};
  });
  const holder = svg('g',{transform:'translate(126 262) scale(.5)'},view);
  const halo=svg('circle',{r:31,fill:'url(#'+id+'bloom)'},holder);
  const axis = svg('g',{},holder);
  const rim = svg('rect',{x:-18,y:-2,width:36,height:4,rx:2,fill:'#857891'},axis);
  const disc=svg('g',{},axis);
  const original=art.querySelector('[id="art-coin"]').cloneNode(true);
  original.id=id+'gold'; defs.append(original);
  // Preserve the drawing's own outline, highlight and foreshortening when face up.
  const gold=special[0];
  gold.setAttribute('transform','scale(2 '+(2/.72)+')');
  gold.querySelector('[fill="url(#art-coin)"]').setAttribute('fill','url(#'+id+'gold)');
  disc.append(gold);
  const silver=svg('g',{},disc);
  svg('circle',{cy:2,r:18,fill:'#635879'},silver);
  svg('circle',{r:18,fill:'url(#'+id+'silver)',stroke:'#655778','stroke-width':1.2},silver);
  svg('circle',{r:14.2,fill:'none',stroke:'#fff','stroke-width':1.1},silver);
  svg('circle',{r:15.9,fill:'none',stroke:'#596184','stroke-width':.85,'stroke-dasharray':'1 2.32'},silver);
  // Chamfered numerals stay legible even if a mobile browser substitutes fonts.
  const number='M-10 -4L-6 -7V7M-9 7H-3 M9 -2C9 -9 1 -9 1 -3C1 2 6 3 9 -1Q8 4 3 7';
  for(const [dy,c,w] of [[1.35,'#fbffff',3.3],[0,'#505477',3.1],[-.9,'#adb3cc',1]])
    svg('path',{d:number,transform:'translate(0 '+dy+')',stroke:c,'stroke-width':w,fill:'none','stroke-linejoin':'round','stroke-linecap':'round'},silver);
  const flare=svg('path',{d:star,fill:'#fff'},holder);
  const draw=(u,v=0)=>{
    const r=Math.min(1,Math.hypot(u,v));
    const dir=u<0?-1:1;
    for(const {shine,spark,peak,a,h,r:radius} of lights){
      const offset=(r-(dir<0?1.06-peak:peak))/.155;
      const alpha=Math.exp(-offset*offset*1.65)*ramp(.02,.16,r);
      shine.setAttribute('opacity',alpha);
      spark.setAttribute('transform','translate('+radius*(-.42+.28*offset)+' '+(-radius*h*.68)+') rotate('+(-a+offset*25)+') scale('+alpha*radius*.075+')');
    }
    const t=ramp(.08,.78,r), split=.43;
    const spin=t<split? t/split : (t-split)/(1-split);
    const sy=t<split?.72*Math.cos(spin*Math.PI/2):Math.sin(spin*Math.PI/2);
    axis.setAttribute('transform','rotate('+(10*(1-t)+dir*4*Math.sin(t*Math.PI))+')');
    rim.setAttribute('opacity',1-ramp(.05,.6,sy));
    disc.setAttribute('transform','scale(1 '+Math.max(.01,sy)+')');
    gold.setAttribute('opacity',t<split?1:0);
    silver.setAttribute('opacity',t>=split?1:0);
    const bright=ramp(.5,.78,r);
    attr(metal,{x1:dir*.25*bright,x2:.8-dir*.25*bright});
    halo.setAttribute('opacity',bright*.4);
    flare.setAttribute('transform','translate('+(14*dir)+' -12) scale('+(.1*r+bright*.48)+')');
  };
  draw(0,0);
  base.alt=img.alt;
  img.replaceWith(base,layer);
  return draw;
}

;
recipes['2-4']=async function(face,img,ext){
  const foil = face.querySelector('.holo');
  if (foil) foil.style.opacity = '.68';
  const scuffs = document.createElement('div');
  const mask = 'url("' + url('wear.svg') + '") center/100% 100% no-repeat';
  Object.assign(scuffs.style, {
    position:'absolute', inset:'0', pointerEvents:'none', opacity:'0',
    background:'radial-gradient(ellipse at 50% 50%,#fffef2 4%,#ffe7c5aa 15%,transparent 40%) 50% 50% / 230% 175% no-repeat',
    mixBlendMode:'screen', webkitMask:mask, mask,
  });
  face.append(scuffs);
  return (u,v) => {
    const strength = Math.min(1, Math.hypot(u,v)*1.8);
    scuffs.style.opacity = String(.86 * strength);
    scuffs.style.backgroundPosition = (51-u*45)+'% '+(42+v*57)+'%';
  };
}

;
recipes['4-1']=async function(face,img,ext){
const meta={"frame":{"x":"31","y":"54","width":"340","height":"210","viewBox":"0 0 340 210"},"hands":["M198,193 C182,180 191,173 199,181 C205,171 217,179 198,193 Z","M267,194 C250,184 256,176 264,182 C273,172 283,181 267,194 Z"]};const {layer,view}=stage(svg("svg",meta.frame));
const hands=meta.hands;
        const [base,head]=await Promise.all(['4-1','balloon'].map(n=>bitmap(url(n+ext))));
  if(!face.contains(img)) return ()=>{};
  base.alt=img.alt;

  const cords=svg('g',{stroke:'#493060','stroke-width':2.1,fill:'none','stroke-linecap':'round'},view);
  const arms=hands.map(d=>{
    const cord=svg('path',{},cords);
    const heart=svg('path',{d,fill:'#f7d04a',stroke:'#3a2a4a','stroke-width':1.4,'stroke-linejoin':'round'},view);
    return {cord,heart};
  });
  const balloon=svg('image',{href:head.src,x:166,y:-8,width:115,height:130},view);
  const foil=face.querySelector('.holo');
  // The balloon lives above the moving foil. Remove only its old static mask,
  // leaving the common birthday stamp cutout intact.
  if(foil){
    const oldMask=getComputedStyle(foil).getPropertyValue('--h-sh-body');
    if(oldMask.includes('%3Csvg x='))
      foil.style.setProperty('--h-sh-body',oldMask.replace(/%3Csvg x=.*?%3C\/svg%3E/i,''));
  }
  img.replaceWith(base);
  if(foil) foil.after(layer);
  else base.after(layer);

  return inertia(layer,(u,v,lagU,lagV)=>{
    const lift=Math.hypot(u,v);
    const contact=ramp(.36,1,lift);
    const above=13-11*ramp(0,.42,lift);
    const sx=1+.076*contact, sy=1-.145*contact;
    const angle=-(u*3.5+(u-lagU)*5)*(1-.5*contact);
    const cos=Math.cos(angle*Math.PI/180), sin=Math.sin(angle*Math.PI/180);
    const cx=225+u*36,cy=above+53*sy;
    balloon.setAttribute('transform','translate('+cx+' '+cy+') rotate('+angle+') scale('+sx+' '+sy+') translate(-225 -53)');
    const drag=(lagU-u)*13;
    const rise=ramp(.16,.97,Math.hypot(lagU,lagV));
    arms.forEach(({cord,heart},index)=>{
      // Map the two collar anchors through the same transform as the body.
      const side=index?1:-1;
      const ax=(index?11:-7)*sx, ay=(index?53:54)*sy;
      const x=cx+ax*cos-ay*sin,y=cy+ax*sin+ay*cos;
      const endX=(index?263:199)+lagU*19+drag+side*rise*6;
      const endY=(index?183:185)+6-rise*21+lagV*4+side*lagU*4;
      const bend=drag*.7-side*(8+contact*3);
      const d='M'+x+' '+y+' C'+(x+4+bend*.4)+' '+(y+23)+' '+(endX+bend)+' '+(endY-23)+' '+endX+' '+endY;
      attr(cord,{d});
      const angle=lagU*6+drag*1.4-side*contact*7;
      heart.setAttribute('transform','translate('+endX+' '+endY+') rotate('+angle+') translate('+(index?'-263 -183':'-199 -185')+')');
    });
  });
}

;
return function(holo,state){
  if(holo.classList.contains('back-stars'))return;
  const face=holo.parentElement,img=face?.querySelector('img');
  const slot=img?.src.includes('v=edition-24')?'2-4':img?.src.match(/cards\/([1-5]-[1-6])\//)?.[1];
  const mount=recipes[slot];
  if(!mount)return;
  mount(face,img,img.src.includes('.webp')?'.webp':'.svg').then(effect=>{
    if(effect&&holo.isConnected){state.edition=effect;effect(state.u,state.v);}
  }).catch(e=>console.error('Card effect',slot,e));
};
})();