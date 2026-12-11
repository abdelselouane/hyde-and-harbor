// Tile estimator engine — vanilla DOM logic mounted into a container by the TileEngine component.
// All pricing math lives here; all prices/factors live in lib/tileConfig.js.
import { TILE, COLORS } from './tileConfig';

export function mountTileEngine(root) {
  const cleanups = [];
  if (root.dataset.mounted) return () => {};
  root.dataset.mounted = '1';
/* ============ ENGINE CORE ============ */
const state={ans:{}, dims:{}, extras:{}, tier:null, color:'#E7DECE', grout:'#B5A594', notes:'', items:[]};
const money=n=>'$'+Math.round(n).toLocaleString('en-US');
const um=n=>'$'+(Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
function opt(qid){ const q=TILE.questions.find(q=>q.id===qid); return q.options.find(o=>o.id===state.ans[qid]); }
function fmtDims(f){ if(!f) return {w:24,h:12}; if(f.shapes){ const sh=f.shapes.find(x=>x.id===state.shape)||f.shapes[f.shapes.length-1]; return {w:sh.w,h:sh.h}; } return {w:f.w,h:f.h}; }
function fmtLabel(f){ if(!f) return ''; if(f.shapes){ const sh=f.shapes.find(x=>x.id===state.shape)||f.shapes[f.shapes.length-1]; return sh.t.replace(/^(Square|Rectangle) /,''); } return f.t; }
function renderWalls(label,aName,bName,totalWord){ const box=$('#walls'); if(!box) return; state.wallCfg={label,aName,bName,totalWord}; const u=state.unit==='in'?'in':'ft'; const div=state.unit==='in'?144:1;
  box.innerHTML=''; let total=0;
  state.walls.forEach((wl,i)=>{ const sf=((parseFloat(wl.w)||0)*(parseFloat(wl.h)||0))/div; total+=sf; const row=document.createElement('div'); row.className='wall';
    row.innerHTML=`<span class="wl">${label} ${i+1}</span><input type="number" min="0" step="0.5" inputmode="decimal" placeholder="${aName} ${u}" value="${wl.w}" data-w="${i}"><span class="x">×</span><input type="number" min="0" step="0.5" inputmode="decimal" placeholder="${bName} ${u}" value="${wl.h}" data-h="${i}"><span class="sf num">${sf?sf.toFixed(1)+' sf':''}</span><button type="button" class="rm" data-rm="${i}" ${state.walls.length===1?'disabled':''}>Remove</button>`;
    box.appendChild(row); });
  const foot=document.createElement('div'); foot.className='wallfoot'; foot.innerHTML=`<button type="button" class="btn" style="width:auto;padding:7px 12px;font-size:13px" id="addWall">+ Add a ${label.toLowerCase()}</button><span class="num"><b>${total.toFixed(1)} sq ft</b> ${totalWord}</span>`; box.appendChild(foot);
  box.querySelectorAll('[data-w]').forEach(i=>i.addEventListener('input',e=>{ state.walls[+e.target.dataset.w].w=e.target.value; refreshWallTotals(); update(); }));
  box.querySelectorAll('[data-h]').forEach(i=>i.addEventListener('input',e=>{ state.walls[+e.target.dataset.h].h=e.target.value; refreshWallTotals(); update(); }));
  box.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{ state.walls.splice(+b.dataset.rm,1); renderWalls(label,aName,bName,totalWord); update(); });
  $('#addWall').onclick=()=>{ state.walls.push({w:'',h:''}); renderWalls(label,aName,bName,totalWord); box.querySelector(`[data-w="${state.walls.length-1}"]`).focus(); };
}
function refreshWallTotals(){ const div=state.unit==='in'?144:1; let total=0; root.querySelectorAll('#walls .wall').forEach((row,i)=>{ const sf=((parseFloat(state.walls[i].w)||0)*(parseFloat(state.walls[i].h)||0))/div; total+=sf; row.querySelector('.sf').textContent=sf?sf.toFixed(1)+' sf':''; }); const f=document.querySelector('#walls .wallfoot .num'); if(f) f.innerHTML=`<b>${total.toFixed(1)} sq ft</b> ${(state.wallCfg||{}).totalWord||'total'}`; }
function qty(){ const w=opt('where'); if(!w) return 0; const v=k=>parseFloat(state.dims[k])||0;
  const div = state.unit==='in' ? 144 : 1;
  if(w.id==='risers') return v('a')*v('b')/144*Math.max(1,v('n')||1);
  return (state.walls||[]).reduce((a,wl)=>a+((parseFloat(wl.w)||0)*(parseFloat(wl.h)||0))/div,0); }
function labor_ps(r){ return r.labor/r.sf; }
function calc(){
  const sf=qty(); if(sf<=0) return null;
  const b=TILE.base; let laborMult=1, daysMult=1, laborAdders=[], matAdders=[];
  for(const q of TILE.questions){ const o=opt(q.id); if(!o) return null;
    laborMult*=(o.labor||1); daysMult*=(o.days||1);
    if(o.adder) (o.adderType==='labor'?laborAdders:matAdders).push({n:o.adderNote||o.t, perSf:o.adder}); }
  const autos=(opt('where').auto||[]); const autoTotal=autos.reduce((a,x)=>a+x.perSf,0)*sf;
  const f=opt('format'), l=opt('layout'); const waste=Math.max(f.waste,l.waste)+Math.min(f.waste,l.waste)/2;
  const laborPerSf=b.labor*laborMult, laborAdderPerSf=laborAdders.reduce((a,x)=>a+x.perSf,0), matAdderPerSf=matAdders.reduce((a,x)=>a+x.perSf,0);
  let days=sf/(b.sfPerDay/laborMult)*daysMult; days=Math.max(b.minDays, Math.ceil(days*2)/2);
  const labor=(laborPerSf+laborAdderPerSf)*sf; const smallFee = 0;
  const setting=(b.setting+matAdderPerSf)*sf;
  let extrasTotal=0, extrasList=[];
  for(const e of TILE.extras){ const on=state.extras[e.id]; if(!on||!on.on) continue;
    const n=e.unit==='sf'?sf:(parseFloat(on.n)||0); const amt=n*e.price; if(amt>0){extrasTotal+=amt; extrasList.push({n:e.t, amt, q:n, unit:e.unit});} }
  const T1=Math.max(labor+smallFee+setting+autoTotal+extrasTotal, b.minCharge);
  return {sf, autos, autoTotal, smallFee, laborPerSf, laborMult, laborAdders, matAdders, laborAdderPerSf, matAdderPerSf, labor, setting, extrasTotal, extrasList, waste, days, T1, minHit: labor+smallFee+setting+autoTotal+extrasTotal<b.minCharge};
}

/* ============ UI ============ */
const $=s=>root.querySelector(s);
const qs=$('#qs');
TILE.questions.forEach((q,qi)=>{
  const sec=document.createElement('section'); sec.className='q'; sec.id='q_'+q.id;
  sec.innerHTML=`<header><div><div class="eyebrow">${qi+1} of ${TILE.questions.length+1}</div><h2>${q.title}</h2></div><div class="muted">${q.sub}</div></header><div class="opts"></div>${q.id==='where'?'<div class="fields" id="dims" style="margin-top:12px"></div>':''}`;
  const box=sec.querySelector('.opts');
  q.options.forEach(o=>{ const b=document.createElement('button'); b.type='button'; b.className='opt'; b.dataset.q=q.id; b.dataset.id=o.id; b.setAttribute('aria-pressed','false');
    const fac=[]; if(o.labor&&o.labor!==1) fac.push(`labor ×${o.labor.toFixed(2)}`); if(o.adder) fac.push(`+${um(o.adder)}/sf ${o.adderNote}`); if(o.mat) fac.push(`tile ${um(o.mat)}/sf`); if(o.waste) fac.push(`${Math.round(o.waste*100)}% waste`);
    b.innerHTML=`<div class="t">${o.t}</div><div class="s">${o.s}</div><div class="f">${fac.join(' · ')||'baseline'}</div>`;
    b.onclick=()=>{ state.ans[q.id]=o.id; box.querySelectorAll('.opt').forEach(x=>x.setAttribute('aria-pressed',x.dataset.id===o.id)); if(q.id==='where') buildDims(o); if(q.id==='format') renderShapes(); if(q.id==='material'&&o.color&&!state.colorPicked){state.color=o.color; syncSwatches();} update(); };
    box.appendChild(b); });
  if(q.id==='format'){ const sh=document.createElement('div'); sh.className='shapes'; sh.id='shapes'; sh.hidden=true; sec.appendChild(sh); }
  qs.appendChild(sec);
});
function renderShapes(){ const f=opt('format'); const box=$('#shapes'); if(!f||!f.shapes){ box.hidden=true; state.shape=undefined; return; } box.hidden=false; if(!f.shapes.find(x=>x.id===state.shape)) state.shape=f.shapes[f.shapes.length-1].id;
  box.innerHTML='<span class="muted">Shape</span>'+f.shapes.map(x=>`<button type="button" data-shape="${x.id}" aria-pressed="${state.shape===x.id}">${x.t}</button>`).join('');
  box.querySelectorAll('[data-shape]').forEach(b=>b.onclick=()=>{ state.shape=b.dataset.shape; renderShapes(); update(); }); }
const ex=document.createElement('section'); ex.className='q'; ex.innerHTML=`<header><div><div class="eyebrow">${TILE.questions.length+1} of ${TILE.questions.length+1}</div><h2>Anything extra?</h2></div><div class="muted">Only what applies to your location is shown.</div></header><div class="extras" id="extras"><div class="muted">Choose a location first to see the extras that apply.</div></div><label class="f" style="margin-top:14px"><span>Special notes <small>(optional)</small></span><textarea id="notes" placeholder="Outlets in the backsplash, matching an existing pattern, a specific grout line width, access hours..."></textarea></label>`; qs.appendChild(ex); $('#notes').addEventListener('input',e=>{state.notes=e.target.value;});

function buildDims(o){
  const d=$('#dims'); const u=()=>state.unit==='in'?'in':'ft'; const mk=(id,l,ph)=>`<label class="f"><span>${l}</span><input type="number" min="0" step="0.5" id="d_${id}" placeholder="${ph}" inputmode="decimal"></label>`;
  const toggle=`<div class="unit"><span class="muted">Measure in</span><button type="button" data-unit="ft" aria-pressed="${state.unit!=='in'}">feet</button><button type="button" data-unit="in" aria-pressed="${state.unit==='in'}">inches</button></div>`;
  if(o.dims==='lw'){ d.innerHTML=toggle+'<div class="muted" style="grid-column:1/-1">Not a simple rectangle? Split the floor into rectangular sections (an L-shape is two) and add each one; we total them.</div><div class="walls" id="walls"></div>'; state.walls = state.walls && state.walls.length ? state.walls : [{w:'',h:''}]; renderWalls('Section','length','width','total area'); }
  else if(o.id==='risers') d.innerHTML=mk('a','Riser width (in)','36')+mk('b','Riser height (in)','7.5')+mk('n','Number of risers','13');
  else { d.innerHTML=toggle+'<div class="walls" id="walls"></div>'; state.walls = state.walls && state.walls.length ? state.walls : [{w:'',h:''}]; renderWalls('Wall','width','height','total surround'); }
  d.querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>{ state.unit=b.dataset.unit; buildDims(o); update(); });
  state.dims={}; d.querySelectorAll('input[id^=d_]').forEach(i=>{ if(i.value) state.dims[i.id.slice(2)]=i.value; i.addEventListener('input',()=>{state.dims[i.id.slice(2)]=i.value; update();}); });
  const exb=$('#extras'); exb.innerHTML=''; state.extras={};
  TILE.extras.filter(e=>e.showFor.includes(o.id)).forEach(e=>{ const row=document.createElement('label'); row.className='extra';
    row.innerHTML=`<input type="checkbox" data-ex="${e.id}"><span><b>${e.t}</b><br><span class="muted">${e.s}</span></span><span class="p">${e.unit==='sf'?um(e.price)+' / sf':e.unit==='lf'?`<input type="number" min="0" step="1" placeholder="lf" data-exn="${e.id}"> × ${um(e.price)}`:`<input type="number" min="0" step="1" placeholder="qty" data-exn="${e.id}"> × ${money(e.price)}`}</span>`;
    exb.appendChild(row); });
  if(!exb.children.length) exb.innerHTML='<div class="muted">No extras for this location.</div>';

  exb.querySelectorAll('[data-ex]').forEach(c=>c.addEventListener('change',()=>{ state.extras[c.dataset.ex]={...(state.extras[c.dataset.ex]||{}), on:c.checked}; update(); }));
  exb.querySelectorAll('[data-exn]').forEach(c=>c.addEventListener('input',()=>{ state.extras[c.dataset.exn]={...(state.extras[c.dataset.exn]||{}), n:c.value}; update(); }));
  const first=d.querySelector('input'); if(first) first.focus();
}

function update(){
  const w=opt('where'); $('#warn').hidden=!(w&&w.warn); if(w&&w.warn) $('#warn').textContent=w.warn;
  draw();
  const r=calc(); const tiersEl=$('#tiers'); tiersEl.innerHTML=''; $('#break').innerHTML=''; $('#formula').textContent='';
  const missing=TILE.questions.filter(q=>!state.ans[q.id]).map(q=>q.title.replace('?',''));
  if(!r){ $('#dur').hidden=true; $('#addBtn').disabled=true; $('#break').innerHTML=`<div class="small" style="padding:10px 0">${qty()<=0&&w?'Enter the measurements above.':'Answer: '+(missing.join(', ')||'the measurements')+'.'}</div>`; $('#itemTitle').textContent='Tile'; return; }
  state.calc=r;
  $('#itemTitle').textContent=`${opt('where').t} · ${fmtLabel(opt('format'))} ${opt('material').t.toLowerCase()}, ${opt('layout').t.toLowerCase()}`;
  TILE.tiers.forEach(t=>{ const tot=r[t.k]; const b=document.createElement('button'); b.type='button'; b.className='tier'; b.dataset.k=t.k; b.setAttribute('aria-pressed',state.tier===t.k);
    b.innerHTML=`<div class="k">${t.name}</div><div class="p num">${money(tot)}</div><div class="muted num">${um(tot/r.sf)} / sf · ${r.sf.toLocaleString(undefined,{maximumFractionDigits:1})} sf</div><div class="d">${t.d}</div>`; if(!state.tier){state.tier='T1'; b.setAttribute('aria-pressed','true');}
    b.onclick=()=>{state.tier=t.k; tiersEl.querySelectorAll('.tier').forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===t.k)); $('#addBtn').disabled=false;}; tiersEl.appendChild(b); });
  $('#addBtn').disabled=!state.tier;
  const rows=[];
  rows.push([`Install labor (${um(r.laborPerSf)}/sf × ${r.sf.toFixed(0)} sf)`, money(r.laborPerSf*r.sf)]);
  r.laborAdders.forEach(a=>rows.push([a.n[0].toUpperCase()+a.n.slice(1)+` (${um(a.perSf)}/sf)`, money(a.perSf*r.sf)]));
  rows.push([`Setting materials (${um(TILE.base.setting)}/sf${r.matAdders.length?' + '+r.matAdders.map(a=>a.n).join(', '):''})`, money(r.setting)]);
  r.autos.forEach(a=>rows.push([`${a.n} · ${um(a.perSf)}/sf`, money(a.perSf*r.sf)]));
  r.extrasList.forEach(e=>rows.push([`${e.n}${e.unit!=='sf'?' × '+e.q:''}`, money(e.amt)]));
  rows.push([`Tile: yours, not included (plan ${Math.round(r.waste*100)}% extra for cuts and waste)`, '—']);
  if(r.minHit) rows.push([`Minimum job ${money(TILE.base.minCharge)} applied`, money(TILE.base.minCharge)]);
  $('#break').innerHTML=rows.map(([a,b],i)=>`<div class="r${i===rows.length-1&&r.minHit?' b':''}"><span>${a}</span><span class="num">${b}</span></div>`).join('');
  $('#dur').hidden=false; $('#dDays').textContent=r.days===1?'1 day':r.days+' days'; $('#dText').textContent= r.days<=TILE.base.minDays ? 'on site — tile sets day one, grout after it cures' : 'on site';
  $('#formula').textContent=`${um(TILE.base.labor)} × ${TILE.questions.map(q=>opt(q.id).labor||1).map(x=>x.toFixed(2)).join(' × ')}${r.laborAdderPerSf?' + '+um(r.laborAdderPerSf)+' removal':''} = ${um(r.laborPerSf+r.laborAdderPerSf)}/sf · ${r.days} crew days`;
}

$('#addBtn').onclick=()=>{ const r=state.calc, t=TILE.tiers.find(x=>x.k===state.tier);
  state.items.push({title:$('#itemTitle').textContent, tier:t.name, total:r[state.tier], days:r.days, sf:r.sf, color:state.color, grout:state.grout, notes:state.notes||''});
  renderProj(); resetArea(); $('#qs').scrollIntoView({behavior:'smooth',block:'start'}); };
function resetArea(){ state.ans={}; state.dims={}; state.walls=[]; state.extras={}; state.shape=undefined; state.tier=null; state.notes=''; state.colorPicked=false;
  root.querySelectorAll('.opt').forEach(x=>x.setAttribute('aria-pressed','false'));
  $('#dims').innerHTML=''; $('#extras').innerHTML='<div class="muted">Choose a location first to see the extras that apply.</div>'; $('#notes').value='';
  $('#tiers').innerHTML=''; $('#shapes').hidden=true; $('#break').innerHTML='<div class="small" style="padding:10px 0">Added. Start the next area above.</div>'; $('#dur').hidden=true; $('#warn').hidden=true; $('#addBtn').disabled=true; $('#formula').textContent=''; $('#itemTitle').textContent='Tile'; draw(); }
function renderProj(){ const L=$('#lines'); L.innerHTML='';
  if(!state.items.length){ L.innerHTML='<div class="small" style="padding:10px 0">Nothing added yet.</div>'; $('#ptot').hidden=true; $('#nexts').hidden=true; $('#pDays').textContent=''; return; }
  state.items.forEach((i,ix)=>{ const d=document.createElement('div'); d.className='line'; d.innerHTML=`<div><div><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${i.color};border:1px solid var(--line);vertical-align:middle;margin-right:6px"></span><b>${i.title}</b></div><div class="s">${i.sf.toFixed(0)} sf · ${i.days} days · tile by you · ${nameOf(i.color)} tile, ${nameOf(i.grout)} grout${i.notes?' · “'+i.notes.slice(0,80)+(i.notes.length>80?'…':'')+'”':''}</div><button class="rm" data-ix="${ix}">Remove</button></div><div class="num" style="font-weight:600">${money(i.total)}</div>`; L.appendChild(d); });
  L.querySelectorAll('.rm').forEach(b=>b.onclick=()=>{state.items.splice(+b.dataset.ix,1); renderProj();});
  const sub=state.items.reduce((a,i)=>a+i.total,0), days=state.items.reduce((a,i)=>a+i.days,0), sfAll=state.items.reduce((a,i)=>a+i.sf,0);
  const fee = sfAll<=TILE.base.smallJobSf ? TILE.base.smallJobFee : 0; const tot=sub+fee;
  const f=document.createElement('div'); f.className='line'; f.innerHTML=`<div><b>Small project fee</b><div class="s">${fee?`Project is ${sfAll.toFixed(0)} sq ft, ${TILE.base.smallJobSf} or less. Add more areas to pass ${TILE.base.smallJobSf} sq ft and the fee drops off.`:`Waived: project is ${sfAll.toFixed(0)} sq ft, over ${TILE.base.smallJobSf}.`}</div></div><div class="num" style="font-weight:600">${fee?money(fee):'—'}</div>`; L.appendChild(f);
  $('#ptot').hidden=false; $('#pTotal').textContent=money(tot); $('#pDays').textContent=`${days} crew days · other categories (cabinets, millwork, flooring) add to this same project.`; $('#nexts').hidden=false; }

/* ============ VISUALIZER ============ */
const cv=$('#cv'); let ctx=cv.getContext('2d');
function hexToRgb(h){h=h.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
function shade(hex,amt){const [r,g,b]=hexToRgb(hex);const f=v=>Math.max(0,Math.min(255,Math.round(v+amt)));return `rgb(${f(r)},${f(g)},${f(b)})`;}
let seed=7; function rnd(){ seed=(seed*9301+49297)%233280; return seed/233280; }
function draw(target, pxPerIn){
  const c = target||cv; ctx = c.getContext('2d'); const W=c.width,H=c.height; ctx.clearRect(0,0,W,H);
  const f=opt('format')||TILE.questions[1].options[2], l=opt('layout')||TILE.questions[3].options[0], m=opt('material')||{texture:'plain'}; const w=opt('where');
  const scale = pxPerIn||6; // px per inch
  const dims=fmtDims(f); let tw=dims.w*scale, th=dims.h*scale; if(f.mosaic){tw=th=2*scale;}
  if(l.id==='stacked_v'&&!f.mosaic){ [tw,th]=[th,tw]; }
  const g=Math.max(1,Math.round(scale*(f.mosaic?.125:.19)));
  ctx.fillStyle=state.grout; ctx.fillRect(0,0,W,H);
  seed=7;
  const tile=(x,y,wd,ht,rot)=>{ ctx.save(); if(rot){ctx.translate(x,y); ctx.rotate(rot); x=0;y=0;}
    const v=(rnd()-.5)*(m.texture==='zellige'?22:m.texture==='vein'?6:m.texture==='glass'?4:8);
    ctx.fillStyle=shade(state.color,v); ctx.fillRect(x+g/2,y+g/2,wd-g,ht-g);
    if(m.texture==='vein'){ ctx.strokeStyle='rgba(120,110,100,.35)'; ctx.lineWidth=1; for(let i=0;i<2;i++){ ctx.beginPath(); const sx=x+rnd()*wd, sy=y+rnd()*ht; ctx.moveTo(sx,sy); ctx.bezierCurveTo(sx+rnd()*wd*.6-wd*.3, sy+rnd()*ht*.6-ht*.3, sx+rnd()*wd*.6, sy+rnd()*ht*.6, x+rnd()*wd, y+rnd()*ht); ctx.stroke(); } }
    if(m.texture==='zellige'){ const gr=ctx.createLinearGradient(x,y,x+wd,y+ht); gr.addColorStop(0,'rgba(255,255,255,.28)'); gr.addColorStop(.5,'rgba(255,255,255,0)'); gr.addColorStop(1,'rgba(0,0,0,.12)'); ctx.fillStyle=gr; ctx.fillRect(x+g/2,y+g/2,wd-g,ht-g); }
    if(m.texture==='glass'){ ctx.fillStyle='rgba(255,255,255,.22)'; ctx.fillRect(x+g/2,y+g/2,wd-g,(ht-g)*.35); }
    ctx.restore(); };
  if(l.id==='herring'){
    const L=Math.max(tw,th), S=Math.min(tw,th); ctx.save(); ctx.translate(W/2,H/2); ctx.rotate(Math.PI/4);
    const R=Math.ceil(Math.max(W,H)/S)+4;
    for(let m=-R;m<=R;m++) for(let n=-R;n<=R;n++){ const ox=m*S+n*(L+S), oy=m*S-n*(L-S); if(Math.abs(ox)>W||Math.abs(oy)>H) continue; tile(ox,oy,L,S,0); tile(ox+L,oy+S-L,S,L,0); }
    ctx.restore();
  } else if(l.id==='chevron'){
    const L=Math.max(tw,th), S=Math.min(tw,th); const cw=L/Math.SQRT2, sv=S*Math.SQRT2;
    const quad=(pts)=>{ ctx.fillStyle=shade(state.color,(rnd()-.5)*(m.texture==='zellige'?22:8)); ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<4;i++) ctx.lineTo(pts[i][0],pts[i][1]); ctx.closePath(); ctx.fill(); ctx.strokeStyle=state.grout; ctx.lineWidth=g; ctx.stroke(); };
    for(let x=-cw;x<W+cw;x+=cw*2){ for(let y=-2*sv;y<H+2*sv;y+=sv){ quad([[x,y],[x+cw,y-cw],[x+cw,y-cw+sv],[x,y+sv]]); quad([[x+cw,y-cw],[x+2*cw,y],[x+2*cw,y+sv],[x+cw,y-cw+sv]]); } }
  }
  else if(l.id==='custom'||l.id==='complex'){
    const L=Math.max(tw,th), S=Math.min(tw,th); const n=Math.max(1,Math.round(L/S)); const B=n*S; // basketweave block
    ctx.save(); if(l.id==='complex'){ ctx.translate(W/2,H/2); ctx.rotate(Math.PI/4); ctx.translate(-W,-H); }
    const span=l.id==='complex'?Math.max(W,H)*2.2:Math.max(W,H);
    for(let by=0, r=0; by<span; by+=B, r++) for(let bx=0, c=0; bx<span; bx+=B, c++){ const horiz=((r+c)%2===0); for(let k=0;k<n;k++){ if(horiz) tile(bx,by+k*S,L,S,0); else tile(bx+k*S,by,S,L,0); } }
    ctx.restore();
  }
  else if(l.id==='diagonal'){ ctx.save(); ctx.translate(W/2,H/2); ctx.rotate(Math.PI/4); const span=Math.max(W,H); for(let y=-span;y<span;y+=th) for(let x=-span;x<span;x+=tw) tile(x,y,tw,th,0); ctx.restore(); }
  else { const off = l.id==='offset' ? (f.id==='small'?1/3:1/2) : 0; let row=0; for(let y=0;y<H;y+=th,row++){ const sx = -((row*off*tw)%tw); for(let x=sx;x<W;x+=tw) tile(x,y,tw,th,0); } }
  // caption
  const matName=(opt('material')||{}).t||'tile';
  $('#vizTitle').textContent=(w?w.t:'Preview')+' preview';
  $('#vizSub').textContent=`${fmtLabel(f)} ${matName.toLowerCase()}, ${l.t.toLowerCase()}`;
  $('#vizCap').textContent= w&&w.layer==='floor' ? 'Plan view at roughly true scale. Grout width follows the format.' : 'Elevation at roughly true scale. Grout width follows the format.';
}
/* color pickers */
state.color=COLORS[3].hex; state.colorName='Alabaster'; state.grout=COLORS[23].hex; state.groutName='Oyster Gray';
let palTarget=null;
function nameOf(hex){ const c=COLORS.find(c=>c.hex.toLowerCase()===hex.toLowerCase()); if(c) return c.n; const m=TILE.questions.find(q=>q.id==='material').options.find(o=>o.color&&o.color.toLowerCase()===hex.toLowerCase()); return m? m.t+' (natural)' : 'Custom '+hex.toUpperCase(); }
function syncSwatches(){ $('#tileDot').style.background=state.color; $('#tileName').textContent=nameOf(state.color); $('#groutDot').style.background=state.grout; $('#groutName').textContent=nameOf(state.grout);
  $('#palGrid').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed', palTarget && b.dataset.hex.toLowerCase()===(palTarget==='tile'?state.color:state.grout).toLowerCase())); }
function openPal(t){ palTarget=t; $('#palTitle').textContent=t==='tile'?'Tile color':'Grout color'; $('#palette').hidden=false; $('#palCustom').value=(t==='tile'?state.color:state.grout).slice(0,7); syncSwatches(); }
function setPal(hex){ if(palTarget==='tile'){state.color=hex; state.colorPicked=true;} else state.grout=hex; syncSwatches(); draw(); }
let lastBrand=null; COLORS.forEach(c=>{ if(c.brand!==lastBrand){ const h=document.createElement('div'); h.className='palbrand'; h.textContent=c.brand; $('#palGrid').appendChild(h); lastBrand=c.brand; } const b=document.createElement('button'); b.type='button'; b.dataset.hex=c.hex; b.title=c.n; b.innerHTML=`<span style="background:${c.hex}"></span>${c.n}`; b.onclick=()=>setPal(c.hex); $('#palGrid').appendChild(b); });
$('#tileBtn').onclick=()=>openPal('tile'); $('#groutBtn').onclick=()=>openPal('grout'); $('#palClose').onclick=()=>{$('#palette').hidden=true;};
$('#palCustom').addEventListener('input',e=>setPal(e.target.value));
syncSwatches(); update();
/* large preview modal */
const modal=$('#modal'), mView=$('#mView'), big=$('#cvBig'); let z=1, tx=0, ty=0, dragging=null;
function applyZ(){ big.style.transform=`translate(${tx}px,${ty}px) scale(${z})`; $('#zPct').textContent=Math.round(z*100)+'%'; }
function fit(){ const r=mView.getBoundingClientRect(); z=Math.min(r.width/big.width, r.height/big.height)*0.96; tx=(r.width-big.width*z)/2; ty=(r.height-big.height*z)/2; applyZ(); }
function zoomAt(f, cx, cy){ const nz=Math.max(.1, Math.min(8, z*f)); tx = cx - (cx-tx)*(nz/z); ty = cy - (cy-ty)*(nz/z); z=nz; applyZ(); }
$('#cvOpen').onclick=()=>{ modal.hidden=false; draw(big, 19); draw(); $('#mTitle').textContent=$('#vizTitle').textContent; $('#mSub').textContent=$('#vizSub').textContent; requestAnimationFrame(fit); };
$('#mClose').onclick=()=>{ modal.hidden=true; };
const onKey=e=>{ if(e.key==='Escape'&&!modal.hidden) modal.hidden=true; }; document.addEventListener('keydown',onKey); cleanups.push(()=>document.removeEventListener('keydown',onKey));
root.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{ const r=mView.getBoundingClientRect(); const cx=r.width/2, cy=r.height/2; if(b.dataset.z==='+') zoomAt(1.25,cx,cy); else if(b.dataset.z==='-') zoomAt(0.8,cx,cy); else if(b.dataset.z==='fit') fit(); else { const f=1/z; zoomAt(f,cx,cy); } });
mView.addEventListener('wheel',e=>{ e.preventDefault(); const r=mView.getBoundingClientRect(); zoomAt(e.deltaY<0?1.1:0.9, e.clientX-r.left, e.clientY-r.top); },{passive:false});
mView.addEventListener('pointerdown',e=>{ dragging={x:e.clientX-tx,y:e.clientY-ty}; mView.classList.add('drag'); mView.setPointerCapture(e.pointerId); });
mView.addEventListener('pointermove',e=>{ if(!dragging) return; tx=e.clientX-dragging.x; ty=e.clientY-dragging.y; applyZ(); });
mView.addEventListener('pointerup',()=>{ dragging=null; mView.classList.remove('drag'); });
const onResize=()=>{ if(!modal.hidden) fit(); }; window.addEventListener('resize',onResize); cleanups.push(()=>window.removeEventListener('resize',onResize));

  return () => { cleanups.forEach(fn => fn()); delete root.dataset.mounted; };
}
