// Which of the two maps this visit plays. Chosen before the game loads, so every module can ask.
export const MAPS={dhaka:'ঢাকা',ishwardi:'ঈশ্বরদী'};
export const MAP=globalThis.GAME_MAP==='ishwardi'?'ishwardi':'dhaka';
export const ISH=MAP==='ishwardi';
