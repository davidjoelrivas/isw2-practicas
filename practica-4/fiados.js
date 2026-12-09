const TASA_MORA = 0.05;

function calcularMora(monto, diasVencidos, abono = 0) {
  if (typeof monto !== 'number' || !Number.isFinite(monto) || monto < 0) {
    throw new Error('El monto debe ser un número no negativo');
  }
  if (typeof diasVencidos !== 'number' || !Number.isFinite(diasVencidos)) {
    throw new Error('diasVencidos debe ser un número válido');
  }
  if (typeof abono !== 'number' ||
      !Number.isFinite(abono) ||
      abono < 0 || abono > monto) {
    throw new Error('El abono debe estar entre cero y el monto');
  }

  const saldoPendiente = monto - abono;

  return diasVencidos > 0 ? saldoPendiente * TASA_MORA : 0;
}

module.exports = { calcularMora };
