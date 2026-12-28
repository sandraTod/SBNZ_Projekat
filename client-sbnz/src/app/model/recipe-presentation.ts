export interface RecipePresentation { serbianName: string; image: string; }

const RECIPE_PRESENTATIONS: Record<string, RecipePresentation> = {
  'pollo al pomodoro': { serbianName: 'Piletina u sosu od paradajza', image: 'assets/pollo-al-pomodoro.png' },
  'cozze al pomodoro': { serbianName: 'Dagnje u sosu od paradajza', image: 'assets/cozze-al-pomodoro.png' },
  'tagliata di manzo': { serbianName: 'Grilovana junetina', image: 'assets/tagliata-di-manzo.png' },
  'veau à la moutarde': { serbianName: 'Teletina u sosu od senfa', image: 'assets/veau-a-la-moutarde.png' },
  'homard poché': { serbianName: 'Poširani jastog', image: 'assets/homard-poche.png' },
  'civet de gibier': { serbianName: 'Ragu od divljači', image: 'assets/civet-de-gibier.png' },
  'keema matar': { serbianName: 'Mlevena jagnjetina sa graškom', image: 'assets/keema-matar.png' },
  'goat curry': { serbianName: 'Kari od kozjeg mesa', image: 'assets/goat-curry.png' },
  'tandoori chicken': { serbianName: 'Tandoori piletina', image: 'assets/tandoori-chicken.png' },
  'bbq chicken wings': { serbianName: 'Pileća krilca u BBQ sosu', image: 'assets/bbq-chicken-wings.png' },
  'honey glazed pork chops': { serbianName: 'Svinjski kotleti sa medom', image: 'assets/honey-glazed-pork-chops.png' },
  'southern fried turkey': { serbianName: 'Hrskava pržena ćuretina', image: 'assets/southern-fried-turkey.png' },
  'cantonese steamed fish': { serbianName: 'Riba pripremljena na pari', image: 'assets/cantonese-steamed-fish.png' },
  'five-spice roast duck': { serbianName: 'Pečena patka sa pet začina', image: 'assets/five-spice-roast-duck.png' },
  'hainanese chicken rice': { serbianName: 'Poširana piletina sa pirinčem', image: 'assets/hainanese-chicken-rice.png' },
  'pavo en salsa verde': { serbianName: 'Ćuretina u zelenom sosu', image: 'assets/pavo-en-salsa-verde.png' },
  'tacos de chorizo': { serbianName: 'Takosi sa čorizo kobasicom', image: 'assets/tacos-de-chorizo.png' },
  'caldo de pescado': { serbianName: 'Meksička riblja čorba', image: 'assets/caldo-de-pescado.png' }
};

export function getRecipeOriginalName(name: string | null | undefined): string {
  return (name ?? '').split(/\s+[–—]\s+/)[0].trim();
}

export function getRecipePresentation(name: string | null | undefined): RecipePresentation | undefined {
  return RECIPE_PRESENTATIONS[getRecipeOriginalName(name).toLowerCase()];
}

export function getRecipeStars(totalScore: number | null | undefined): number {
  if (totalScore == null || !Number.isFinite(totalScore)) { return 0; }
  return Math.max(1, Math.min(5, Math.round((totalScore / 115) * 5)));
}
