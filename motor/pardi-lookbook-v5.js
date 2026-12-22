(function(){
document.body.insertAdjacentHTML('afterbegin', "<header class=\"top\">\n  <button class=\"burger\" id=\"burger\" type=\"button\" aria-label=\"Abrir el menú de prendas\" aria-expanded=\"false\" aria-controls=\"drawer\"><i></i><i></i><i></i></button>\n  <a class=\"logo\" href=\"#prendas\" aria-label=\"PARDI, inicio\">PARDI</a>\n  <span aria-hidden=\"true\"></span>\n</header>\n<div class=\"scrim\" id=\"scrim\"></div>\n<aside class=\"drawer\" id=\"drawer\" aria-label=\"Prendas de su selección\" inert>\n  <div class=\"dhead\"><span class=\"caps\">Su selección</span><button type=\"button\" id=\"dclose\" aria-label=\"Cerrar el menú\">Cerrar</button></div>\n  <nav id=\"dlist\"></nav>\n</aside>\n\n<main id=\"view\"></main>\n\n\n\n<p class=\"legal\">Las imágenes son visualizaciones de referencia. Cada prenda se confecciona a su medida y puede variar en detalles.</p>");

const {WA, PEDIDO, PRENDAS} = window.PL;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad = n => String(n).padStart(2,'0');
let actual = null, foto = 0;

function home(){
  actual = null; document.body.classList.remove('has-cta');
  $('#view').innerHTML = `
  <section class="hero">
    <p class="cap caps">Su selección · ${esc(PEDIDO.folio)}</p>
    <p class="name">${esc(PEDIDO.cliente)}</p>
    <p class="cap caps">${esc(PEDIDO.fecha)}</p>
  </section>
  <div class="rule"></div>
  <div class="listhead caps"><span>Prendas</span><span>${PRENDAS.length}</span></div>
  <section class="grid" aria-label="Prendas del pedido">
    ${PRENDAS.map((p,i)=>`
    <a class="card" href="#${p.id}">
      <div class="ph">
        <span class="num caps">${pad(i+1)}</span>
        ${p.fotos.length ? `<img src="${p.fotos[0].src}" alt="${esc(p.fotos[0].alt)}">` : `<span class="soon caps">Visualización<br>en preparación</span>`}
      </div>
      <div class="meta">
        <p class="n">${esc(p.nombre)}</p>
        <p class="f">${esc(p.mill)} · ${esc(p.col||p.tela)}</p>
      </div>
    </a>`).join('')}
  </section>
  ${PEDIDO.etiqueta?`<section class="etq"><p class="cap caps">Su etiqueta</p>${typeof PEDIDO.etiqueta==='string'?`<img src="${PEDIDO.etiqueta}" alt="Etiqueta tejida Su Misura con el nombre ${esc(PEDIDO.cliente)}" loading="lazy">`:`<div class="lab" role="img" aria-label="Etiqueta Su Misura con el nombre ${esc(PEDIDO.cliente)}"><span>SU MISURA</span><strong>${esc(PEDIDO.cliente)}</strong></div>`}</section>`:''}`;
  scrollTo(0,0);
}

function prenda(i){
  const p = PRENDAS[i]; actual = p; foto = 0; document.body.classList.add('has-cta');
  const n = PRENDAS.length, sig = PRENDAS[(i+1)%n], ant = PRENDAS[(i-1+n)%n];
  const msg = encodeURIComponent(`Hola, tengo un comentario sobre la prenda ${pad(i+1)} de mi pedido ${PEDIDO.folio} (${p.nombre}, ${p.mill} ${p.tela}): `);
  const varias = p.fotos.length > 1;
  $('#view').innerHTML = `
  <section class="pdp">
    <div class="info">
      <div class="crumb caps"><a href="#prendas">‹&nbsp;&nbsp;Prendas</a></div>
      <div class="head">
        <div><h1>${esc(p.nombre)}</h1><span class="coll caps">${esc(p.mill)} · ${esc(p.col||p.tela)}</span></div>
        <span class="count"><a href="#${ant.id}" aria-label="Prenda anterior: ${esc(ant.nombre)}">‹</a><span>${pad(i+1)} / ${pad(n)}</span><a href="#${sig.id}" aria-label="Prenda siguiente: ${esc(sig.nombre)}">›</a></span>
      </div>
      <div class="desc">
        ${[p.texto,p.nota].filter(Boolean).map(t=>`<p>${esc(t)}</p>`).join('')}${p.datos?`<p class="datos">${esc(p.datos)}</p>`:''}
        <div class="links"><button type="button" data-go="detalles">Detalles</button>${p.look?'<button type="button" data-go="llevarlo">Completar el look</button>':''}</div>
      </div>
      <div class="cta">
        <a class="btn line" href="#${sig.id}">Siguiente prenda</a>
        <a class="btn solid" href="${WA}${msg}">Comentar con PARDI</a>
      </div>
    </div>
    <div class="gal">
      <span class="tag caps">${esc(p.mill)} · ${esc(p.col||p.tela)}</span>
      <div class="track" id="track" tabindex="0" aria-label="Vistas de la prenda">
        ${p.fotos.length ? p.fotos.map(f=>`<div class="slide"><img src="${f.src}" alt="${esc(f.alt)}"></div>`).join('') :
          `<div class="slide soon"><span class="caps">Visualización en preparación</span><span>${esc(p.mill)} · ${esc(p.col||p.tela)}</span></div>`}
      </div>
      ${varias ? `
      <button type="button" class="nav prev" id="prev" aria-label="Vista anterior" disabled>‹</button>
      <button type="button" class="nav next" id="next" aria-label="Vista siguiente">›</button>
      <div class="thumbs" role="group" aria-label="Elegir vista">
        ${p.fotos.map((f,k)=>`<button type="button" data-k="${k}" aria-pressed="${k===0}" aria-label="${esc(f.nombre)}"><img src="${f.src}" alt=""></button>`).join('')}
      </div>
      <div class="dashes" aria-hidden="true">${p.fotos.map((f,k)=>`<i class="${k===0?'on':''}"></i>`).join('')}</div>
      <span class="capn caps" id="capn">${esc(p.fotos[0].nombre)}</span>` : ''}
    </div>
  </section>
  <section class="sec">
    <details class="fold" id="detalles" open>
      <summary>Detalles</summary>
      <dl class="specs">${p.specs.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    </details>
  </section>
  ${p.look ? `<section class="look" id="llevarlo">
    <h2 class="caps"><span>Para completar el look</span></h2>
    <div class="wear">${p.look.map(([k,t,d,src])=>`<article><div class="ph">${src?`<img src="${src}" alt="${esc(t)}" loading="lazy">`:`<span class="caps">${esc(k)}</span>`}</div><p class="t">${esc(t)}</p><p class="d">${esc(d)}</p></article>`).join('')}</div>
  </section>`:''}`;
  $$('[data-go]').forEach(b=>b.addEventListener('click',()=>{const d=document.getElementById(b.dataset.go); if(!d) return; if('open' in d) d.open=true; d.scrollIntoView({behavior:'smooth',block:'start'});}));
  $$('.thumbs button').forEach(b=>b.addEventListener('click',()=>ir(+b.dataset.k)));
  $('#prev')?.addEventListener('click',()=>ir(foto-1));
  $('#next')?.addEventListener('click',()=>ir(foto+1));
  $('#track').addEventListener('scroll',()=>{ const t=$('#track'); marcar(Math.round(t.scrollLeft/t.clientWidth)); },{passive:true});
  scrollTo(0,0);
}

function ir(k){
  if(!actual) return;
  const t = $('#track'), n = actual.fotos.length; if(!t || n<2) return;
  k = Math.max(0, Math.min(n-1, k));
  t.scrollTo({left:k*t.clientWidth, behavior:'smooth'});
}
function marcar(k){
  if(!actual || k===foto || !actual.fotos[k]) return; foto = k;
  $$('.thumbs button').forEach((b,j)=>b.setAttribute('aria-pressed',j===k));
  $$('.dashes i').forEach((d,j)=>d.classList.toggle('on',j===k));
  const c = $('#capn'); if(c) c.textContent = actual.fotos[k].nombre;
  const pv = $('#prev'), nx = $('#next'); if(pv) pv.disabled = k===0; if(nx) nx.disabled = k===actual.fotos.length-1;
}
function ruta(){
  const i = PRENDAS.findIndex(p=>p.id===location.hash.slice(1));
  i>=0 ? prenda(i) : home();
}
addEventListener('hashchange', ruta);
function menu(abrir){
  $('#burger').setAttribute('aria-expanded', abrir); $('#drawer').inert = !abrir;
  if(abrir){ $('#dlist').innerHTML = PRENDAS.map((p,i)=>`<a href="#${p.id}"${PRENDAS[i]===actual?' aria-current="page"':''} style="transition-delay:${abrir?120+i*60:0}ms"><span class="n">${pad(i+1)}</span><span>${esc(p.corto||p.nombre)}<small>${esc(p.mill)} · ${esc(p.col||p.tela)}</small></span></a>`).join('') + `<a href="#prendas" style="transition-delay:${120+PRENDAS.length*60}ms"><span class="n"></span><span>Ver todas</span></a>`; }
  requestAnimationFrame(()=>{ $('#drawer').classList.toggle('open',abrir); $('#scrim').classList.toggle('open',abrir); if(abrir) $('#dclose').focus({preventScroll:true}); });
}
$('#burger').addEventListener('click',()=>menu(true));
$('#dclose').addEventListener('click',()=>menu(false));
$('#scrim').addEventListener('click',()=>menu(false));
addEventListener('hashchange',()=>menu(false));
$('#dlist').addEventListener('click',()=>menu(false));
addEventListener('keydown', e=>{ if(e.key==='Escape') menu(false); if(e.key==='ArrowRight') ir(foto+1); if(e.key==='ArrowLeft') ir(foto-1); });
ruta();

})();
