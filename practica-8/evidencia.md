# Practica 8 - Pipeline verde y URL viva

## Integracion continua

- Workflow: `.github/workflows/ci.yml`
- Eventos: push y pull_request.
- Entorno: Ubuntu y Node.js 24.
- Pruebas automatizadas de las practicas 4 y 5.

## GitHub Actions

https://github.com/davidjoelrivas/isw2-practicas/actions

## Evidencia

Pendiente de adjuntar la captura del run verde.

## URL publica prevista

https://davidjoelrivas.github.io/isw2-practicas/

Pendiente de activar y verificar GitHub Pages.

## Reflexion

1. Configure mi pipeline para ejecutarse en cada push y pull request.
2. Utilice GitHub Actions para ejecutar las pruebas en un entorno limpio.
3. Automatice los tests de las practicas 4 y 5 para detectar errores temprano.
4. La proteccion de main debe impedir integrar cambios cuando fallen las pruebas.
5. Agregaria lint, pruebas E2E y smoke tests como mejoras futuras.