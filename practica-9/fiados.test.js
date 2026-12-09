const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calcularMora } = require('../practica-4/fiados');

test('El abono parcial reduce la mora', () => {
    assert.equal(calcularMora(1000, 10, 400), 30);
});

test('El abono total elimina la mora', () => {
    assert.equal(calcularMora(1000, 10, 1000), 0);
});

test('Sin abono se conserva la mora original', () => {
    assert.equal(calcularMora(1000, 10, 0), 50);
});

test('Rechaza abonos negativos', () => {
    assert.throws(() => calcularMora(1000, 10, -100));
});

test('Rechaza abonos superiores a la deuda', () => {
    assert.throws(() => calcularMora(1000, 10, 1500));
});