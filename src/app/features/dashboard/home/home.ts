import { Component, ElementRef, OnDestroy, OnInit, computed, effect, inject, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { FinanzasService } from '../../../core/services/finanzas.service';
import { AuthService } from '../../../core/services/auth.service';
import { Categoria, Cuenta, ResumenMensual, Transaccion } from '../../../core/models/finanzas.model';
import { CopCurrencyDirective } from '../../../shared/directives/cop-currency.directive';
import { CopFormatPipe } from '../../../shared/pipes/cop-format.pipe';


Chart.register(...registerables);

@Component({
  selector: 'app-home',
  imports: [CommonModule, ReactiveFormsModule, CopCurrencyDirective, CopFormatPipe],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit, OnDestroy {
  private finanzasService = inject(FinanzasService);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  // Referencia al elemento <canvas> del gráfico
  gastosChartCanvas = viewChild<ElementRef<HTMLCanvasElement>>('gastosChart');
  private chartInstance: Chart | null = null;

  userName = signal(localStorage.getItem('userName') || 'Usuario');
  resumen = signal<ResumenMensual | null>(null);
  cuentas = signal<Cuenta[]>([]);
  categorias = signal<Categoria[]>([]);
  transacciones = signal<Transaccion[]>([]);

  mostrarFormCuenta = signal(false);
  mostrarFormCategoria = signal(false);
  mensajeError = signal('');
  tipoSeleccionado = signal<'INGRESO' | 'EGRESO'>('EGRESO');

      // Agrega estas señales junto a las demás en Home:
  analisisIa = signal<string>('');
  cargandoIa = signal<boolean>(false);

  categoriasFiltradas = computed(() =>
    this.categorias().filter(cat => cat.tipo === this.tipoSeleccionado())
  );

  txForm = this.fb.group({
    monto: [null as number | null, [Validators.required, Validators.min(1)]],
    tipo: ['EGRESO' as 'INGRESO' | 'EGRESO', Validators.required],
    descripcion: ['', Validators.required],
    fecha: [new Date().toISOString().split('T')[0], Validators.required],
    cuentaId: [null as number | null, Validators.required],
    categoriaId: [null as number | null, Validators.required]
  });

  cuentaForm = this.fb.group({
    nombre: ['', Validators.required],
    tipo: ['CUENTA_BANCARIA' as Cuenta['tipo'], Validators.required],
    saldoInicial: [0, [Validators.required, Validators.min(0)]]
  });

  categoriaForm = this.fb.group({
    nombre: ['', Validators.required],
    tipo: ['EGRESO' as 'INGRESO' | 'EGRESO', Validators.required],
    presupuestoMensual: [null as number | null],
    color: ['#2563EB', Validators.required]
  });

  constructor() {
    // Reacciona automáticamente cuando cambian los datos del resumen o se renderiza el canvas
    effect(() => {
      const res = this.resumen();
      const canvasRef = this.gastosChartCanvas();
      if (res && canvasRef && res.gastosPorCategoria.length > 0) {
        this.renderizarGrafico(canvasRef.nativeElement, res);
      }
    });
  }

  ngOnInit(): void {
    this.cargarDatos();

    this.txForm.get('tipo')?.valueChanges.subscribe(nuevoTipo => {
      if (nuevoTipo) {
        this.tipoSeleccionado.set(nuevoTipo);
        this.txForm.patchValue({ categoriaId: null });
      }
    });
  }

  ngOnDestroy(): void {
    this.chartInstance?.destroy();
  }

  private renderizarGrafico(canvas: HTMLCanvasElement, res: ResumenMensual): void {
    if (this.chartInstance) {
      this.chartInstance.destroy();
    }

    const labels = res.gastosPorCategoria.map(g => g.categoriaNombre);
    const data = res.gastosPorCategoria.map(g => g.totalGastado);
    const backgroundColors = res.gastosPorCategoria.map(g => g.color || '#3B82F6');

    this.chartInstance = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [
          {
            data,
            backgroundColor: backgroundColors,
            borderWidth: 2,
            borderColor: '#ffffff',
            hoverOffset: 6
          }
        ]
      },
         options: {
     responsive: true,
     maintainAspectRatio: false,
     plugins: {
       legend: {
         position: 'bottom',
         labels: { padding: 16, font: { size: 13 } }
       },
       tooltip: {
         callbacks: {
           label: (ctx) => {
             const val = Number(ctx.raw || 0);
             return ` ${ctx.label}: $ ${new Intl.NumberFormat('es-CO').format(val)}`;
           }
         }
       }
     }
   }
    });
  }

  cargarDatos(): void {
    this.finanzasService.getResumenMensual().subscribe(data => this.resumen.set(data));
    this.finanzasService.getCuentas().subscribe(data => this.cuentas.set(data));
    this.finanzasService.getCategorias().subscribe(data => this.categorias.set(data));
    this.finanzasService.getTransacciones().subscribe(data => this.transacciones.set(data));
  }

  crearCuenta(): void {
    if (this.cuentaForm.invalid) return;
    this.mensajeError.set('');

    this.finanzasService.crearCuenta(this.cuentaForm.value as any).subscribe({
      next: () => {
        this.cuentaForm.reset({ nombre: '', tipo: 'CUENTA_BANCARIA', saldoInicial: 0 });
        this.mostrarFormCuenta.set(false);
        this.cargarDatos();
      },
      error: (err) => this.mensajeError.set(err.error?.message || 'Error al crear la cuenta')
    });
  }

  crearCategoria(): void {
    if (this.categoriaForm.invalid) return;
    this.mensajeError.set('');

    this.finanzasService.crearCategoria(this.categoriaForm.value as any).subscribe({
      next: () => {
        this.categoriaForm.reset({ nombre: '', tipo: 'EGRESO', presupuestoMensual: null, color: '#2563EB' });
        this.mostrarFormCategoria.set(false);
        this.cargarDatos();
      },
      error: (err) => this.mensajeError.set(err.error?.message || 'Error al crear la categoría')
    });
  }

  registrarMovimiento(): void {
    if (this.txForm.invalid) return;
    this.mensajeError.set('');

    const payload = {
      ...this.txForm.value,
      cuentaId: Number(this.txForm.value.cuentaId),
      categoriaId: Number(this.txForm.value.categoriaId)
    };

    this.finanzasService.registrarTransaccion(payload).subscribe({
      next: () => {
        this.txForm.patchValue({ monto: null, descripcion: '' });
        this.cargarDatos();
      },
      error: (err) => {
        this.mensajeError.set(err.error?.message || 'Error al registrar el movimiento');
      }
    });
  }

  cerrarSesion(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  // Agrega este método dentro de la clase Home:
  solicitarAnalisisIa(): void {
    this.cargandoIa.set(true);
    this.mensajeError.set('');

    this.finanzasService.analizarConIa().subscribe({
      next: (res) => {
        this.analisisIa.set(res.diagnostico);
        this.cargandoIa.set(false);
      },
      error: (err) => {
        this.cargandoIa.set(false);
        this.mensajeError.set(err.error?.message || 'No se pudo obtener el análisis de la IA.');
      }
    });
  }

}
