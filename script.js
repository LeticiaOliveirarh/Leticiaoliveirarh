{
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
  const mats=[['Onboarding: os primeiros 90 dias de quem chega','O que preparar antes do primeiro dia e o que acompanhar nos três primeiros meses.','Guia e checklist','os-primeiros-90-dias-de-quem-chega.pdf'],['Bem-estar no trabalho em pequenas e médias empresas','Ações possíveis para quem não tem orçamento nem equipe de RH.','Guia'],['NR-1 e riscos psicossociais: o que o dono precisa saber','O que a norma pede e por onde a empresa começa.','Guia'],['Descrição de cargo: modelo e exemplo','Um modelo para preencher e um exemplo pronto.','Modelo'],['Por que as pessoas saem','Como calcular a rotatividade e o que observar antes do pedido de demissão.','Guia e planilha']];
  const prod=document.body.dataset.prod;
  rows.innerHTML=mats.map((m,i)=>`<div class="row"><div><h3>${m[0]}</h3><p>${m[1]}</p></div><span class="t">${m[2]}</span>${prod?(m[3]?`<a class="btn line" href="${m[3]}" download>Baixar</a>`:'<span class="soon">Em breve</span>'):`<button class="btn line" type="button" data-i="${i}">Baixar</button>`}</div>`).join('');
  rows.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!lead)return;lead.hidden=false;lead.querySelector('.ok').hidden=true;document.getElementById('ftitle').textContent='Para baixar "'+mats[b.dataset.i][0].split(':')[0]+'", preencha';lead.scrollIntoView({block:'nearest'});document.getElementById('emp').focus({preventScroll:true})});
}
document.querySelectorAll('form').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const ok=f.querySelector('.ok');if(ok)ok.hidden=false;
  if(f.dataset.wa){const v=id=>(document.getElementById(id)||{}).value||'';const msg=`Olá, Letícia! Vim pelo site e quero abrir uma vaga.\nNome: ${v('n1')}\nEmpresa: ${v('e1')}\nWhatsApp: ${v('w1')}\nVaga: ${v('v1')}`;location.href='https://wa.me/5531920023668?text='+encodeURIComponent(msg)}}));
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
