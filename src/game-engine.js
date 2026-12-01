import { resolveEffect } from "./card-effects.js";

const clone = value => JSON.parse(JSON.stringify(value));
const makePlayer = (deck) => ({
  heroHealth: 20, maxEnergy: 0, energy: 0, deck: [...deck], hand: [], field: []
});
const uid = () => `u-${Math.random().toString(36).slice(2,10)}`;

export class GameEngine {
  constructor(cards, deckIds) {
    this.cards = new Map(cards.map(card => [card.id, card]));
    const deck = deckIds.map(id => this.cards.get(id)).filter(Boolean);
    this.state = {
      turn: 1, active: "player", phase: "main", winner: null,
      player: makePlayer(deck), ai: makePlayer(deck),
      log: ["星絆對戰開始！"], lastAction: null
    };
    this.startGame();
  }
  startGame() {
    for (const side of ["player","ai"]) {
      for (let i=0;i<3;i++) this.draw(side);
    }
    this.beginTurn("player", true);
  }
  snapshot() { return clone(this.state); }
  note(message) {
    this.state.log.unshift(message);
    this.state.log = this.state.log.slice(0,12);
    this.state.lastAction = message;
  }
  draw(side) {
    const p=this.state[side];
    if (!p.deck.length) { this.note(side==="player"?"你的牌庫已空。":"對手牌庫已空。"); return null; }
    const card=p.deck.shift();
    p.hand.push(card);
    return card;
  }
  beginTurn(side, first=false) {
    if (this.state.winner) return;
    this.state.active=side;
    this.state.phase="main";
    const p=this.state[side];
    if (!first) {
      p.maxEnergy=Math.min(10,p.maxEnergy+1);
      p.energy=p.maxEnergy;
      p.field.forEach(unit=>{unit.canAttack=true;unit.attacked=false;});
      this.draw(side);
    } else {
      p.maxEnergy=1; p.energy=1;
    }
    this.note(side==="player"?`第 ${this.state.turn} 回合：你的回合。`:`第 ${this.state.turn} 回合：對手的回合。`);
  }
  canPlay(side, handIndex) {
    const p=this.state[side], card=p.hand[handIndex];
    return !!card && this.state.active===side && !this.state.winner && p.energy>=card.cost && ((card.type!=="夥伴" && card.type!=="角色") || p.field.length<5);
  }
  playCard(side, handIndex, target=null) {
    if (!this.canPlay(side,handIndex)) return {ok:false,message:"星能不足、場地已滿，或目前不是你的回合。"};
    const p=this.state[side], card=p.hand[handIndex];
    p.energy-=card.cost; p.hand.splice(handIndex,1);
    if (card.type==="夥伴" || card.type==="角色") {
      p.field.push({...card,instanceId:uid(),currentAttack:card.attack||0,currentHealth:card.health||1,canAttack:false,attacked:false});
      this.note(`${side==="player"?"你":"對手"}召喚了「${card.name}」。`);
    } else {
      const message=resolveEffect(card,{state:this.state,owner:side,target});
      this.note(`${side==="player"?"你":"對手"}使用「${card.name}」：${message}`);
      this.cleanupDead();
      this.checkWinner();
    }
    return {ok:true,message:"卡牌使用成功。"};
  }
  attack(side, attackerId, target=null) {
    if (this.state.active!==side || this.state.winner) return {ok:false,message:"現在不能攻擊。"};
    const p=this.state[side], enemySide=side==="player"?"ai":"player";
    const attacker=p.field.find(u=>u.instanceId===attackerId);
    if (!attacker || !attacker.canAttack || attacker.attacked) return {ok:false,message:"這個夥伴目前不能攻擊。"};
    const enemy=this.state[enemySide];
    const guards=enemy.field.filter(u=>u.guard && u.currentHealth>0);
    const targetKind=target?.kind||"hero";
    if (targetKind==="hero" && guards.length) return {ok:false,message:"對方有守護夥伴，必須先處理守護。"};
    if (target?.kind==="unit") {
      const defender=enemy.field.find(u=>u.instanceId===target.id);
      if (!defender) return {ok:false,message:"找不到目標。"};
      if (guards.length && !defender.guard) return {ok:false,message:"對方有守護夥伴，必須先攻擊守護夥伴。"};
      const a=attacker.currentAttack, d=defender.currentAttack;
      defender.currentHealth-=a; attacker.currentHealth-=d;
      this.note(`「${attacker.name}」與「${defender.name}」交戰。`);
    } else {
      enemy.heroHealth=Math.max(0,enemy.heroHealth-attacker.currentAttack);
      this.note(`「${attacker.name}」對主角造成 ${attacker.currentAttack} 點傷害。`);
    }
    attacker.attacked=true;
    this.cleanupDead(); this.checkWinner();
    return {ok:true};
  }
  cleanupDead() {
    for (const side of ["player","ai"]) {
      const before=this.state[side].field.length;
      this.state[side].field=this.state[side].field.filter(u=>u.currentHealth>0);
      const dead=before-this.state[side].field.length;
      if(dead) this.note(`${side==="player"?"你的":"對手的"}場上有 ${dead} 位夥伴退場。`);
    }
  }
  checkWinner() {
    for (const side of ["player","ai"]) if(this.state[side].heroHealth<=0) {
      this.state.winner=side==="player"?"ai":"player";
      this.state.phase="ended";
      this.note(this.state.winner==="player"?"勝利！":"戰敗，再接再厲！");
    }
  }
  endTurn(side) {
    if(this.state.active!==side || this.state.winner) return {ok:false};
    if(side==="player") {
      this.beginTurn("ai");
    } else {
      this.state.turn++;
      this.beginTurn("player");
    }
    return {ok:true};
  }
}
