export function chooseAiAction(engine) {
  const s=engine.state, ai=s.ai;
  if(s.active!=="ai" || s.winner) return;
  let guard=0;
  while(guard++<12) {
    const playable=ai.hand.map((card,index)=>({card,index})).filter(x=>engine.canPlay("ai",x.index)).sort((a,b)=>(b.card.attack||0)+(b.card.health||0)-(a.card.attack||0)-(a.card.health||0));
    if(!playable.length) break;
    engine.playCard("ai",playable[0].index);
  }
  for(const unit of [...ai.field]) {
    if(!unit.canAttack || unit.attacked || s.winner) continue;
    const guard=s.player.field.find(u=>u.guard && u.currentHealth>0);
    const target=guard || s.player.field.find(u=>u.currentHealth<=unit.currentAttack);
    if(target) engine.attack("ai",unit.instanceId,{kind:"unit",id:target.instanceId});
    else engine.attack("ai",unit.instanceId,{kind:"hero"});
  }
  engine.endTurn("ai");
}
