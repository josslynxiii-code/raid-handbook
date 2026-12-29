/* Wythic uses the effect as the label. Match it within its slot, independently
   of today's ranking, the chosen spec, and the displayed translation. */
globalThis.enchantSource = (() => {
  const sources = new Map();
  function normalize(label) {
    return String(label ?? '').normalize('NFKC').trim().toLowerCase()
      .replace(/^enchanted:\s*/, '').replace(/\s+/g, ' ')
      .replace(/[–—−]/g, '-')
      .replace(/^\+(\d+%?) ([a-z ]+)$/, '$2 +$1');
  }
  function register(slots, labels, source) {
    for (const slot of slots.split(' ')) {
      for (const label of labels) {
        const key = slot + '/' + normalize(label);
        if (sources.has(key) && sources.get(key) !== source) throw new Error('Conflicting enchant source: ' + key);
        sources.set(key, source);
      }
    }
  }

  // The quest is 沉思圣典, whereas its reward is 次级冥思秘药.
  const librams = [
    ['体质', ['HP +150', 'Health +150']],
    ['沉思', ['Mana +150']],
    ['贪婪', ['Agility +8', 'Strength +8', 'Intellect +8', 'Spirit +8', 'Stamina +8']],
    ['恢复', ['Fire Resistance +20']],
    ['坚韧', ['Armor +125']]
  ];
  for (const [name, effects] of librams) {
    register('head legs', effects, '燃烧平原 · 玛瑟迪斯·火芒 · ' + name + '圣典');
  }
  // Quests 7483–7485. Both pre- and post-hotfix labels appear in daily data.
  for (const [name, effects] of [
    ['急速', ['Haste +1%', 'Attack Speed +1%']],
    ['专注', ['Healing and Spell Damage +8']],
    ['防护', ['Dodge +1%']]
  ]) {
    register('head legs', effects, '厄运之槌图书馆 · 博学者莱德罗斯 · ' + name + '圣典');
  }
  register('shoulder', ['+5 Nature Resistance', '+5 Fire Resistance', '+5 Frost Resistance',
    '+5 Arcane Resistance', '+5 Shadow Resistance'], '银色黎明崇敬 · 找军需官做《黎明衬肩》');
  register('shoulder', ['+5 All Resistances'], '银色黎明崇拜 · 找军需官做《多彩黎明衬肩》');

  const armor = 'chest hands legs feet';
  register(armor, ['Defense +4 and Stamina +10'], '找制皮师制作蛮皮护甲片');
  for (const [grade, value, spell, attack, stam] of [
    ['重型', 24, 4, 6, 3], ['厚重', 32, 5, 8, 4], ['毛皮', 40, 6, 10, 5]
  ]) {
    for (const [prefix, stat] of [
      ['秘法', 'Spell Power +' + spell], ['力效', 'Attack Power +' + attack], ['', 'Stamina +' + stam]
    ]) {
      register(armor, [stat + ' and Armor +' + value], '找制皮师制作' + prefix + grade + '护甲片');
    }
  }

  const weapon = 'mainhand offhand';
  register('offhand', ['Iron Spike (8-12)', 'Mithril Spike (16-20)', 'Thorium Spike (20-30)'], '找锻造师制作盾刺');
  register('mainhand', ['Counterweight +3% Attack Speed'], '找锻造师制作铁质平衡锤');
  register(weapon, ['Weapon Chain - Immune Disarm'], '找锻造师制作钢质武器链');
  register('feet', ['Mithril Spurs'], '找锻造师制作秘银马刺');
  register('ranged', ['Scope (+1 Damage)', 'Scope (+2 Damage)', 'Scope (+3 Damage)',
    'Scope (+5 Damage)', 'Scope (+7 Damage)', '+2% Crit'], '找工程师制作瞄准镜');
  // Quest 706 grants a consumable. Fiery Weapon is a different, crafted enchant.
  register(weapon, ['Enchant: Fiery Blaze', 'Fiery Blaze'], '联盟 · 荒芜之地找西格鲁·铁斧做《黑龙之火》');
  register(weapon, ['Frost Oil', 'Shadow Oil'], '找炼金师制作');
  register(weapon, ['Wizard Oil', 'Lesser Wizard Oil', 'Lesser Mana Oil'], '找附魔师制作');
  register(weapon, ['Sharpened +6', 'Sharpened +8', 'Critical +2%'], '找锻造师制作磨刀石');
  register(weapon, ['Weighted +8'], '找锻造师制作平衡石');

  // Only confirmed effects belong here. Unknown refresh entries must not be
  // auto-classified as profession enchants just because of their slot.
  function enchant(slots, labels) { register(slots, labels, '找附魔师'); }
  enchant('neck', ['Agility +5', 'Strength +5', 'Defense +5', 'Spell Power +6', 'Healing Spells +11, Damage Spells +4']);
  enchant('back', ['Agility +3', 'Agility +5', '+2 All Resistances', '+3 All Resistances', '+5 All Resistances',
    '+10 Shadow Resistance', '+10 Fire Resistance', '+12 Fire Resistance', 'Armor +10', 'Armor +20', 'Armor +30',
    'Armor +60', 'Armor +70']);
  enchant('chest', ['All Stats +3', 'All Stats +4', 'Intellect +4', 'Intellect +6', 'Intellect +8', 'Intellect +10', 'Stamina +8', 'Stamina +10']);
  enchant('wrist', ['Agility +3', 'Agility +5', 'Agility +7', 'Agility +9', 'Strength +3', 'Strength +4', 'Strength +5',
    'Strength +7', 'Strength +9', 'Stamina +2', 'Stamina +3', 'Stamina +4', 'Stamina +5', 'Stamina +7', 'Stamina +9',
    'Intellect +3', 'Intellect +5', 'Intellect +7', 'Intellect +9', 'Spirit +4', 'Spirit +5', 'Spirit +7', 'Spirit +9',
    'Defense +7', 'Defense +9', 'Spell Power +16', 'Healing Spells +24', 'Healing Spells +16, Damage Spells +6',
    'Mana Regen 4 per 5 sec.']);
  enchant('hands', ['Agility +7', 'Agility +10', 'Agility +15', 'Strength +7', 'Strength +10', 'Strength +15',
    'Haste +1%', 'Attack Speed +1%', 'Skinning +5', 'Skinning +10', 'Lotus Claw', 'Minor Mount Speed Increase',
    'Arcane Damage +20', 'Holy Damage +20', 'Nature Damage +20', 'Fire Damage +20', 'Frost Damage +20', 'Shadow Damage +20']);
  enchant('feet', ['Agility +4', 'Agility +5', 'Agility +7', 'Spirit +4', 'Spirit +5', 'Stamina +5', 'Stamina +7',
    'Speed Increase', 'Minor Speed Increase']);
  enchant(weapon, ['Weapon Damage +4', 'Weapon Damage +5', 'Crusader', 'Insight', 'Revelation', 'Recovery',
    'Fiery Weapon', 'Lifestealing', 'Agility +15', 'Strength +15', 'Frost Spell Damage +15', 'Spell Power +30',
    'Healing Spells +55']);
  enchant('mainhand', ['Weapon Damage +7', 'Weapon Damage +9', 'Agility +25', 'Intellect +5', 'Intellect +9', 'Spirit +9',
    'Spell Power +55', 'Spell Power +65', 'Healing Spells +100, Damage Spells +34']);
  enchant('offhand', ['+6 Intellect and +5 Spirit', 'Intellect +9', 'Spirit +5', 'Spirit +7', 'Spirit +9', 'Spirit +12',
    'Stamina +7', 'Stamina +9', 'Stamina +12', 'Blocking +2%', '+1% Critical Strike Chance']);

  return function enchantSource(slot, entry) {
    const label = typeof entry === 'string' ? entry : entry?.en || entry?.name;
    const key = (slot === 'two-hand' ? 'mainhand' : slot) + '/' + normalize(label);
    return sources.get(key) || '来源待核实';
  };
})();
