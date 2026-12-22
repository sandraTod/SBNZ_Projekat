import { Meat } from './meat';

export interface Wine{
    id?: number;
    name: string;
    year: number;
    wineColor: string;
    wineSugar: string;
    wineBody?: 'LIGHT' | 'MEDIUM' | 'FULL' | null;
    meatList: Meat[];
    sauceList: any[];
    spiceList: any[];
    isDessert?: boolean;
    score?: number;
}
