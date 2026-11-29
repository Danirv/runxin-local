# Dashboard de Runxin Local

[English](dashboard.md) | [Català](dashboard.ca.md) | [Español](dashboard.es.md) · [Documentació](index.md)

Aquest dashboard opcional crea una vista per descalcificador configurat. Troba les entitats al registre de Home Assistant encara que s’hagin reanomenat, sense copiar cap ID de l’aparell. Segueix l’idioma del perfil de HA (català, castellà i anglès; anglès per a la resta) i mostra les unitats reals de les entitats.

## Instal·lació

1. Configura [Runxin Local](installation.ca.md) a Home Assistant 2026.10.0 o posterior i comprova que hi ha lectures. Activa les entitats de diagnòstic del dispositiu si vols veure els temporitzadors de fase, la desviació del rellotge o el manteniment.
2. Per obtenir el disseny complet, instal·la [Mushroom](https://github.com/piitaya/lovelace-mushroom) i [ApexCharts Card](https://github.com/RomRider/apexcharts-card) a HACS com a recursos de dashboard, en versions compatibles amb el teu frontend. Sense aquests recursos, el dashboard fa servir targetes natives, un gràfic d’estadístiques i gràfics d’historial.
3. Copia [runxin-dashboard.js](../examples/dashboard/runxin-dashboard.js) a `/config/www/runxin-dashboard.js`. Registra `/local/runxin-dashboard.js` com a **mòdul JavaScript** a **Configuració → Dashboards → Recursos**. Si no hi veus Recursos, activa el mode avançat al teu perfil. Recarrega el navegador.
4. Crea un **dashboard separat** i enganxa [dashboard.yaml](../examples/dashboard/dashboard.yaml) a l’editor de configuració en brut:

   ```yaml
   strategy:
     type: custom:runxin-local
   ```

   Si en vols mostrar només un, posa `device_id:` sota `strategy`, amb l’ID que surt després de `/config/devices/device/` a l’URL del dispositiu. Altrament cada descalcificador té una pestanya. Per canviar l’idioma, fes-ho al perfil de HA i recarrega el dashboard.

Si actives o reanomenes entitats, recarrega la pàgina. Si després d’instal·lar Mushroom o ApexCharts encara veus targetes natives, comprova que els recursos JavaScript estiguin registrats i torna a carregar la pàgina. Per renovar una còpia antiga a la memòria cau, pots canviar l’URL del recurs a `/local/runxin-dashboard.js?v=2`.

## Gràfics i controls

- **Consum diari** per canvis diaris de les estadístiques del comptador, **cabal** de les últimes 12 hores i **capacitat restant** dels últims set dies. Cal que [Recorder](https://www.home-assistant.io/integrations/recorder/) enregistri les entitats i hagi tingut temps de recollir dades. Els gràfics natius tenen un estil i una agregació diferents dels d’ApexCharts.
- **Regeneració i rellotge** utilitzen els controls de Runxin Local. La regeneració demana confirmació i la integració valida l’estat abans d’enviar l’ordre. Si el model no ofereix un control, no es mostra. Les lectures absents no es converteixen en zero.
- **He afegit un sac de 25 kg** apareix si el model exposa l’ajust de sal. Prem-lo després d’afegir el sac físicament: fixa a **25 kg** el valor comunicat al controlador. No suma quilos al valor anterior ni mesura la sal restant. Els avisos del controlador es mostren a banda.
- **Resina** mostra el volum configurat i el llindar del recordatori si estan disponibles. Cap dels dos és una mesura física ni un recompte de cicles completats.

## Estimacions opcionals de casa

La mitjana mòbil, l’autonomia, les regeneracions observades i les estimacions de sal i resina requereixen els teus helpers i automatitzacions. El dashboard no els crea ni endevina quins scripts ha d’executar.

Si ja els tens, copia [dashboard-with-helpers.yaml](../examples/dashboard/dashboard-with-helpers.yaml) i substitueix o elimina els IDs d’exemple dels **helpers**. Les entitats Runxin es detecten igualment soles. Per a més d’un aparell, indica `device_id` o utilitza `helpers_by_device: { ID_DISPOSITIU: { … } }`. El bloc compartit `helpers` només s’aplica quan hi ha un aparell detectat o seleccionat.

| Funció | Requisits |
|---|---|
| Mitjana i autonomia | `water_7_days`: sensor d’estadístiques de set dies amb volum consumit i atribut `age_coverage_ratio`. Mateixa unitat que la capacitat restant. La targeta Mushroom espera almenys un dia comparable i calcula la capacitat restant dividida pel consum diari mitjà. |
| Regeneracions conegudes | `known_regenerations`: suma de regeneracions observades i qualsevol ajust històric. Opcionalment `tracked_regenerations`, `previous_regenerations` i `last_regeneration`. Compta cicles observats, no pulsacions. Pot perdre cicles si HA està aturat. L’accés per registrar un cicle anterior només modifica el helper. |
| Estimació de sal | `salt_initialized` i `salt_stock`. Opcionalment `salt_used`, `salt_per_cycle` i `salt_cycles`. Ajusta-ho a l’estoc físic i al consum del teu controlador; no hi ha una dosi universal. |
| Calibratge | Indicador d’estimació inicialitzada, `salt_calibration_kg`, `salt_calibration_cycles` i `calibrate_salt`. L’script ha d’actualitzar **només els helpers locals**. |
| Sac de 25 kg amb seguiment | `register_salt_bag` substitueix l’escriptura directa si el configures. Ha de correspondre al mateix aparell: comunicar 25 kg una vegada, comprovar el resultat i actualitzar el seguiment local només si l’escriptura s’ha confirmat. |
| Progrés estimat de resina | `resin_life` i `resin_remaining`: estimacions fins al llindar configurat, derivades de cicles observats comparables. El llindar natiu no garanteix la vida útil real. |

Consulta la [guia d’ús](usage.ca.md) per al significat de les lectures i els controls de cada model.
