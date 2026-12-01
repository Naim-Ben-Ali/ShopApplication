import { Pipe, PipeTransform } from '@angular/core';

const fmt = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

/** Formate un montant en dinars tunisiens : 1 289,000 DT */
@Pipe({ name: 'dt' })
export class PricePipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return value == null ? '' : `${fmt.format(value)} DT`;
  }
}
