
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


      const m=await import('./'+(back?'light':slots[id])+'/'+id+'.js?v=2');
      if(!holo.isConnected||holo.parentElement!==host)return;


      const surface=document.createElement('div');
      surface.style.cssText='position:absolute;inset:0;pointer-events:none;isolation:isolate';
      host.insertBefore(surface,img);surface.append(img,holo);
      const ctx={ext,back,state:shared,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
        backSrc:'work/card-plan/card-back.'+ext,aim:(x,y)=>state.center?.(x,y)};
      const update=await m.mount(surface,ctx);
      if(!holo.isConnected)return;
      if(id==='4-3')host.style.overflow='visible';
      if(id==='2-5'||id==='3-5'){


        const k=id==='2-5'?.35:.2;
        const area=getComputedStyle(holo).getPropertyValue('--h-area');

        const panel=.85*k,box=1-(1-.985*k)/(1-panel);
        if(area.includes("fill-opacity='.85'")&&area.includes("fill-opacity='.9'"))
          holo.style.setProperty('--h-area',area.replace("fill-opacity='.85'","fill-opacity='"+panel.toFixed(3)+"'").replace("fill-opacity='.9'","fill-opacity='"+box.toFixed(3)+"'"));
        else holo.style.opacity=k;
      }
      state.gesture=ctx;
      state.third=update;
      surface.dataset.motion=id;
    }catch(e){console.error('Card motion',id,e)}
  };
})();
