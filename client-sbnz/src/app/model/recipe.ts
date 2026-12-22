import { Spice } from './spice';
import { Sauce } from './sauce';
import { Meat } from './meat';
export interface Recipe {
    id?: number;
    name: string;
    meat: Meat | null;
    sauce: Sauce | null;
    spices: Spice[];
    description: string;
    score: number; 
    dishIntensity?: 'LOW' | 'MEDIUM' | 'HIGH' | null;
    intensityAdjustment?: number | null;
    totalScore?: number | null;
}
