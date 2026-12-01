import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const cards = JSON.parse(readFileSync(new URL("../data/cards.json", import.meta.url), "utf8"));
import { GameEngine } from "../src/game-engine.js";

const deck=["demo-001","demo-002","demo-003","demo-004","demo-005","demo-006","demo-001","demo-002","demo-003","demo-004"];
test("starts with both players at 20 health and a three-card hand",()=>{
 const g=new GameEngine(cards,deck);
 assert.equal(g.state.player.heroHealth,20);
 assert.equal(g.state.ai.heroHealth,20);
 assert.equal(g.state.player.hand.length,3);
 assert.equal(g.state.active,"player");
});
test("summons a unit and spends its energy",()=>{
 const g=new GameEngine(cards,deck);
 const i=g.state.player.hand.findIndex(c=>c.id==="demo-001");
 assert.equal(g.playCard("player",i).ok,true);
 assert.equal(g.state.player.field.length,1);
 assert.equal(g.state.player.energy,0);
});
test("an enemy-targeted spell damages a selected unit",()=>{
 const g=new GameEngine(cards,["demo-003","demo-001","demo-002",...deck]);
 g.state.player.energy=3;
 g.state.ai.field.push({...cards.find(c=>c.id==="demo-001"),instanceId:"spell-target",currentAttack:1,currentHealth:2,canAttack:false,attacked:false});
 const i=g.state.player.hand.findIndex(c=>c.id==="demo-003");
 if(i<0) throw new Error("Spell card missing from test hand");
 const before=g.state.ai.field[0].currentHealth;
 assert.equal(g.playCard("player",i,{kind:"unit",id:"spell-target"}).ok,true);
 assert.equal(g.state.ai.field[0].currentHealth,before-2);
 assert.equal(g.state.ai.field.length,0);
});
test("a guard prevents direct hero attacks",()=>{
 const g=new GameEngine(cards,deck);
 g.state.ai.field.push({...cards.find(c=>c.id==="demo-002"),instanceId:"guard-test",currentAttack:1,currentHealth:4,canAttack:false,attacked:false});
 g.state.player.field.push({...cards.find(c=>c.id==="demo-005"),instanceId:"attacker-test",currentAttack:3,currentHealth:2,canAttack:true,attacked:false});
 const before=g.state.ai.heroHealth;
 const result=g.attack("player","attacker-test",{kind:"hero"});
 assert.equal(result.ok,false);
 assert.equal(g.state.ai.heroHealth,before);
});
test("a guard must be attacked before another enemy unit",()=>{
 const g=new GameEngine(cards,deck);
 g.state.player.field.push({...cards.find(c=>c.id==="demo-005"),instanceId:"attacker-guard-test",currentAttack:3,currentHealth:2,canAttack:true,attacked:false});
 g.state.ai.field.push({...cards.find(c=>c.id==="demo-002"),instanceId:"guard-priority",currentAttack:1,currentHealth:4,canAttack:false,attacked:false});
 g.state.ai.field.push({...cards.find(c=>c.id==="demo-001"),instanceId:"other-target",currentAttack:1,currentHealth:2,canAttack:false,attacked:false});
 const result=g.attack("player","attacker-guard-test",{kind:"unit",id:"other-target"});
 assert.equal(result.ok,false);
 assert.equal(g.state.ai.field.find(u=>u.instanceId==="other-target").currentHealth,2);
});
test("a unit attack deals simultaneous combat damage",()=>{
 const g=new GameEngine(cards,deck);
 g.state.player.field.push({...cards.find(c=>c.id==="demo-005"),instanceId:"p",currentAttack:3,currentHealth:2,canAttack:true,attacked:false});
 g.state.ai.field.push({...cards.find(c=>c.id==="demo-001"),instanceId:"a",currentAttack:1,currentHealth:2,canAttack:false,attacked:false});
 g.attack("player","p",{kind:"unit",id:"a"});
 assert.equal(g.state.player.field.length,1);
 assert.equal(g.state.ai.field.length,0);
});
test("ending player turn passes to AI, then returns to player and increases turn",()=>{
 const g=new GameEngine(cards,deck);
 g.endTurn("player");
 assert.equal(g.state.active,"ai");
 g.endTurn("ai");
 assert.equal(g.state.active,"player");
 assert.equal(g.state.turn,2);
});
