{
const URL_PLANILHA='https://script.google.com/macros/s/AKfycbw8TNltywHPC8i-DVwOym95FpINQdHbTz_B8N6lYcaWScdN2Qazp9FX4SwP_vhfeNs/exec';
const C={verde:'#183A2F',ferr:'#A3471F'};
const frame=document.getElementById('frame'),svg=document.getElementById('lines');
if(frame&&svg){
  const drawL=()=>{
    const r=frame.getBoundingClientRect(),small=window.innerWidth<600;
    const sw=small?11:15,step=small?21:29,rad=small?18:26,pad=3*step+6;
    frame.style.paddingLeft=pad+'px';frame.style.paddingBottom=pad+'px';
    const W=r.width,H=r.height,total=W+Math.max(0,document.documentElement.clientWidth-r.right);
    svg.setAttribute('width',total);svg.setAttribute('height',H);svg.setAttribute('viewBox',`0 0 ${total} ${H}`);
    svg.innerHTML=[C.verde,C.verde,C.ferr].map((c,i)=>{const x=sw/2+i*step,y=H-sw/2-i*step;return `<path d="M${x} 40 V${y-rad} A${rad} ${rad} 0 0 0 ${x+rad} ${y} H${total}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`}).join('');
  };
  const roL=new ResizeObserver(drawL);roL.observe(frame);
}
const ts=document.getElementById('track');
if(ts){
  const drawT=()=>{
    const W=ts.clientWidth;if(!W)return;
    let p=[C.verde,C.verde,C.ferr].map((c,i)=>`<line x1="6" y1="${8+i*14}" x2="${W-6}" y2="${8+i*14}" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`).join('');
    for(let k=0;k<4;k++){const x=k*(W+28)/4;p+=`<rect x="${x}" y="0" width="14" height="44" fill="#F7F8F6"/><circle cx="${x+7}" cy="22" r="9" fill="#F7F8F6" stroke="${C.ferr}" stroke-width="4"/>`}
    ts.innerHTML=p;
  };
  const roT=new ResizeObserver(drawT);roT.observe(ts);
}
const ini=document.getElementById('ini');
if(ini){
  const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:1});
  const calc=()=>{
    const a=+ini.value||0,b=+document.getElementById('fim').value||0,d=+document.getElementById('des').value||0;
    const m=(a+b)/2,rate=document.getElementById('rate'),t=document.getElementById('rtxt');
    if(m<=0){rate.textContent='–';t.textContent='Preencha o número de funcionários.';return}
    const v=d/m*100,per10=Math.round(v/10);rate.textContent=fmt(v)+'%';
    t.textContent='de rotatividade no período'+(per10>=1?`: a cada 10 pessoas da equipe, cerca de ${per10} ${per10===1?'saiu':'saíram'}.`:'.');
  };
  ['ini','fim','des'].forEach(id=>document.getElementById(id).addEventListener('input',calc));calc();
}
const rows=document.getElementById('rows'),lead=document.getElementById('lead');
if(rows){
  const mats=[['Onboarding: os primeiros 90 dias de quem chega','O que preparar antes do primeiro dia e o que acompanhar nos três primeiros meses.','Guia e checklist','os-primeiros-90-dias-de-quem-chega.pdf?v=2'],['Bem-estar no trabalho sem orçamento','O que a pequena e a média empresa podem fazer pela saúde da equipe a partir do jeito como o trabalho é organizado.','Guia','bem-estar-no-trabalho-sem-orcamento.pdf?v=1'],['Diversidade e inclusão na pequena e na média empresa','Por onde começar, na contratação e no dia a dia da equipe.','Guia'],['NR-1 e riscos psicossociais: o que o dono precisa saber','O que a norma pede e por onde a empresa começa.','Guia'],['Descrição de cargo: modelo e exemplo','Um modelo para preencher e um exemplo pronto.','Modelo'],['Por que as pessoas saem','Como calcular a rotatividade e o que observar antes do pedido de demissão.','Guia e planilha']];
  const prod=document.body.dataset.prod;
  const mem={get(){try{return localStorage.getItem('lo_cad')}catch(e){return null}},set(){try{localStorage.setItem('lo_cad','1')}catch(e){}}};
  const baixar=f=>{const a=document.createElement('a');a.href=f;a.download='';document.body.appendChild(a);a.click();a.remove()};
  let atual=null;
  rows.innerHTML=mats.map((m,i)=>`<div class="row"><div><h3>${m[0]}</h3><p>${m[1]}</p></div><span class="t">${m[2]}</span>${(m[3]||!prod)?`<button class="btn line" type="button" data-i="${i}">Baixar</button>`:'<span class="soon">Em breve</span>'}</div>`).join('');
  rows.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!lead)return;atual=mats[b.dataset.i];
    if(atual[3]&&(mem.get()||!URL_PLANILHA)&&prod){baixar(atual[3]);return}
    lead.hidden=false;lead.querySelector('.ok').hidden=true;document.getElementById('ftitle').textContent='Para baixar "'+atual[0].split(':')[0]+'", preencha';lead.scrollIntoView({block:'nearest'});document.getElementById('emp').focus({preventScroll:true})});
  if(lead){lead.addEventListener('submit',e=>{e.preventDefault();if(!atual)return;const v=id=>document.getElementById(id).value.trim();
    if(URL_PLANILHA){const d=new URLSearchParams({material:atual[0],empresa:v('emp'),email:v('mail'),whatsapp:v('zap'),temrh:v('temrh'),contato:document.getElementById('contato').checked?'Sim':'Não'});fetch(URL_PLANILHA,{method:'POST',mode:'no-cors',body:d}).catch(()=>{})}
    mem.set();lead.querySelector('.ok').hidden=false;if(atual[3])baixar(atual[3])});
    document.getElementById('again').addEventListener('click',e=>{e.preventDefault();if(atual&&atual[3])baixar(atual[3])})}
}
document.querySelectorAll('form:not(#lead)').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const ok=f.querySelector('.ok');
  if(f.dataset.wa){const v=id=>((document.getElementById(id)||{}).value||'').trim();
    if(URL_PLANILHA){const d=new URLSearchParams({tipo:'vaga',nome:v('n1'),empresa:v('e1'),whatsapp:v('w1'),vaga:v('v1')});fetch(URL_PLANILHA,{method:'POST',mode:'no-cors',body:d}).catch(()=>{});f.querySelectorAll('.f,.chk,.acts').forEach(x=>x.hidden=true);if(ok)ok.hidden=false;return}
    const msg=`Olá, Letícia! Vim pelo site e quero abrir uma vaga.\nNome: ${v('n1')}\nEmpresa: ${v('e1')}\nTelefone: ${v('w1')}\nVaga: ${v('v1')}`;location.href='mailto:recursoshumanosoliv@gmail.com?subject='+encodeURIComponent('Abrir vaga - '+v('e1'))+'&body='+encodeURIComponent(msg);return}
  if(ok)ok.hidden=false}));
}
{
const q=document.getElementById('fq'),c=document.getElementById('fc'),jobs=document.getElementById('jobs');
if(q&&c&&jobs){
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim();
  const all=[...jobs.querySelectorAll('.job')],n=document.getElementById('fn'),none=document.getElementById('none');
  const run=()=>{const t=norm(q.value),cv=c.value;let k=0;
    all.forEach(a=>{const ok=(!t||a.dataset.q.includes(t))&&(!cv||a.dataset.local===cv);a.hidden=!ok;if(ok)k++});
    n.textContent=k+(k===1?' vaga':' vagas');none.hidden=k>0;};
  q.addEventListener('input',run);c.addEventListener('change',run);run();
}
}

{
const nav=document.getElementById('nav'),head=document.querySelector('header');
if(nav&&head){
  const ind=document.createElement('span');ind.className='ind';ind.setAttribute('aria-hidden','true');nav.appendChild(ind);
  const links=[...nav.querySelectorAll('a:not(.btn)')];
  const key=a=>{const h=a.getAttribute('href')||'';return h.includes('#')?h.split('#')[1]:h};
  const byKey=k=>links.find(a=>key(a)===k);
  const home=!!document.getElementById('topo');
  const mapa={topo:'topo',recrutamento:'recrutamento.html',servicos:'servicos','rh-continuo':'servicos',calculadora:'servicos',materiais:'materiais','quem-sou':'quem-sou',vagas:'vagas.html',contato:''};
  const secs=home?[...document.querySelectorAll('main > section[id]')]:[];
  let atual=null;
  const pos=()=>{if(!atual){ind.classList.remove('on');return}
    const r=atual.getBoundingClientRect(),n=nav.getBoundingClientRect();
    ind.style.width=r.width+'px';ind.style.transform=`translate(${r.left-n.left+nav.scrollLeft}px,${r.bottom-n.top+2}px)`;ind.classList.add('on')};
  const marcar=a=>{if(a===atual)return;links.forEach(x=>x.classList.toggle('at',x===a));atual=a;pos();
    if(a&&nav.scrollWidth>nav.clientWidth){const r=a.getBoundingClientRect(),n=nav.getBoundingClientRect();if(r.left<n.left||r.right>n.right-24)nav.scrollTo({left:a.offsetLeft-16,behavior:'smooth'})}};
  const hh=()=>{const h=getComputedStyle(head).position==='sticky'?head.offsetHeight:0;document.documentElement.style.setProperty('--hh',(h+8)+'px');return h};
  let H=hh();
  const ver=()=>{if(!home){marcar(nav.querySelector('a[aria-current]'));return}
    const linha=H+window.innerHeight*0.3;let k='topo';
    for(const s of secs){if(s.getBoundingClientRect().top<=linha)k=mapa[s.id]||k}
    marcar(k?byKey(k):null)};
  let t=0;addEventListener('scroll',()=>{if(!t)t=requestAnimationFrame(()=>{t=0;ver()})},{passive:true});
  new ResizeObserver(()=>{H=hh();pos();ver()}).observe(nav);
  if(document.fonts)document.fonts.ready.then(pos);
  ver();
}
}
