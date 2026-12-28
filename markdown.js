// Builds the Markdown from the page itself, so edits to the page carry over.
{
const tidy=t=>t.replace(/[\s\u00a0]+/g,' ');
const inline=n=>[...n.childNodes].map(c=>{
 if(c.nodeType===3)return tidy(c.data).replace(/[\\*_`<>|]/g,'\\$&');
 if(c.nodeType!==1||c.dataset?.md==='skip')return '';
 const t=inline(c).trim();
 if(c.matches('b,strong'))return `**${t}**`;
 if(c.matches('em,i'))return `*${t}*`;
 if(c.matches('code'))return '`'+c.textContent+'`';
 if(c.matches('a'))return `[${t}](${c.href})`;
 if(c.localName==='math')return `$${[...c.children].map(e=>e.localName==='msub'?`${e.children[0].textContent}_${e.children[1].textContent}`:e.textContent).join('')}$`;
 return inline(c)}).join('');
const line=n=>inline(n).trim();
const list=a=>a.map(t=>`- ${t}`).join('\n');
const table=t=>{const row=r=>'| '+[...r.cells].map(line).join(' | ')+' |',[h,...b]=t.rows;
 return [row(h),'| '+[...h.cells].map(c=>c.matches('.n')?'---:':'---').join(' | ')+' |',...b.map(row)].join('\n')};
const blocks=n=>{
 if(n.dataset?.md)return n.dataset.md==='skip'?[]:[n.dataset.md];
 if(n.matches('nav,script,button,.acts'))return [];
 if(n.localName==='svg')return [PLOT_MD[n.id]];
 if(n.matches('h1,h2,h3'))return ['#'.repeat(+n.tagName[1])+' '+line(n)];
 if(n.matches('p,figcaption'))return [line(n)];
 if(n.matches('pre'))return ['```'+n.dataset.lang+'\n'+n.textContent+'\n```'];
 if(n.matches('ul,ol'))return [list([...n.children].map(line))];
 if(n.matches('table'))return [table(n)];
 return [...n.children].flatMap(blocks)};
const months=()=>['## Appendix: month by month',...YEAR.flatMap(([m,n,l])=>[`### ${m}: ${n} pull requests merged`,list(l)])];
const build=()=>[...document.querySelector('main').children].flatMap(n=>n.matches('footer')?[...months(),'---',...blocks(n)]:blocks(n)).join('\n\n')+'\n';
document.querySelectorAll('.dl').forEach(b=>b.onclick=()=>{
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([build()],{type:'text/markdown;charset=utf-8'}));
 a.href=url;a.download='mohit-sharma-2026-in-review.md';document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000)});
}
