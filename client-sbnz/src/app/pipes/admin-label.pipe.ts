import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'adminLabel' })
export class AdminLabelPipe implements PipeTransform {
  private readonly labels: Record<string, string> = {
    CRVENO: 'Crveno', BELO: 'Belo', SUVO: 'Suvo', SLATKO: 'Slatko',
    LIGHT: 'Lagano', MEDIUM: 'Srednje', FULL: 'Puno', LOW: 'Nizak', HIGH: 'Visok',
    ITALIJANSKA: 'Italijanska', FRANCUSKA: 'Francuska', AMERICKA: 'Američka',
    INDIJSKA: 'Indijska', KINESKA: 'Kineska', MEKSICKA: 'Meksička',
    SYSTEM_ADMIN: 'Administrator', USER: 'Korisnik'
  };

  transform(value: string | null | undefined, context?: 'body' | 'intensity'): string {
    if (!value) { return '—'; }
    if (value === 'MEDIUM' && context === 'body') { return 'Srednje puno'; }
    if (value === 'MEDIUM' && context === 'intensity') { return 'Srednji'; }
    return this.labels[value] ?? value;
  }
}
