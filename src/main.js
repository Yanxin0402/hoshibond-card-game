import cards from '../data/cards.json';
import decks from '../data/decks.json';
import { GameEngine } from './game-engine.js';
import { chooseAiAction } from './ai.js';

const workspace=document.querySelector('#workspace');
let engine=null;
let selectedAttacker=null;
let selectedSpell=null;
const defaultDeckIds=decks[0]?.cards?.length?decks[0].cards:["demo-001","demo-002","demo-003","demo-005"];
function loadDeck(){try{const saved=JSON.parse(localStorage.getItem('hoshibond-deck')||'null');return Array.isArray(saved)&&saved.every(id=>cards.some(c=>c.id===id))?saved:[...defaultDeckIds];}catch{return [...defaultDeckIds];}}
let deckIds=loadDeck();
function saveDeck(){try{localStorage.setItem('hoshibond-deck',JSON.stringify(deckIds));}catch{}}
function bindDeckEditor(){
 workspace.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>{if(deckIds.length>=30)return;deckIds.push(b.dataset.add);saveDeck();showPage('decks');}));
 workspace.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{if(deckIds.length<=10)return;const i=deckIds.lastIndexOf(b.dataset.remove);if(i>=0)deckIds.splice(i,1);saveDeck();showPage('decks');}));
}
const byId=id=>cards.find(c=>c.id===id);
function cardView(c){return `<article class="game-card"><small>${c.series} · ${c.type}</small><h3>${c.name}</h3><p>${c.description}</p><b>星能 ${c.cost}　ATK ${c.attack??'—'} / HP ${c.health??'—'}</b></article>`;}
function battleView(){
 const s=engine.snapshot(), p=s.player, a=s.ai;
 const hand=p.hand.map((c,i)=>`<button class="battle-card" data-hand="${i}" ${p.energy<c.cost?'disabled':''}><small>${c.type} · ${c.cost} 星能</small><strong>${c.name}</strong><span>${c.attack!==undefined?`ATK ${c.attack} / HP ${c.health}`:c.effectText}</span></button>`).join('');
 const field=(side,owner)=>s[owner].field.map(u=>`<button class="unit-card ${u.guard?'guard':''} ${selectedAttacker===u.instanceId?'selected':''}" data-unit="${owner}:${u.instanceId}"><strong>${u.name}</strong><small>${u.guard?'守護 · ':''}${u.canAttack&&!u.attacked?'可攻擊':'休整中'}</small><b>${u.currentAttack} / ${u.currentHealth}</b></button>`).join('')||'<span class="empty-field">尚無夥伴</span>';
 workspace.innerHTML=`
 <div class="battle-head"><div><p class="eyebrow">BATTLE FIELD · TURN ${s.turn}</p><h2>星絆對戰</h2></div><button class="action" id="end-turn">結束回合 ↗</button></div>
 <div class="status-row"><button class="hero-status enemy target-hero" data-hero="ai"><small>AI OPPONENT · 點此攻擊</small><strong>生命 ${a.heroHealth}</strong><span>星能 ${a.energy}/${a.maxEnergy}</span></button><div class="turn-label">${s.active==='player'?'你的回合':'對手回合'} · ${p.energy}/${p.maxEnergy} 星能</div><div class="hero-status"><small>PLAYER</small><strong>生命 ${p.heroHealth}</strong><span>手牌 ${p.hand.length} 張</span></div></div>
 <section class="battle-zone"><h3>對手場地</h3><div class="field-row">${field('enemy','ai')}</div><div class="battle-divider">✦ 星能交鋒 ✦</div><h3>你的場地</h3><div class="field-row">${field('player','player')}</div></section>
 <section class="hand-area"><div class="hand-title"><h3>你的手牌</h3><span class="muted">${selectedSpell!==null?'請選擇敵方夥伴或主角作為魔法目標':'點選卡牌使用；選擇夥伴後再點擊攻擊目標'}</span></div><div class="hand-row">${hand||'<span class="empty-field">目前沒有手牌</span>'}</div></section>
 <div class="battle-bottom"><div><h3>戰鬥紀錄</h3><p>${s.log.slice(0,4).map(x=>`<span>${x}</span>`).join('')}</p></div><button class="action" id="restart">重新開始</button></div>
 `;
 bindBattle();
}
function bindBattle(){
 workspace.querySelectorAll('[data-hand]').forEach(btn=>btn.addEventListener('click',()=>{
  const i=Number(btn.dataset.hand), c=engine.state.player.hand[i];
  if(c.type==='夥伴'||c.type==='角色'){const r=engine.playCard('player',i);selectedAttacker=null;if(!r.ok) alert(r.message);}
  else if(c.targetType==='enemy'){selectedSpell=i;selectedAttacker=null;battleView();return;}
  else {const r=engine.playCard('player',i);if(!r.ok) alert(r.message);}
  battleView();
 }));
 workspace.querySelectorAll('[data-hero]').forEach(btn=>btn.addEventListener('click',()=>{
  if(selectedSpell!==null){const r=engine.playCard('player',selectedSpell,{kind:'hero'});selectedSpell=null;if(!r.ok)alert(r.message);battleView();}
  else if(selectedAttacker){const r=engine.attack('player',selectedAttacker,{kind:'hero'});selectedAttacker=null;if(!r.ok)alert(r.message);battleView();}
 }));
 workspace.querySelectorAll('[data-unit]').forEach(btn=>btn.addEventListener('click',()=>{
  const [side,id]=btn.dataset.unit.split(':');
  if(side==='player'){
   const u=engine.state.player.field.find(x=>x.instanceId===id);
   if(u?.canAttack&&!u.attacked){selectedAttacker=id;battleView();return;}
  } else if(side==='ai' && selectedSpell!==null){
   const r=engine.playCard('player',selectedSpell,{kind:'unit',id});selectedSpell=null;if(!r.ok)alert(r.message);battleView();return;
  } else if(selectedAttacker){
   const r=engine.attack('player',selectedAttacker,{kind:'unit',id});selectedAttacker=null;if(!r.ok)alert(r.message);battleView();return;
  }
 }));
 workspace.querySelector('#end-turn')?.addEventListener('click',()=>{
  engine.endTurn('player');chooseAiAction(engine);selectedAttacker=null;selectedSpell=null;battleView();
 });
 workspace.querySelector('#restart')?.addEventListener('click',startBattle);
}
function startBattle(){engine=new GameEngine(cards,deckIds);selectedAttacker=null;battleView();}
const pages={
 collection:()=>`<h2>卡牌圖鑑</h2><p class="muted">目前收錄 ${cards.length} 張測試卡牌；圖片可放入 assets/cards/。</p><div class="card-list">${cards.map(cardView).join('')}</div>`,
 decks:()=>{
  const counts=Object.fromEntries(cards.map(c=>[c.id,deckIds.filter(id=>id===c.id).length]));
  return `<h2>牌組管理</h2><p class="muted">編輯你的測試牌組；變更會保存在目前瀏覽器。牌組張數：${deckIds.length}（10～30 張）</p><div class="deck-editor">${cards.map(c=>`<article class="game-card deck-edit-card"><div><small>${c.series} · 星能 ${c.cost}</small><h3>${c.name}</h3><p>${c.description}</p><b>${c.attack!==undefined?`ATK ${c.attack} / HP ${c.health}`:c.effectText}</b></div><div class="deck-edit-actions"><button class="action" data-remove="${c.id}" ${deckIds.length<=10||!counts[c.id]?'disabled':''}>−</button><strong>${counts[c.id]||0}</strong><button class="action" data-add="${c.id}" ${deckIds.length>=30?'disabled':''}>＋</button></div></article>`).join('')}</div><div class="deck-footer"><span>目前牌組 ${deckIds.length} / 30 張</span><button class="action" id="reset-deck">還原預設牌組</button></div>`;
 },
 ranking:()=>`<h2>系列強度與難易度</h2><p class="muted">尚未進行足夠的 AI 對戰模擬，因此不顯示虛構勝率或排名。</p><div class="game-card"><strong>下一階段</strong><p>建立批次對戰模擬器，累積各系列勝率、平均回合數及操作難度，再產生四象限分析。</p></div>`,
 battle:()=>{startBattle();return workspace.innerHTML;}
};
function showPage(page){workspace.hidden=false;if(page==='battle'){pages.battle();}else{workspace.innerHTML=pages[page]?.()??'';if(page==='decks'){bindDeckEditor();workspace.querySelector('#reset-deck')?.addEventListener('click',()=>{deckIds=[...defaultDeckIds];saveDeck();showPage('decks');});}}workspace.scrollIntoView({behavior:'smooth',block:'start'});}
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
document.querySelector('#sound-toggle').addEventListener('click',e=>{e.currentTarget.classList.toggle('active');e.currentTarget.textContent=e.currentTarget.classList.contains('active')?'♫':'♪';});
