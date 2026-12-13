/* Gran Notturno Maclodio · News dal database (articoli approvati nell'area riservata) */
(function(){
  const SB="https://gbqimrsqwfmclwwvnvpz.supabase.co",KEY="sb_publishable_QkKHWcIRlVy5Ys4gfYwWFQ_ekszisHC";
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const foto=(p,thumb)=>SB+"/storage/v1/object/public/foto/"+(thumb?"t/":"")+String(p).split("/").map(encodeURIComponent).join("/");
  const data=d=>d?new Date(d).toLocaleDateString("it-IT",{day:"numeric",month:"long",year:"numeric"}):"";
  async function get(q){
    const r=await fetch(SB+"/rest/v1/articoli?"+q,{headers:{apikey:KEY,Accept:"application/json"}});
    if(!r.ok)throw new Error(r.status);return r.json();
  }
  const card=(a,base)=>`<a class="news-card" href="${base}?a=${encodeURIComponent(a.id)}">
    ${a.foto?`<img src="${foto(a.foto,true)}" alt="" loading="lazy">`:`<span class="news-ph" aria-hidden="true"></span>`}
    <span class="news-txt"><small>${esc(data(a.pubblicato_il))}${a.firma?" · "+esc(a.firma):""}</small><b>${esc(a.titolo)}</b>${a.sommario?`<span>${esc(a.sommario)}</span>`:""}</span></a>`;
  window.GNMNews={
    /* home: ultime notizie; la sezione resta nascosta se non ce ne sono */
    async home(){
      const sec=document.getElementById("news"),box=document.getElementById("news-list"),nav=document.getElementById("nav-news");
      if(!sec||!box)return;
      try{const list=await get("select=id,titolo,sommario,foto,firma,pubblicato_il&stato=eq.pubblicato&order=pubblicato_il.desc&limit=3");
        if(!list.length)return;
        box.innerHTML=list.map(a=>card(a,"news/")).join("");sec.hidden=false;if(nav)nav.hidden=false;
      }catch(e){/* rete assente o servizio in pausa: la home resta com'è */}
    },
    /* pagina news: elenco completo oppure un articolo */
    async pagina(){
      const main=document.getElementById("news-main"),id=new URLSearchParams(location.search).get("a");
      try{
        if(id){
          const [a]=await get("select=*&stato=eq.pubblicato&id=eq."+encodeURIComponent(id));
          if(!a){main.innerHTML=`<p class="vuoto">Articolo non trovato. <a href="./">Torna alle news</a></p>`;return}
          document.title=a.titolo+" · Gran Notturno Maclodio";
          const md=document.querySelector('meta[name="description"]');if(md&&a.sommario)md.setAttribute("content",a.sommario);
          const par=String(a.testo||"").split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean).map(p=>`<p>${esc(p).replace(/\n/g,"<br>")}</p>`).join("");
          main.innerHTML=`<article class="art"><a class="back" href="./">← Tutte le news</a>
            <small class="meta">${esc(data(a.pubblicato_il))}${a.firma?" · "+esc(a.firma):""}</small><h1>${esc(a.titolo)}</h1>
            ${a.sommario?`<p class="som">${esc(a.sommario)}</p>`:""}${a.foto?`<img class="cover" src="${foto(a.foto)}" alt="">`:""}<div class="body">${par}</div>
            <div class="share"><a class="btn" href="https://wa.me/?text=${encodeURIComponent(a.titolo+" "+location.href)}" target="_blank" rel="noopener">Condividi su WhatsApp</a></div></article>`;
        }else{
          const list=await get("select=id,titolo,sommario,foto,firma,pubblicato_il&stato=eq.pubblicato&order=pubblicato_il.desc&limit=100");
          main.innerHTML=`<h1>News</h1><p class="lead">Cronache, risultati e storie del Gran Notturno Maclodio.</p>`+(list.length?`<div class="news-grid">${list.map(a=>card(a,"./")).join("")}</div>`:`<p class="vuoto">Non ci sono ancora news: torna presto.</p>`);
        }
      }catch(e){main.innerHTML=`<p class="vuoto">Le news non sono raggiungibili in questo momento. Riprova tra poco.</p>`}
    }
  };
})();
