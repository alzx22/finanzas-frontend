# FinanzasFrontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.2.

# 📊 Finanzas Personales — Frontend SPA

Interfaz web moderna tipo Single Page Application (SPA) para el control de cuentas, seguimiento de presupuestos por categoría, visualización gráfica de gastos y asesoría financiera con Inteligencia Artificial.

## 🚀 Tecnologías Utilizadas

* **Framework:** Angular (Componentes Standalone, Signals, Control Flow nativo `@if` / `@for`, Zoneless)
* **Lenguaje:** TypeScript
* **Gráficos:** Chart.js (Gráfico dinámico tipo dona por categoría)
* **Comunicación HTTP:** `HttpClient` con `HttpInterceptor` funcional para inyección automática de JWT y manejo de sesión expirada
* **Seguridad de Rutas:** `CanActivateFn` Guard

## ✨ Funcionalidades Principales

* **Autenticación Completa:** Registro e inicio de sesión con almacenamiento seguro de token JWT.
* **Dashboard Financiero en Tiempo Real:** Tarjetas de saldo total, ingresos, egresos y balance mensual.
* **Alertas de Presupuesto:** Identificación visual automática cuando el gasto de una categoría supera el límite mensual configurado.
* **Máscara Monetaria COP:** Directiva personalizada (`appCopCurrency`) y Pipe (`copFormat`) para formateo en pesos colombianos (`$ 1.500.000`).
* **Asistente Financiero con IA:** Consulta un diagnóstico personalizado y consejos de ahorro basados en los movimientos reales del mes.

## ⚙️ Instalación y Ejecución Local

1. **Clonar el repositorio e instalar dependencias:**
   ```bash
   git clone https://github.com/alzx22/finanzas-frontend
   cd finanzas-frontend
   npm install
2. Asegurar que el Backend esté activo:
Verifica que finanzas-api esté corriendo en http://localhost:8080.
3. Iniciar el servidor de desarrollo:bash
ng serve --open
La aplicación abrirá en http://localhost:4200.
