import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'copFormat'
})
export class CopFormatPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined || isNaN(value)) {
      return '$ 0';
    }
    const formatted = new Intl.NumberFormat('es-CO', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(Math.abs(value));

    return value < 0 ? `-$ ${formatted}` : `$ ${formatted}`;
  }
}
