# ADR-001: Arquitectura del sistema de venta de boletos

**Estado:** Aceptado (propuesta académica).

## Contexto

Una cooperativa de buses vende boletos en línea, tiene 50,000 usuarios y experimenta picos de ventas a las 5 AM. El gerente propone microservicios porque los leyó en LinkedIn. El número de usuarios registrados no equivale a concurrencia; todavía no tenemos mediciones de carga.

### Atributos de calidad priorizados

- **Rendimiento:** reducir la latencia durante los picos y evitar consultas repetidas.
- **Disponibilidad y escalabilidad:** sostener las ventas y aumentar capacidad según la demanda.
- **Consistencia:** impedir que dos clientes compren el mismo asiento; registrar los pagos sin duplicarlos.
- **Mantenibilidad y costo operativo:** evitar complejidad distribuida sin una necesidad demostrada.

Priorizo la consistencia de la venta y la disponibilidad sobre la independencia de despliegue de cada módulo. El rendimiento se debe comprobar con pruebas de carga.

## Opciones

### Opción 1: Monolito modular

**Pros:** un despliegue, transacciones locales para inventario de asientos, menor complejidad operativa y posibilidad de escalar horizontalmente. Los módulos de rutas, boletos y pagos mantienen responsabilidades separadas.

**Contras:** despliegue conjunto, se replica toda la aplicación al escalar y exige disciplina para mantener los límites entre módulos.

### Opción 2: Microservicios

**Pros:** despliegue y escalado independientes por servicio, aislamiento potencial de fallos y autonomía de equipos.

**Contras:** latencia de red, fallos parciales, transacciones distribuidas, consistencia eventual y mayor costo de observabilidad y operación. No hay evidencia de que la organización necesite autonomía entre equipos.

### Opción 3: Serverless

**Pros:** escalado administrado ante picos, pago por consumo y menor administración directa de servidores.

**Contras:** cold starts que pueden afectar la latencia, límites de concurrencia, presión sobre conexiones a la BD, dependencia del proveedor y costos variables.

## Decisión

Elijo un **monolito modular con caché Redis y escalabilidad horizontal**. La necesidad planteada es soportar picos de tráfico y consultas repetidas, no coordinar equipos independientes. No adopto microservicios por moda: aplico YAGNI y mido primero el cuello de botella.

- **Caché Redis:** guardar horarios y precios con TTL e invalidación cuando cambien. Nunca usar caché como fuente de verdad de asientos disponibles.
- **Balanceador y réplicas de aplicación:** distribuir solicitudes entre instancias sin estado local y aumentar su número según la carga medida.
- **BD principal e índices:** optimizar consultas y garantizar la reserva atómica de asientos mediante transacciones y restricciones. Usar claves de idempotencia para el pago y reconciliar con el proveedor ante fallos.
- **Cola de eventos:** enviar correos y actualizar reportes fuera del camino crítico. Registrar eventos con un outbox transaccional y deduplicar por ID en el consumidor.

Las réplicas de lectura de la BD se evaluarán si las métricas prueban saturación de lecturas; no se usarán para confirmar asientos ni pagos.

### Diagrama Mermaid

```mermaid
flowchart TD
    U["Clientes"] --> LB["Balanceador de carga"]
    LB --> A["Monolito modular - Replica 1"]
    LB --> B["Monolito modular - Replica 2"]
    A --> C["Redis - horarios y precios"]
    B --> C
    A --> DB["BD principal - transacciones e indices"]
    B --> DB
    DB --> O["Publicador outbox"]
    O --> Q["Cola de eventos"]
    Q --> W["Consumidor idempotente"]
    W --> N["Correos y reportes"]
```

## Consecuencias

**Positivas:** menor complejidad, menor carga de consultas repetidas en BD, capacidad de ampliar instancias y consistencia transaccional del inventario.

**Negativas / trade-offs:** acepto perder independencia de despliegue y escalado fino de los módulos; replicar toda la aplicación consume recursos. Redis exige invalidación y puede devolver datos obsoletos. La cola introduce retrasos, reintentos y necesidad de monitoreo. La BD principal puede seguir siendo un cuello de botella y requiere medidas de recuperación y disponibilidad.

## Validación y evolución

Simular el pico de las 5 AM y medir latencia p95, throughput, errores, saturación de BD, tasa de aciertos de caché y profundidad de cola. Probar compras concurrentes del mismo asiento, reintentos de pago y eventos duplicados. Comparar métricas antes y después de cada mejora. Evaluar microservicios mediante otro ADR solamente si se demuestra una necesidad de escalado o despliegue independiente.

No se afirma que esta arquitectura soporte 50,000 usuarios concurrentes sin pruebas.
