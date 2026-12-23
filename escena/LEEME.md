# Escena 3D de la portada

`escena.min.js` se genera desde `fuente/` (three.js 0.188.0, licencia MIT, incluido en el propio archivo; la web no carga nada de otros servidores).

    cd escena/fuente
    npm install
    npm run build      # escena.js -> ../escena.min.js
    npm run formas     # solo si cambia el contorno del icono (necesita Python con shapely)

- Sin WebGL 2 o si falla el script, se ve la imagen fija `boomazo-1024.png`.
- Con «reducir movimiento» activado, la escena cambia de paso sin animación.
- Abrir la portada con `?prueba` deja `window.boomazo` disponible para avanzar la animación a mano.
