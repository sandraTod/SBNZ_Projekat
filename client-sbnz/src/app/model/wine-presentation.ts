export interface WinePresentation {
  image: string;
  description: string;
  displayName?: string;
}

const WINE_PRESENTATIONS: Record<string, WinePresentation> = {
  'merlot': { image: 'assets/merlot.png', description: 'Mekano i zaokruženo vino, prepoznatljivo po bogatim notama šljive i zrelog crvenog voća. Njegov skladan karakter pruža elegantno i uravnoteženo iskustvo ukusa.' },
  'pinot bianco': { image: 'assets/pinot-bianco.png', description: 'Lagano i sveže belo vino, nežnog karaktera, sa tipičnim aromama zelene jabuke, kruške i belog cveća. Njegova suptilna elegancija pruža prijatno i uravnoteženo iskustvo ukusa.' },
  'chardonnay': { image: 'assets/chardonnay.png', description: 'Elegantno belo vino srednje punoće, sa zavodljivim aromama zrele jabuke i sočne breskve. Njegova zaokružena tekstura i sklad između svežine i bogatstva ukusa pružaju prefinjeno gastronomsko iskustvo.' },
  'sauvignon blanc': { image: 'assets/sauvignon- blanc.png', displayName: 'Sauvignon Blanc', description: 'Živahno i osvežavajuće belo vino lagane punoće, sa izraženim aromama limete, grejpfruta i suptilnim biljnim notama. Njegova naglašena svežina i čist, elegantan završetak donose lakoću svakom gastronomskom iskustvu.' },
  'cabernet': { image: 'assets/cabernet.png', description: 'Vino pune strukture i izraženog karaktera, sa dubokim aromama crne ribizle i tamnog bobičastog voća. Njegovi naglašeni tanini i bogat, postojan ukus pružaju snažno i sofisticirano gastronomsko iskustvo.' },
  'zinfandel': { image: 'assets/zinfandel.png', description: 'Raskošno crveno vino pune strukture, sa bogatim aromama zrelih kupina, malina i toplim začinskim notama. Njegov intenzivan, voćni karakter i dug završetak stvaraju upečatljivo iskustvo ukusa, puno topline i elegancije.' },
  'riesling': { image: 'assets/riesling.png', description: 'Nežno i aromatično belo vino lagane punoće, sa mirisnim notama breskve, kajsije i citrusa. Njegova prirodna svežina u ravnoteži sa prijatnom slatkoćom pruža harmoničan završetak obroka i posebno uživanje uz deserte.' },
  'syrah': { image: 'assets/Syrah.png', description: 'Intenzivno crveno vino pune strukture, sa dubokim aromama kupine, tamnog voća i prepoznatljivim notama crnog bibera. Njegov snažan, začinski karakter i bogat završetak stvaraju upečatljiv spoj elegancije i smelosti.' },
  'prosecco': { image: 'assets/prosecco.png', description: 'Lagano i živahno penušavo vino, sa nežnim aromama zelene jabuke, kruške i belog cveća. Njegovi fini mehurići i osvežavajući karakter unose dašak elegancije i vedrine u svaki gastronomski trenutak.' },
  'muscat': { image: 'assets/muscat.png', description: 'Izrazito aromatično belo vino srednje punoće, sa zavodljivim notama zrelog grožđa, cveta narandže i sočne breskve. Njegova nežna slatkoća i raskošan mirisni karakter stvaraju prefinjen spoj svežine, mekoće i senzualnosti.' }
};

export function getWinePresentation(name: string | null | undefined): WinePresentation | undefined {
  const key = (name ?? '').trim().toLowerCase();
  return WINE_PRESENTATIONS[key === 'suvignon blanc' ? 'sauvignon blanc' : key];
}

export function getWineDescriptionFirstSentence(description: string | undefined): string {
  return description?.match(/^[^.!?]+[.!?]?/)?.[0] ?? '';
}
