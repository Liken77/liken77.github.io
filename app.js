import { projects } from './profile.js';
import { evaluateRole, answerQuestion, simulatePayment, calculateEnergy, moveToken } from './engine.js';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const create=(tag,text,className)=>{
  const el=document.createElement(tag);
  if(text!==undefined)el.textContent=text;
  if(className)el.className=className;
  return el;
};
const quests=['project','lab','role','chat'];
const key='liken-exploration-v2';
let completed=new Set();
try {const stored=JSON.parse(localStorage.getItem(key)||'[]'); if(Array.isArray(stored))completed=new Set(stored.filter(x=>quests.includes(x)));} catch {}
let toastTimeout;
function toast(message){
  const el=$('#toast');el.textContent=message;el.hidden=false;
  clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>el.hidden=true,4200);
}
function refreshQuests(){
  const count=completed.size;
  $('#quest-count').textContent=count+' de '+quests.length;
  $('#quest-bar').style.width=(count/quests.length*100)+'%';
  $('.progress').setAttribute('aria-valuenow',String(count));
  $$('.quest-grid [data-quest]').forEach(a=>{const checked=completed.has(a.dataset.quest);a.classList.toggle('done',checked);a.querySelector('.quest-status').textContent=checked?'✓':'○';a.setAttribute('aria-label',a.querySelector('strong').textContent+(checked?' — concluído':' — ainda não explorado'));});
  $('#quest-message').textContent=count===4?'Exploração concluída. Obrigado!':'A exploração é opcional.';
}
function discover(id){
  if(!quests.includes(id)||completed.has(id))return;
  completed.add(id);
  try{localStorage.setItem(key,JSON.stringify([...completed]))}catch{}
  refreshQuests();if(completed.size===quests.length)toast('Exploração concluída! Obrigado por conhecer meu trabalho.');
}
refreshQuests();
$('#reset-quest').addEventListener('click',()=>{completed.clear();try{localStorage.removeItem(key)}catch{}refreshQuests();toast('Progresso reiniciado.');});
$('#copy-link').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(document.querySelector('link[rel=canonical]').href);toast('Link do portfólio copiado.');}catch{toast('Não foi possível copiar. Use o endereço da página.');}
});
$('#copy-email').addEventListener('click',async()=>{
  const email=$('#contact-email').textContent.trim();
  try{await navigator.clipboard.writeText(email);toast('E-mail copiado.');}
  catch{const selection=window.getSelection();if(selection){const range=document.createRange();range.selectNodeContents($('#contact-email'));selection.removeAllRanges();selection.addRange(range);}toast('Não foi possível copiar automaticamente. Selecione e copie o endereço.');}
});
const menu=$('#menu-toggle'),nav=$('#main-nav');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus();}});

const umbralTabs={
  product:{title:'O que já existe na base',text:'Autenticação e recuperação de senha, módulos de personagens, campanhas e salas de jogo. A base de mesa virtual inclui estado persistente, permissões e sincronização.',note:'Projeto em desenvolvimento; não é uma validação independente de produção.'},
  architecture:{title:'Arquitetura em alto nível',text:'Interface em HTML, CSS e JavaScript, serviços PHP e persistência MySQL. A plataforma é desenvolvida em ambiente Apache/Linux, com separação de responsabilidades e evolução incremental.',note:'Visão conceitual. Nenhuma credencial, rota interna ou informação confidencial é divulgada.'},
  roadmap:{title:'Próximos passos do produto',text:'Refinar a usabilidade da mesa virtual, organizar ferramentas de mestre e jogador, aprofundar testes e segurança e preparar uma experiência comercial adequada.',note:'Melhorias de interação e maturidade do produto ainda estão em desenvolvimento.'}
};
$$('[data-umbral]').forEach(btn=>btn.addEventListener('click',()=>{
  const content=umbralTabs[btn.dataset.umbral];if(!content)return;
  $$('[data-umbral]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  $('#umbral-detail').replaceChildren(create('h4',content.title),create('p',content.text),create('p',content.note,'evidence-note'));discover('project');
}));
$$('.case-detail').forEach(el=>el.addEventListener('toggle',()=>{if(el.open)discover('project')}));
function setFilter(category){
  let count=0;
  $$('[data-project]').forEach(card=>{const show=category==='all'||card.dataset.categories.split(' ').includes(category);card.hidden=!show;if(show)count++;});
  $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===category)));
  $('#filter-count').textContent=count+(count===1?' estudo de caso':' estudos de caso');
}
$$('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>setFilter(btn.dataset.filter)));
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#project-"],a[href="#umbral-lab"]');if(!a)return;
  if(a.getAttribute('href')==='#umbral-lab'){
    const lab=$('#umbral-lab');if($('#project-umbral').hidden)setFilter('all');lab.open=true;return;
  }
  const target=document.getElementById(a.getAttribute('href').slice(1));
  if(target?.hidden)setFilter('all');
  const detail=target?.querySelector('details');if(detail){detail.open=true;discover('project');}
});
setFilter('all');
if(location.hash==='#umbral-lab'){$('#umbral-lab').open=true;}

const WIDTH=7,HEIGHT=5;
const board=$('#board');const blocked=new Set(['0,0','1,0','5,0','6,0','0,4','6,4','5,3']);
const guardian={x:4,y:1};let token={x:1,y:1},fog=false,turn=1,dice=null;
const initialToken={x:1,y:1};let boardButtons=[];
function renderBoard(){
  if(!boardButtons.length){
    for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
      const b=create('button');b.type='button';b.tabIndex=-1;b.dataset.x=String(x);b.dataset.y=String(y);
      b.addEventListener('click',()=>navigateTo(x,y));board.append(b);boardButtons.push(b);
    }
  }
  boardButtons.forEach(b=>{
    const x=Number(b.dataset.x),y=Number(b.dataset.y),k=x+','+y;
    const active=x===token.x&&y===token.y, npc=x===guardian.x&&y===guardian.y;
    b.className='';if(blocked.has(k))b.classList.add('wall');
    if(Math.abs(x-token.x)+Math.abs(y-token.y)<=1)b.classList.add('path');
    if(fog&&Math.abs(x-token.x)+Math.abs(y-token.y)>2)b.classList.add('fogged');
    if(active)b.classList.add('player');if(npc)b.classList.add('guardian');
    b.setAttribute('aria-label','Coluna '+(x+1)+', linha '+(y+1)+(active?', explorador':npc?', guardião':blocked.has(k)?', obstáculo':''));
    b.setAttribute('aria-pressed',String(active));
  });
  $('#coord').textContent='X '+(token.x+1)+' · Y '+(token.y+1);
  $('#turn-count').textContent=String(turn);$('#fog-toggle').setAttribute('aria-pressed',String(fog));
  $('#dice-result').textContent=dice===null?'—':String(dice);
}
function status(message){$('#vtt-status').textContent=message;}
function navigateTo(x,y){
  if(blocked.has(x+','+y)||(x===guardian.x&&y===guardian.y)){status('Essa célula está ocupada.');return;}
  if(x===token.x&&y===token.y){status('O explorador já está aqui.');return;}
  token={x,y};renderBoard();status('Explorador movido para '+(x+1)+', '+(y+1)+'.');discover('lab');
}
function move(dx,dy){const next=moveToken(token,dx,dy,WIDTH,HEIGHT);if(next)navigateTo(next.x,next.y)}
$$('[data-move]').forEach(el=>el.addEventListener('click',()=>{const [dx,dy]=el.dataset.move.split(',').map(Number);move(dx,dy)}));
board.addEventListener('keydown',e=>{const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(dirs[e.key]){e.preventDefault();move(...dirs[e.key]);}});
$('#fog-toggle').addEventListener('click',()=>{fog=!fog;renderBoard();status(fog?'Névoa ativada.':'Névoa removida.');discover('lab')});
$('#roll').addEventListener('click',()=>{dice=1+Math.floor(Math.random()*20);renderBoard();status('Resultado do d20: '+dice+'.');discover('lab');});
$('#next-turn').addEventListener('click',()=>{turn++;renderBoard();status('Turno '+turn+' iniciado.');discover('lab');});
$('#reset-board').addEventListener('click',()=>{token={...initialToken};fog=false;turn=1;dice=null;renderBoard();status('Mesa virtual reiniciada.');});
renderBoard();

$('#payment-form').addEventListener('submit',e=>{
  e.preventDefault();const result=simulatePayment($('#order-value').value,$('input[name=method]:checked')?.value);const out=$('#payment-result');
  out.replaceChildren(create('span','orderflow / execução','mono-label'));
  if(!result){out.append(create('p','Valor ou método inválido. Digite um valor entre R$ 0,01 e R$ 100.000,00.'));return}
  out.append(create('p','✓ Pedido validado: '+result.formatted),create('p','✓ OrderFacade coordena o fluxo'),create('p','✓ '+result.strategy+' selecionada'),create('p','Resultado: '+result.result+' (simulado)'));
});
const formatKwh=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:3})+' kWh';
$('#energy-form').addEventListener('submit',e=>{
  e.preventDefault();const r=calculateEnergy($('#watts').value,$('#hours').value,$('#quantity').value);
  if(!r){$('#daily').textContent='Inválido';$('#monthly').textContent='Inválido';return;}
  $('#daily').textContent=formatKwh(r.daily);$('#monthly').textContent=formatKwh(r.monthly);
});
function renderRole(result){
  const box=$('#role-result');box.replaceChildren();
  if(!result){box.append(create('p','Selecione uma área e um nível válidos.'));return}
  const title=create('h3',result.label+' · '+result.seniorityLabel);
  const statusEl=create('span',result.fit,'status');
  const col=create('div',undefined,'match-columns');
  for(const [label,items] of [['Competências e prática',result.basis],['Desenvolvimento contínuo',result.gaps]]){
    const c=create('div');c.append(create('h4',label));const list=create('ul');items.forEach(item=>list.append(create('li',item)));c.append(list);col.append(c);
  }
  const links=create('div',undefined,'evidence-links');
  result.evidence.forEach(id=>{const p=projects.find(x=>x.id===id);if(p){const a=create('a',p.title);a.href='#project-'+id;links.append(a);}});
  box.append(statusEl,title,create('p',result.conclusion),col);
  if(result.evidence.length){box.append(create('h4','Projetos relacionados'),links);}else{box.append(create('p','C++ integra a formação acadêmica; um projeto específico está previsto como próximo passo.','muted'));}
}
$('#role-form').addEventListener('submit',e=>{e.preventDefault();renderRole(evaluateRole($('#role').value,$('#seniority').value));discover('role')});
renderRole(evaluateRole($('#role').value,$('#seniority').value));
// Non-modal panel: underlying portfolio stays interactive. No conversation persistence.
const panel=$('#career-chat'), floating=$('#floating-chat-trigger'), heroTrigger=$('#hero-chat-trigger');
let chatState='closed', heroVisible=true, opener=null;
const triggers=$$('[data-chat-open]');
function updateChat(){
  const open=chatState==='open';
  panel.hidden=!open;
  floating.hidden=open||(heroVisible&&chatState==='closed');
  floating.classList.toggle('has-chat',chatState==='minimized');
  floating.querySelector('span:last-child').textContent=chatState==='minimized'?'Reabrir conversa':'Assistente';
  triggers.forEach(button=>button.setAttribute('aria-expanded',String(open)));
}
function openChat(trigger){
  if(chatState==='open'){ $('#question').focus({preventScroll:true});return; }
  opener=trigger;chatState='open';updateChat();
  $('#question').focus({preventScroll:true});
}
function hideChat(state='closed',restore=true){
  chatState=state;updateChat();
  if(!restore)return;
  // Return focus to an onscreen launcher rather than scroll the visitor back to the hero.
  const target=opener && !opener.hidden && opener.getBoundingClientRect().top>=0 &&
    opener.getBoundingClientRect().bottom<=window.innerHeight ? opener : !floating.hidden ? floating : heroTrigger;
  target.focus({preventScroll:true});
}
triggers.forEach(button=>button.addEventListener('click',()=>openChat(button)));
$('#minimize-chat').addEventListener('click',()=>hideChat('minimized'));
$('#close-chat').addEventListener('click',()=>hideChat('closed'));
$('#chat-contact').addEventListener('click',()=>hideChat('closed',false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&chatState==='open'){e.preventDefault();hideChat('minimized');}});
if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>{heroVisible=entries[0].isIntersecting;updateChat();},{threshold:.75}).observe(heroTrigger);
}else{heroVisible=false;}
updateChat();
function addMessage(text,type){
  const div=create('div',text,'message '+type);div.setAttribute('aria-label',type==='user'?'Você':'Assistente');
  const messages=$('#messages');messages.append(div);while(messages.children.length>81)messages.firstElementChild.remove();messages.scrollTop=messages.scrollHeight;
}
function ask(text){
  const q=String(text??'').trim().slice(0,300);if(!q)return;
  addMessage(q,'user');addMessage(answerQuestion(q),'bot');discover('chat');
}
$('#chat-form').addEventListener('submit',e=>{e.preventDefault();ask($('#question').value);$('#question').value='';$('#question').focus();});
$$('.suggestions button').forEach(btn=>btn.addEventListener('click',()=>ask(btn.textContent)));
$('#clear-chat').addEventListener('click',()=>{$('#messages').replaceChildren();addMessage('Olá! Pergunte sobre minha formação, experiência, projetos, tecnologias ou certificações.','bot');$('#question').focus();});
