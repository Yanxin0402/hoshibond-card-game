export const EFFECTS = {
  "arcane-bolt": ({state, owner, target}) => {
    const enemy = owner === "player" ? "ai" : "player";
    if (target?.kind === "unit") {
      const unit = state[enemy].field.find(x => x.instanceId === target.id);
      if (unit) unit.currentHealth -= 2;
    } else {
      state[enemy].heroHealth = Math.max(0, state[enemy].heroHealth - 2);
    }
    return "造成 2 點傷害。";
  },
  "minor-heal": ({state, owner}) => {
    state[owner].heroHealth = Math.min(30, state[owner].heroHealth + 3);
    return "恢復主角 3 點生命。";
  }
};

export function resolveEffect(card, context) {
  const effect = card.effectId && EFFECTS[card.effectId];
  if (!effect) return card.effectText || "效果尚未設定。";
  return effect(context);
}
