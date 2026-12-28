{
const $=s=>document.querySelector(s);
const Q=[['Maximum fine for banned AI practices?',.730],['Rules on training data quality?',.529],['Is a CV screening tool high-risk?',.463],['Who is the president of France?',.110]];

const plot=(id,draw)=>{const s=$(id),go=()=>{const W=s.clientWidth;if(W)draw(s,W)};new ResizeObserver(go).observe(s);go()};
const size=(s,W,H)=>{s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.style.height=H+'px'};

plot('#prs',(s,W)=>{const H=Math.max(300,Math.min(420,W*.36)),l=44,b=48,t=20,h=H-b-t,st=(W-l)/12,y=v=>t+h-v/40*h;size(s,W,H);
 s.innerHTML=[0,10,20,30,40].map(v=>`<line class="${v?'gr':'ax'}" x1="${l}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${l-8}" y="${y(v)+5}" text-anchor="end">${v}</text>`).join('')
 +YEAR.map(([m,n],i)=>{const x=l+st*i+st*.18,w=st*.64;return `<g><title>${m}: ${n} merged</title><rect x="${l+st*i}" y="${t}" width="${st}" height="${h}" fill="transparent"/><rect class="bar" x="${x}" y="${y(n)}" width="${w}" height="${y(0)-y(n)}"/><text x="${x+w/2}" y="${y(n)-6}" text-anchor="middle">${n}</text><text x="${x+w/2}" y="${H-b+20}" text-anchor="middle">${W<560?m[0]:m.slice(0,3)}</text></g>`}).join('')
 +`<text x="${l+(W-l)/2}" y="${H-4}" text-anchor="middle">month</text><text transform="translate(12 ${t+h/2}) rotate(-90)" text-anchor="middle">pull requests</text>`});

plot('#scores',(s,W)=>{const row=54,t=26,H=t+row*4+46,x=v=>8+v*(W-24),y0=t+row*4;size(s,W,H);
 s.innerHTML=[0,.25,.5,.75,1].map(v=>`<line class="gr" x1="${x(v)}" x2="${x(v)}" y1="${t}" y2="${y0}"/><text x="${x(v)}" y="${y0+20}" text-anchor="${v===0?'start':v===1?'end':'middle'}">${v}</text>`).join('')
 +`<line x1="${x(.25)}" x2="${x(.25)}" y1="${t-6}" y2="${y0}" stroke="var(--red)" stroke-width="2" stroke-dasharray="5 4"/>`
 +Q.map(([q,v],i)=>{const y=t+row*i;return `<g><title>${q} ${v}</title><text x="${x(0)+6}" y="${y+22}" style="paint-order:stroke;stroke:var(--bg);stroke-width:5px">${q}</text><rect class="bar" x="${x(0)}" y="${y+30}" width="${x(v)-x(0)}" height="12"/><text x="${x(v)+8}" y="${y+41}">${v.toFixed(2)}</text></g>`}).join('')
 +`<line class="ax" x1="${x(0)}" x2="${x(1)}" y1="${y0}" y2="${y0}"/><text x="${x(.25)+8}" y="${t-8}">cut-off τ = 0.25</text><text x="${W/2}" y="${H-4}" text-anchor="middle">cosine similarity</text>`});

window.PLOT_MD={
 prs:['| Month | Merged |','| --- | ---: |',...YEAR.map(([m,n])=>`| ${m} | ${n} |`)].join('\n'),
 scores:['| Question | Best score | Model called |','| --- | ---: | --- |',...Q.map(([q,v])=>`| ${q} | ${v.toFixed(2)} | ${v<.25?'no':'yes'} |`)].join('\n')};

const R=[['Look up opening hours','allow','Nothing sensitive here.'],['Read a customer record','needs approval','Personal data needs a person to agree.'],['Delete a customer record','needs approval','Deletion cannot be undone.'],['Give legal advice','deny','The agent is not allowed to give legal advice.']];
let log=[],busy=false;
const hash=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const show=async()=>{let prev='genesis',bad=false,out='',i=0;
 for(const r of log){if(await hash(r.text+prev)!==r.hash)bad=true;prev=r.hash;out+=`<li class="${bad?'bad':''}"><span>${++i}</span><span>${r.text}</span><code>${bad?'BROKEN':r.hash.slice(0,12)}</code></li>`}
 $('#chain').innerHTML=out};
const add=async t=>{if(log.length>7)log=[];const p=log.length?log[log.length-1].hash:'genesis';log.push({text:t,hash:await hash(t+p)});await show()};
const lock=f=>async(...a)=>{if(busy)return;busy=true;try{await f(...a)}finally{busy=false}};
const mark=i=>document.querySelectorAll('#ask button').forEach((b,j)=>b.classList.toggle('on',i===j));
const pick=lock(async i=>{const[q,v,why]=R[i];mark(i);await add(`${q}: ${v}`);
 $('#say').innerHTML=`<p><b>Policy says: ${v}.</b> ${why}${v==='allow'?' The action runs.':v==='deny'?' The action never runs.':''}</p>`+(v==='needs approval'?'<div class="btns"><button data-a="approved, action ran">Approve</button><button data-a="refused, nothing ran">Refuse</button></div>':'');
 $('#say').querySelectorAll('button').forEach(b=>b.onclick=lock(async()=>{await add(`${q}: ${b.dataset.a}`);$('#say').innerHTML=`<p><b>A person decided.</b> ${q}: ${b.dataset.a}.</p>`}))});
const start=async()=>{log=[];mark(-1);for(const t of ['Look up opening hours: allow','Read a customer record: needs approval','Read a customer record: approved, action ran'])await add(t);
 $('#say').innerHTML='<p>The log already holds three records. Each hash covers the one before it.</p>'};
$('#ask').innerHTML=R.map(r=>`<button>${r[0]}</button>`).join('');
document.querySelectorAll('#ask button').forEach((b,i)=>b.onclick=()=>pick(i));
$('#tamper').onclick=lock(async()=>{log[0].text='Nothing happened here';await show();$('#say').innerHTML='<p><b>The chain is broken.</b> Record 1 no longer matches its hash, so it and every record after it can no longer be trusted.</p>'});
$('#reset').onclick=lock(start);
if(globalThis.crypto?.subtle)lock(start)();else $('.demo').innerHTML='<p>Open this page over https to try the live demo.</p>';

const links=[...document.querySelectorAll('.toc a')];
const secs=links.map(a=>$(a.getAttribute('href')));
const spy=()=>{let k=-1;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<140)k=i});if(innerHeight+scrollY>document.body.scrollHeight-4)k=secs.length-1;links.forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))};
addEventListener('scroll',spy,{passive:true});spy();
}
