export interface AuthResponse {
  token: string;
  nombre: string;
  email: string;
}

export interface Cuenta {
  id: number;
  nombre: string;
  tipo: 'EFECTIVO' | 'CUENTA_BANCARIA' | 'TARJETA_CREDITO' | 'AHORROS' | 'INVERSION';
  saldo: number;
}

export interface Categoria {
  id: number;
  nombre: string;
  tipo: 'INGRESO' | 'EGRESO';
  presupuestoMensual?: number;
  color: string;
}

export interface Transaccion {
  id: number;
  monto: number;
  tipo: 'INGRESO' | 'EGRESO';
  descripcion: string;
  fecha: string;
  cuentaId: number;
  cuentaNombre: string;
  categoriaId: number;
  categoriaNombre: string;
  categoriaColor: string;
}

export interface GastoPorCategoria {
  categoriaId: number;
  categoriaNombre: string;
  color: string;
  totalGastado: number;
  presupuestoMensual?: number;
  presupuestoSuperado: boolean;
}

export interface ResumenMensual {
  saldoTotalCuentas: number;
  totalIngresosMes: number;
  totalEgresosMes: number;
  balanceMes: number;
  gastosPorCategoria: GastoPorCategoria[];
}