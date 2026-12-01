import cards from '../data/cards.json';
const workspace=document.querySelector('#workspace');
const pages={
 collection:()=>`<h2>卡牌圖鑑</h2><p class="muted">目前收錄的示範卡牌資料；後續可持續匯入完整卡表。</p><div class="card-list">${cards.map(c=>cardView(c)).join('')}</div>`,
 decks:()=>`<h2>牌組管理</h2><p class="muted">牌組資料採獨立 JSON 管理，後續加入新增、編輯、匯入與匯出功能。</p><div class="game-card"><strong>星光新手牌組</strong><p>目前示範牌組：${cards.slice(0,3).map(c=>c.name).join('、')}</p></div>`,
 ranking:()=>`<h2>系列強度與難易度</h2><p class="muted">排名資料尚未匯入。未經模擬測試前不會捏造勝率或名次。</p><div class="game-card"><strong>排名模組待建立</strong><p>預計呈現系列勝率、操作難度與四象限分析。</p></div>`,
 battle:()=>`<h2>對戰測試場</h2><p class="muted">基礎回合流程測試區。正式卡牌效果與 AI 還在建置中。</p><div class="game-card"><div class="eyebrow">PLAYER</div><h3 id="player-hp">主角生命：20</h3><div class="eyebrow">AI OPPONENT</div><h3 id="ai-hp">對手生命：20</h3><button class="action" id="test-attack">進行一次測試攻擊（造成 2 點傷害）</button><p id="battle-log">戰鬥準備就緒。</p></div>`
};
function cardView(c){return `<article class="game-card"><small>${c.series} · ${c.type}</small><h3>${c.name}</h3><p>${c.description}</p><b>星能 ${c.cost}　ATK ${c.attack??'—'} / HP ${c.health??'—'}</b></article>`}
function showPage(page){workspace.hidden=false;workspace.innerHTML=pages[page]?.()??'';workspace.scrollIntoView({behavior:'smooth',block:'start'});if(page==='battle'){let hp=20;document.querySelector('#test-attack').onclick=()=>{hp=Math.max(0,hp-2);document.querySelector('#ai-hp').textContent='對手生命：'+hp;document.querySelector('#battle-log').textContent=hp===0?'測試對戰結束。':'你對對手造成 2 點傷害。';};}}
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
document.querySelector('#sound-toggle').addEventListener('click',e=>{e.currentTarget.classList.toggle('active');e.currentTarget.textContent=e.currentTarget.classList.contains('active')?'♫':'♪';});
