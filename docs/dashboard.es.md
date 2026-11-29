# Panel de Runxin Local

[English](dashboard.md) | [Català](dashboard.ca.md) | [Español](dashboard.es.md) · [Documentación](index.md)

Este panel opcional crea una vista por descalcificador configurado. Busca las entidades en el registro de Home Assistant aunque se hayan renombrado. Utiliza el idioma del perfil de HA (español, catalán e inglés; inglés para el resto) y las unidades de las entidades.

## Qué muestra el panel

Si tienes **un solo descalcificador**, empieza por el panel base: encuentra el dispositivo sin pedir IDs.

| Configuración | Qué muestra |
| --- | --- |
| **Panel básico (sin ayudantes)** | Estado actual, conexión local, avisos del dispositivo y las gráficas disponibles de capacidad, consumo y caudal. La autonomía estimada aparece si el modelo proporciona las lecturas necesarias y hay suficiente historial. |
| **Con seguimiento de mantenimiento** | Todo lo del panel básico, más la sal restante estimada en la parte superior y los ciclos que faltan hasta el aviso de resina del controlador. Instala y calibra el [paquete de mantenimiento](#paquete-opcional-de-mantenimiento) o [reutiliza tus ayudantes](#estimaciones-opcionales-del-hogar). Las estimaciones de sal y resina no son mediciones físicas. |

Mushroom y ApexCharts cambian la presentación en ambas configuraciones. Sin estos complementos, el panel usa tarjetas y gráficas nativas. Los [avisos al móvil](#notificación-de-aviso-de-sal) se configuran por separado y pueden funcionar sin el panel.

Capturas en el móvil de un Ypsilon G6 con Mushroom y ApexCharts activos en ambas configuraciones. La vista con seguimiento usa ayudantes existentes. Las tarjetas disponibles dependen del modelo.

| Panel básico | Con seguimiento de mantenimiento |
| --- | --- |
| <a href="assets/dashboard/basic.webp"><img src="assets/dashboard/basic.webp" width="280" alt="Panel básico con el estado operativo, la conexión local, la autonomía estimada y la gráfica de capacidad restante"></a> | <a href="assets/dashboard/maintenance-overview.webp"><img src="assets/dashboard/maintenance-overview.webp" width="280" alt="Panel con la sal restante estimada justo debajo del estado actual"></a> |

## Instalación

1. Configura [Runxin Local](installation.es.md) en Home Assistant 2026.10.0 o posterior y comprueba que hay lecturas. Habilita las entidades de diagnóstico del dispositivo si quieres ver los temporizadores, la desviación del reloj o el mantenimiento.
2. Para el diseño completo, instala [Mushroom](https://github.com/piitaya/lovelace-mushroom) y [ApexCharts Card](https://github.com/RomRider/apexcharts-card) como recursos de panel desde HACS, en versiones compatibles con tu interfaz. Sin ellos, se usan tarjetas nativas y gráficas de estadísticas e historial.
3. Copia [runxin-dashboard.js](../examples/dashboard/runxin-dashboard.js) a `/config/www/runxin-dashboard.js`. Registra `/local/runxin-dashboard.js` como **módulo JavaScript** en **Configuración → Paneles → Recursos**. Si no ves Recursos, activa el modo avanzado en tu perfil. Recarga el navegador.
4. En **Configuración → Paneles → Añadir panel**, elige **Runxin Local** si aparece en **Paneles de la comunidad**. Si no aparece, crea un **panel independiente** y pega [dashboard.yaml](../examples/dashboard/dashboard.yaml) en el editor de configuración en bruto:

   ```yaml
   strategy:
     type: custom:runxin-local
   ```

   Con un solo descalcificador no hace falta configurar nada más. Si hay varios y solo quieres mostrar uno, añade `device_id:` bajo `strategy` con el ID que aparece tras `/config/devices/device/` en la URL del dispositivo. En otro caso, cada descalcificador tiene su pestaña. Cambia el idioma en tu perfil de HA y vuelve a cargar el panel para ver los textos traducidos.

Si habilitas o renombras entidades, recarga la página. Si sigues viendo las tarjetas nativas tras instalar Mushroom o ApexCharts, comprueba que sus recursos JavaScript estén registrados y vuelve a cargar la página. Para actualizar una copia antigua en caché, puedes cambiar la URL del recurso a `/local/runxin-dashboard.js?v=2`. El panel espera brevemente a que se carguen los recursos configurados de Mushroom y ApexCharts. Si un recurso no se carga, usa las tarjetas nativas.

En la primera prueba, comprueba que la vista muestra tu equipo y aparecen las gráficas; pueden estar vacías si aún no hay historial. Si el modelo permite regenerar, puedes comprobar la confirmación y cancelarla. El botón se muestra cuando el equipo está en servicio y, si hay sensor de vacaciones, cuando este indica que están desactivadas.

## Añadir Runxin como pestaña

En el panel existente, abre **Editar panel → ⋮ → Editor de configuración en bruto**. Añade el contenido de [view.yaml](../examples/dashboard/view.yaml) como un elemento nuevo de `views:`, conservando las demás pestañas. Elige un `path` que no esté en uso. Deja `title`, `path` e `icon` al nivel de la pestaña y pon las opciones y los `helpers` bajo `strategy:`. Una pestaña muestra un solo descalcificador: si hay varios, indica `device_id` bajo `strategy` antes de que se muestren los controles.

**Edita esta pestaña desde el editor de configuración en bruto del panel.** Home Assistant genera las tarjetas a partir de `strategy:`. Si cambias y guardas el título, el icono u otras opciones con el lápiz de la pestaña, el editor visual puede eliminar ese bloque. Si la pestaña queda vacía, restaura `strategy:` con tus opciones y `helpers`. Así vuelven las tarjetas con los datos existentes. Las tarjetas generadas no se pueden reordenar individualmente desde el editor visual.

## Gráficas y controles

El resumen muestra la conexión local, los avisos activos y la autonomía estimada. El detalle de la autonomía y el historial están en **Capacidad y consumo**. La programación, el reloj y las duraciones se agrupan en tarjetas; las acciones quedan separadas.

- **Consumo diario** por cambios diarios de las estadísticas del contador, **caudal** de las últimas 12 horas y **capacidad restante** de los últimos siete días. [Recorder](https://www.home-assistant.io/integrations/recorder/) debe incluir las entidades y haber acumulado datos. Las gráficas nativas tienen un estilo y agregación distintos a los de ApexCharts.
- **Autonomía estimada** aparece si el modelo ofrece consumo diario y capacidad restante. Divide la capacidad actual por el consumo medio diario de Recorder, con un máximo de siete días y al menos 24 horas seguidas de estadísticas comparables. No necesita un ayudante. Si falta historial, el consumo medio es cero o no hay lectura de capacidad actual, no muestra un número de días. Es una estimación según el consumo reciente; el controlador puede regenerar antes. La gráfica diaria puede mostrar varios días aunque la autonomía utilice menos horas: la estimación toma el tramo continuo más reciente con estadísticas horarias válidas. La media semanal del controlador es una lectura independiente.
- **Regeneración y reloj** usan los controles de Runxin Local. La regeneración pide confirmación y la integración comprueba el estado antes de enviar la orden. Los controles que el modelo no ofrece se omiten. La falta de una lectura no se muestra como cero.
- **He añadido un saco de 25 kg** aparece si el modelo ofrece el ajuste de sal. Úsalo después de añadir el saco físicamente. Fija en **25 kg** el valor comunicado al controlador. No suma kilos al valor anterior ni mide la sal restante. Los avisos del controlador se muestran por separado.
- **Resina** muestra el volumen configurado y el umbral del recordatorio cuando están disponibles. Ninguno es una medición física ni un recuento de ciclos terminados.

## Notificación de aviso de sal

Copia el [blueprint de aviso](../examples/dashboard/blueprints/runxin-salt-alert.yaml) en `/config/blueprints/automation/runxin_local/` y recarga las automatizaciones. Crea un **Interruptor** (*Toggle*) en **Configuración → Dispositivos y servicios → Ayudantes**. En la automatización, elige la alarma o el recordatorio del controlador y asigna el interruptor en **Toggle that remembers the active warning**. Si sigues las dos señales, usa un interruptor y una automatización para cada una. Si instalaste una versión anterior del blueprint, asigna el interruptor antes de volver a habilitar la automatización.

El aviso se envía una sola vez cuando la señal se mantiene activa durante un minuto. Una comprobación periódica también detecta los avisos que ya estaban activos tras un reinicio o una recarga. El interruptor recuerda el aviso durante los cortes de conexión y se desactiva cuando el controlador vuelve a indicar `off`. Si la señal se apaga y se reactiva sin conexión, Home Assistant no puede distinguir los dos avisos. Los kilos estimados no intervienen.

La acción por defecto crea una notificación en HA. Añade una acción de la **Companion App** en **Additional notification actions** para el aviso al móvil. Desactiva **Keep a notification in Home Assistant** si solo quieres el aviso al móvil. Selecciona tu teléfono y el idioma del texto. Puedes reutilizar estos campos:

```yaml
title: "{{ runxin_alert_title }}"
message: "{{ runxin_alert_message }}"
```

Usa **Ejecutar acciones** para probar la entrega sin simular el aviso ni enviar órdenes al descalcificador. La prueba envía un mensaje sin cambiar el estado del aviso guardado.

## Paquete opcional de mantenimiento

La **sal estimada restante** aparece en **Estado actual**. La estimación puede indicar 10 kg y el controlador puede emitir un aviso al mismo tiempo. El aviso del controlador y la estimación local son datos independientes: el aviso no pone a cero el cálculo.

1. Para **un descalcificador**, instala el [paquete de mantenimiento](../examples/dashboard/runxin-salt-package.yaml) en `/config/packages/runxin_salt.yaml`. Si no tienes [paquetes](https://www.home-assistant.io/docs/configuration/packages/), añade `packages: !include_dir_named packages` bajo `homeassistant:` en `configuration.yaml`. Valida la configuración y reinicia HA.
2. Copia el [blueprint de ciclos observados](../examples/dashboard/blueprints/runxin-observed-regeneration.yaml) a `/config/blueprints/automation/runxin_local/`, recarga las automatizaciones y crea una con el blueprint. Elige **Estado operativo**, `counter.runxin_salt_observed_cycles` y la última fase que hayas **observado** antes de que tu equipo vuelva al servicio. El sondeo o una parada de HA pueden perder transiciones. Si ya tienes un contador fiable, puedes adaptar las referencias del paquete; evita dos automatizaciones que incrementen el mismo contador. No elijas **Pausa 2**: también puede acabar al salir del modo vacaciones. Si la habías configurado con una versión anterior, edita la automatización y elige una fase final verificada antes de reanudar el recuento.
3. Usa [dashboard-with-maintenance.yaml](../examples/dashboard/dashboard-with-maintenance.yaml) o añade `maintenance_package: true` bajo `strategy:`. Para la sal solamente, usa `salt_package: true`. Si tienes varios equipos, indica también el `device_id` del que usa este paquete. Si has renombrado sus entidades, usa la configuración `helpers`.
4. En **Sal**, indica el consumo nominal por regeneración y los kilos estimados que hay ahora. Pulsa **Corregir estimación de sal** para guardar esos datos y el recuento actual como referencia. Puedes repetirlo tras revisar o cargar sal. La corrección no reinicia el contador ni cambia el controlador. La dosis nueva se aplica al guardar otra referencia.
5. Para el seguimiento de resina, habilita la entidad de diagnóstico **Umbral de regeneraciones para mantenimiento de resina**, si está disponible. En **Resina y mantenimiento**, indica cuántos ciclos estimas que ya ha hecho la resina actual y pulsa **Guardar estimación de resina**. Si no tienes una estimación inicial, déjala sin calibrar. Cuando sustituyas físicamente la resina, guarda cero. Solo se actualiza la referencia local de resina y se conservan la referencia de sal y el contador compartido.

Las dos estimaciones usan los mismos ciclos observados. Si el umbral es positivo, el panel muestra los ciclos y el porcentaje que faltan hasta el recordatorio. Sin un umbral válido, solo muestra los ciclos estimados que ya se han hecho. No mide el estado de la resina.

<a href="assets/dashboard/maintenance-resin.webp"><img src="assets/dashboard/maintenance-resin.webp" width="280" alt="Tarjeta de resina con el volumen, el umbral del aviso y el porcentaje y los ciclos estimados que quedan"></a>

Ejemplo con ayudantes existentes: volumen de resina, umbral del recordatorio y porcentaje y ciclos estimados que faltan hasta el aviso.

Si el contador compartido baja mientras Home Assistant está en marcha, el paquete invalida las dos referencias. Las estimaciones quedan sin datos hasta que guardes referencias nuevas de sal y resina, aunque el contador vuelva a subir.

Si ya has probado el paquete de sal, sustituye el archivo existente y reinicia Home Assistant. Conserva las entidades y la automatización. Cambia la opción del panel a `maintenance_package: true` para añadir la resina.

**He añadido un saco de 25 kg** comunica la cantidad al controlador por separado. El paquete no presupone que añadir un saco aumente la estimación exacta en 25 kg. Si ya usas una estimación propia, puedes vincular `salt_stock` y, opcionalmente, `salt_corrected_kg` y `correct_salt`.

## Estimaciones opcionales del hogar

Si ya tienes una media móvil, un historial de regeneraciones o tus propias estimaciones de sal y resina, conserva los ayudantes. El panel puede mostrarlos en lugar de la estimación correspondiente. Asigna los scripts locales de forma explícita.

Si ya dispones de ellos, copia [dashboard-with-helpers.yaml](../examples/dashboard/dashboard-with-helpers.yaml) y sustituye o elimina los IDs de ejemplo de los **ayudantes**. Las entidades Runxin siguen detectándose solas. Con varios dispositivos, indica `device_id` o usa `helpers_by_device: { ID_DISPOSITIVO: { … } }`. El bloque compartido `helpers` solo se aplica si hay un dispositivo seleccionado o detectado.

| Función | Requisitos |
|---|---|
| Media y autonomía | `water_7_days`: sustituye el cálculo automático de Recorder. Usa un sensor de estadísticas de siete días con volumen consumido, en la misma unidad que la capacidad restante, y el atributo `age_coverage_ratio`. |
| Regeneraciones conocidas | `known_regenerations`: ciclos observados más cualquier ajuste histórico. Opcionalmente `tracked_regenerations`, `previous_regenerations` y `last_regeneration`. Cuenta ciclos observados, no pulsaciones. Puede perder ciclos si HA está apagado. El acceso para registrar un ciclo anterior solo cambia el ayudante local. |
| Estimación de sal | `salt_initialized` y `salt_stock`. Opcionalmente `salt_used`, `salt_per_cycle` y `salt_cycles`. Calibra según la sal física y el consumo de tu controlador; no hay una dosis universal. |
| Calibración | Indicador de estimación inicializada, `salt_calibration_kg`, `salt_calibration_cycles` y `calibrate_salt`. El script debe actualizar **solo los ayudantes locales**. |
| Saco de 25 kg con seguimiento | `register_salt_bag` sustituye la escritura directa si lo configuras. Debe corresponder al mismo dispositivo: comunicar 25 kg una vez, verificar el resultado y actualizar el seguimiento local solo si se confirma la escritura. |
| Progreso estimado de la resina | `resin_life` y `resin_remaining`: estimaciones hasta el umbral configurado, derivadas de ciclos observados comparables. El umbral nativo no garantiza la vida útil real. |

Si ya tienes un sensor de autonomía calculada, asígnalo a `autonomy_days` (estado numérico en días) y, opcionalmente, asigna `water_daily_average`. Tiene prioridad sobre `water_7_days`. Si una estimación propia no está disponible, se muestra sin datos. Si ya tienes un ayudante para el umbral de resina, asígnalo a `resin_threshold`.

Para probar el panel nuevo en paralelo, pega la asignación de ayudantes en otro panel y conserva el anterior, tus ayudantes y automatizaciones. Si ya haces seguimiento de sal o regeneraciones, no necesitas el paquete opcional ni otro contador. Si el script de recarga `register_salt_bag` no está disponible o falta asignarlo al dispositivo, se muestra un aviso y no se ofrece la escritura directa.

Consulta la [guía de uso](usage.es.md) para el significado de las lecturas y los controles por modelo.
