import { Directive, ElementRef, HostListener, forwardRef, inject } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Directive({
  selector: 'input[appCopCurrency]',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CopCurrencyDirective),
      multi: true
    }
  ]
})
export class CopCurrencyDirective implements ControlValueAccessor {
  private el = inject(ElementRef<HTMLInputElement>);
  private onChange: (value: number | null) => void = () => {};
  private onTouched: () => void = () => {};

  private formatCOP(value: number | null | undefined): string {
    if (value === null || value === undefined || isNaN(value)) {
      return '';
    }
    return '$ ' + new Intl.NumberFormat('es-CO', {
      maximumFractionDigits: 0
    }).format(value);
  }

  writeValue(value: number | null): void {
    this.el.nativeElement.value = this.formatCOP(value);
  }

  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  @HostListener('input', ['$event'])
  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    // Extrae únicamente los dígitos numéricos
    const soloDigitos = input.value.replace(/\D/g, '');

    if (!soloDigitos) {
      input.value = '';
      this.onChange(null);
      return;
    }

    const numericValue = parseInt(soloDigitos, 10);
    input.value = this.formatCOP(numericValue);
    this.onChange(numericValue);
  }

  @HostListener('blur')
  onBlur(): void {
    this.onTouched();
  }
}
