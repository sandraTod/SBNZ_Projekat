import { Wine } from './wine';

export interface WineIngredientGroup { title: string; icon: string; names: string[]; }

const displayNames: Record<string, string> = {
  'pecurke': 'Pečurke', 'junece meso': 'Juneće meso', 'curetina': 'Ćuretina',
  'pavo': 'Ćuretina', 'tomato paradajz': 'Paradajz', 'skoljke': 'Školjke',
  'divljac': 'Divljač', 'muskatni orascic': 'Muskatni oraščić',
  'zvezdasti anis': 'Zvezdasti anis', 'prah 5 zacina': 'Prah 5 začina',
  'koren djumbira': 'Koren đumbira', 'secuanski biber': 'Sečuanski biber',
  'cili paprike': 'Čili paprike', 'ljute papricice': 'Ljute papričice',
  'suseni paradajz': 'Sušeni paradajz', 'persun': 'Peršun'
};

function uniqueNames(items: { name: string }[] | null | undefined): string[] {
  const names = new Map<string, string>();
  (items ?? []).forEach(item => {
    const name = item?.name?.trim();
    if (name) {
      const display = displayNames[name.toLowerCase()] ?? name;
      if (!names.has(display.toLowerCase())) { names.set(display.toLowerCase(), display); }
    }
  });
  return Array.from(names.values());
}

export function getWineIngredientGroups(wine: Wine): WineIngredientGroup[] {
  return [
    { title: 'Meso', icon: 'meat', names: uniqueNames(wine.meatList) },
    { title: 'Sosovi', icon: 'sauce', names: uniqueNames(wine.sauceList) },
    { title: 'Začini', icon: 'spice', names: uniqueNames(wine.spiceList) }
  ].filter(group => group.names.length > 0);
}

export function getWineCharacteristics(wine: Wine, includeBody = false): string[] {
  const colors: Record<string, string> = { CRVENO: 'Crveno', BELO: 'Belo', ROZE: 'Roze' };
  const sugars: Record<string, string> = { SUVO: 'Suvo', SLATKO: 'Slatko', POLUSUVO: 'Polusuvo', POLUSLATKO: 'Poluslatko' };
  const bodies: Record<string, string> = { LIGHT: 'Lagano', MEDIUM: 'Srednje puno', FULL: 'Puno' };
  return [colors[wine.wineColor], sugars[wine.wineSugar], wine.year ? `${wine.year}.` : '',
    includeBody && wine.wineBody ? bodies[wine.wineBody] : ''].filter(Boolean);
}
