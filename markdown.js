// Builds the Markdown from the page itself, so edits to the page carry over.
{
const tidy=t=>t.replace(/[\s\u00a0]+/g,' ');
const inline=n=>[...n.childNodes].map(c=>{
 if(c.nodeType===3)return tidy(c.data).replace(/[\\*_`[\]<>]/g,'\\$&');
 if(c.nodeType!==1)return '';
 const t=inline(c).trim();
 if(c.matches('b,strong')){const next=c.nextSibling;return next?.nodeType===3&&/^\S/.test(next.data)?`**${t}:** `:`**${t}**`}
 if(c.matches('em'))return `*${t}*`;
 if(c.matches('code'))return '`'+c.textContent+'`';
 if(c.matches('a'))return `[${t}](${c.href})`;
 return inline(c)}).join('');
const line=n=>inline(n).trim();
const list=a=>a.map(t=>`- ${t}`).join('\n');
const blocks=n=>{
 if(n.dataset?.md)return n.dataset.md==='skip'?[]:[`*${n.dataset.md}*`];
 if(n.matches('nav,svg,script,button'))return [];
 if(n.matches('h1,h2,h3'))return ['#'.repeat(+n.tagName[1])+' '+line(n)];
 if(n.matches('.when,.fr'))return [`*${line(n)}*`];
 if(n.matches('figcaption'))return [`**${line(n)}**`];
 if(n.matches('p'))return [line(n)];
 if(n.matches('ul,ol,.split'))return [list([...n.children].map(line))];
 if(n.matches('.figs'))return [list([...n.children].map(d=>[...d.children].map((e,i)=>i?line(e):`**${line(e)}**`).join(' ')))];
 if(n.matches('.bars'))return [list([...n.children].map(d=>{const [q,v]=d.querySelectorAll('span,b'),s=d.querySelector('small');return `${line(q)} **${line(v)}**${s?` (${line(s)})`:''}`}))];
 return [...n.children].flatMap(blocks)};
const months=()=>['## Month by month',...YEAR.flatMap(([m,n,l])=>[`### ${m}: ${n} pull requests merged`,list(l)])];
const build=()=>[...document.body.children].flatMap(n=>n.matches('footer')?[...months(),'---',...blocks(n)]:blocks(n)).join('\n\n')+'\n';
document.querySelectorAll('.dl').forEach(b=>b.onclick=()=>{
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([build()],{type:'text/markdown;charset=utf-8'}));
 a.href=url;a.download='mohit-sharma-2026-in-review.md';document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000)});
}
