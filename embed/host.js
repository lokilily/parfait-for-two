// 放在你自己的页面里：把芭菲装进一个 iframe，跟它说话。用法见 docs/CONNECT.md
window.ParfaitHost={mount(box,o={}){
  const src=new URL(o.src||'/parfait/index.html',location.href),f=document.createElement('iframe');
  f.src=src.href;f.title='芭菲';f.style.cssText='border:0;width:100%;height:100%;display:block';
  const to=m=>f.contentWindow&&f.contentWindow.postMessage(m,src.origin),wait=new Map();
  const on=async e=>{
    if(e.source!==f.contentWindow||e.origin!==src.origin)return;const d=e.data||{};
    if(d.parfait==='ready'){to({parfait:'config',names:o.names,ask:!!o.ask});o.onReady&&o.onReady()}
    else if(d.parfait==='ask'){
      const c=new AbortController();wait.set(d.id,c);
      try{to({parfait:'answer',id:d.id,draft:await o.ask(d.ctx,{signal:c.signal})})}
      catch(x){to({parfait:'answer',id:d.id,error:String(x&&x.message||x)})}
      wait.delete(d.id)
    }
    else if(d.parfait==='cancel'){const c=wait.get(d.id);c&&c.abort()}
    else if(d.parfait==='serve')o.onServe&&o.onServe(d.cup);
    else if(d.parfait==='shelf')o.onShelf&&o.onShelf(d.cup)
  };
  addEventListener('message',on);box.append(f);
  return{frame:f,make:g=>to({parfait:'make',draft:g}),night:v=>to({parfait:'night',on:!!v}),remove(){removeEventListener('message',on);f.remove()}}
}};
