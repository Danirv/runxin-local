# Panel de Runxin Local

[English](dashboard.md) | [Català](dashboard.ca.md) | [Español](dashboard.es.md) · [Documentación](index.md)

Este panel opcional crea una vista por descalcificador configurado. Busca las entidades en el registro de Home Assistant aunque se hayan renombrado. Utiliza el idioma del perfil de HA (español, catalán e inglés; inglés para el resto) y las unidades de las entidades.

## Instalación

1. Configura [Runxin Local](installation.es.md) en Home Assistant 2026.10.0 o posterior y comprueba que hay lecturas. Habilita las entidades de diagnóstico del dispositivo si quieres ver los temporizadores, la desviación del reloj o el mantenimiento.
2. Para el diseño completo, instala [Mushroom](https://github.com/piitaya/lovelace-mushroom) y [ApexCharts Card](https://github.com/RomRider/apexcharts-card) como recursos de panel desde HACS, en versiones compatibles con tu interfaz. Sin ellos, se usan tarjetas nativas y gráficas de estadísticas e historial.
3. Copia [runxin-dashboard.js](../examples/dashboard/runxin-dashboard.js) a `/config/www/runxin-dashboard.js`. Registra `/local/runxin-dashboard.js` como **módulo JavaScript** en **Configuración → Paneles → Recursos**. Si no ves Recursos, activa el modo avanzado en tu perfil. Recarga el navegador.
4. Crea un **panel independiente** y pega [dashboard.yaml](../examples/dashboard/dashboard.yaml) en el editor de configuración en bruto:

   ```yaml
   strategy:
     type: custom:runxin-local
   ```

   Para mostrar uno solo, añade `device_id:` bajo `strategy` con el ID que aparece tras `/config/devices/device/` en la URL del dispositivo. En otro caso, cada descalcificador tiene su pestaña. Cambia el idioma en tu perfil de HA y vuelve a cargar el panel para ver los textos traducidos.

Si habilitas o renombras entidades, recarga la página. Si sigues viendo las tarjetas nativas tras instalar Mushroom o ApexCharts, comprueba que sus recursos JavaScript estén registrados y vuelve a cargar la página. Para actualizar una copia antigua en caché, puedes cambiar la URL del recurso a `/local/runxin-dashboard.js?v=2`.

## Gráficas y controles

- **Consumo diario** por cambios diarios de las estadísticas del contador, **caudal** de las últimas 12 horas y **capacidad restante** de los últimos siete días. [Recorder](https://www.home-assistant.io/integrations/recorder/) debe incluir las entidades y haber acumulado datos. Las gráficas nativas tienen un estilo y agregación distintos a los de ApexCharts.
- **Regeneración y reloj** usan los controles de Runxin Local. La regeneración pide confirmación y la integración comprueba el estado antes de enviar la orden. Los controles que el modelo no ofrece se omiten. La falta de una lectura no se muestra como cero.
- **He añadido un saco de 25 kg** aparece si el modelo ofrece el ajuste de sal. Úsalo después de añadir el saco físicamente. Fija en **25 kg** el valor comunicado al controlador. No suma kilos al valor anterior ni mide la sal restante. Los avisos del controlador se muestran por separado.
- **Resina** muestra el volumen configurado y el umbral del recordatorio cuando están disponibles. Ninguno es una medición física ni un recuento de ciclos terminados.

## Estimaciones opcionales del hogar

La media móvil, autonomía, regeneraciones observadas y estimaciones de sal y resina requieren tus propios ayudantes y automatizaciones. El panel no los crea ni elige scripts por su nombre.

Si ya dispones de ellos, copia [dashboard-with-helpers.yaml](../examples/dashboard/dashboard-with-helpers.yaml) y sustituye o elimina los IDs de ejemplo de los **ayudantes**. Las entidades Runxin siguen detectándose solas. Con varios dispositivos, indica `device_id` o usa `helpers_by_device: { ID_DISPOSITIVO: { … } }`. El bloque compartido `helpers` solo se aplica si hay un dispositivo seleccionado o detectado.

| Función | Requisitos |
|---|---|
| Media y autonomía | `water_7_days`: sensor de estadísticas de siete días con volumen consumido y atributo `age_coverage_ratio`. Misma unidad que la capacidad restante. La tarjeta Mushroom espera un día de historial comparable y divide la capacidad restante por el consumo diario medio. |
| Regeneraciones conocidas | `known_regenerations`: ciclos observados más cualquier ajuste histórico. Opcionalmente `tracked_regenerations`, `previous_regenerations` y `last_regeneration`. Cuenta ciclos observados, no pulsaciones. Puede perder ciclos si HA está apagado. El acceso para registrar un ciclo anterior solo cambia el ayudante local. |
| Estimación de sal | `salt_initialized` y `salt_stock`. Opcionalmente `salt_used`, `salt_per_cycle` y `salt_cycles`. Calibra según la sal física y el consumo de tu controlador; no hay una dosis universal. |
| Calibración | Indicador de estimación inicializada, `salt_calibration_kg`, `salt_calibration_cycles` y `calibrate_salt`. El script debe actualizar **solo los ayudantes locales**. |
| Saco de 25 kg con seguimiento | `register_salt_bag` sustituye la escritura directa si lo configuras. Debe corresponder al mismo dispositivo: comunicar 25 kg una vez, verificar el resultado y actualizar el seguimiento local solo si se confirma la escritura. |
| Progreso estimado de la resina | `resin_life` y `resin_remaining`: estimaciones hasta el umbral configurado, derivadas de ciclos observados comparables. El umbral nativo no garantiza la vida útil real. |

Consulta la [guía de uso](usage.es.md) para el significado de las lecturas y los controles por modelo.
