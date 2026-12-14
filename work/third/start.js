
(()=>{
  const slots={'1-1':'meadow','1-5':'extension','2-5':'paper','3-2':'meadow',
    '3-5':'meadow','4-3':'paper','4-4':'extension','5-1':'paper','5-3':'extension'};
  const shared={};
  window.mountThird=async (holo,state)=>{
    const host=holo.parentElement, img=host.querySelector('img');
    const back=holo.classList.contains('back-stars');
    const id=back?'wish':img?.src.match(/cards\/([1-5]-[1-6])\//)?.[1];
    if(!img||(!back&&!slots[id]))return;
    const ext=img.src.includes('.webp')?'webp':'svg';
    try{
      const m=await import('./'+(back?'light':slots[id])+'/'+id+'.js');
      if(!holo.isConnected||holo.parentElement!==host)return;


      const surface=document.createElement('div');
      surface.style.cssText='position:absolute;inset:0;pointer-events:none;isolation:isolate';
      host.insertBefore(surface,img);surface.append(img,holo);
      const ctx={ext,back,state:shared,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
        backSrc:'work/card-plan/card-back.'+ext,aim:(x,y)=>state.center?.(x,y)};
      const update=await m.mount(surface,ctx);
      if(!holo.isConnected)return;
      if(id==='4-3')host.style.overflow='visible';
      if(id==='2-5'||id==='3-5')holo.style.opacity=id==='2-5'?'.35':'.2';
      state.gesture=ctx;
      state.third=update;
      surface.dataset.motion=id;
    }catch(e){console.error('Card motion',id,e)}
  };
})();
