# Menú Digital PWA — Demo

Demo de catálogo para probar el flujo de pedido desde un menú a WhatsApp.

## Ejecutar localmente

Requiere Node.js 20.19+ o 22.12+.

```bash
npm install
npm run dev
```

## Probar el flujo

1. Abre **Configurar demo** y escribe el número del negocio con código de país, solo dígitos (México: `52` + número).
2. Explora las categorías, busca productos y agrega cantidades al pedido. Puedes activar el modo oscuro desde el encabezado.
3. Abre el carrito, completa nombre y entrega y pulsa **Enviar pedido por WhatsApp**.
4. WhatsApp se abre con el mensaje listo. El cliente todavía debe confirmar el envío.

La demo permite indicar pago exacto o cambio, muestra datos bancarios ficticios y ofrece selección de mesa. La zona de entrega de ejemplo usa radio de 5 km, costos de muestra y tiempo estimado; compartir la ubicación calcula el radio desde una ubicación de demostración en la colonia Roma. Si se escribe la dirección manualmente, el cliente indica si está dentro o fuera de zona.

La aplicación incluye manifest y service worker para instalarse como PWA cuando se sirve por HTTPS o en `localhost`. El modo oscuro se conserva en el mismo navegador.

El número y nombre del negocio se guardan en `localStorage` de este navegador. Los productos son datos de muestra definidos en `src/catalog.ts`; no hay cuenta, base de datos ni pedidos persistentes.

## Preparada para crecer

La vista consume `getCatalog()` y el catálogo usa un tipo `Product` compartido. Se puede reemplazar la función de muestra por una consulta a una API sin rehacer el componente de catálogo. El siguiente paso para una versión multi negocio sería definir el backend, autenticación y aislamiento de datos por negocio.

## Enfoque del producto

Conviene construir un núcleo común (cuentas, catálogo, sucursales, pedidos, pagos y configuración) y plantillas por giro, en lugar de una sola experiencia que fuerce todos los casos. Empezaríamos validando restaurantes/cocinas. Tiendas y refaccionarias requieren inventario y variantes o compatibilidad; mecánicos y barberías requieren cotizaciones o citas y disponibilidad. Pueden compartir la plataforma más adelante, pero esas experiencias deben ser módulos diferenciados.
