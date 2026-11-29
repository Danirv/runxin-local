# Dashboard de Runxin Local

[English](dashboard.md) | [Català](dashboard.ca.md) | [Español](dashboard.es.md) · [Documentació](index.md)

Aquest dashboard opcional crea una vista per descalcificador configurat. Troba les entitats al registre de Home Assistant encara que s’hagin reanomenat, sense copiar cap ID de l’aparell. Segueix l’idioma del perfil de HA (català, castellà i anglès; anglès per a la resta) i mostra les unitats reals de les entitats.

## Què hi veuràs

Si tens **un sol descalcificador**, comença pel dashboard base: troba l’aparell sense haver d’introduir cap ID.

| Configuració | Què mostra |
| --- | --- |
| **Dashboard bàsic (sense helpers)** | Estat actual, connexió local, avisos del dispositiu i els gràfics disponibles de capacitat, consum i cabal. L’autonomia estimada apareix si el model dona les lectures necessàries i hi ha prou historial. |
| **Amb el seguiment de manteniment** | Tot el que mostra el dashboard bàsic, més la sal estimada restant a dalt i els cicles que falten fins a l’avís de resina del controlador. Instal·la i calibra el [paquet de manteniment](#paquet-opcional-de-manteniment) o [reutilitza els teus helpers](#estimacions-opcionals-de-casa). Les estimacions de sal i resina no són lectures físiques. |

Mushroom i ApexCharts canvien la presentació en totes dues configuracions. Sense aquests complements, el dashboard fa servir targetes i gràfics natius. Els [avisos al mòbil](#notificació-davís-de-sal) es configuren a part i poden funcionar sense el dashboard.

Captures al mòbil d’un Ypsilon G6 amb Mushroom i ApexCharts activats en totes dues configuracions. La vista amb seguiment fa servir helpers existents. Les targetes disponibles depenen del model.

| Dashboard bàsic | Amb el seguiment de manteniment |
| --- | --- |
| <a href="assets/dashboard/basic.webp"><img src="assets/dashboard/basic.webp" width="280" alt="Dashboard bàsic amb l’estat de funcionament, la connexió local, l’autonomia estimada i el gràfic de capacitat restant"></a> | <a href="assets/dashboard/maintenance-overview.webp"><img src="assets/dashboard/maintenance-overview.webp" width="280" alt="Dashboard amb la sal estimada restant just sota l’estat actual"></a> |

## Instal·lació

1. Configura [Runxin Local](installation.ca.md) a Home Assistant 2026.10.0 o posterior i comprova que hi ha lectures. Activa les entitats de diagnòstic del dispositiu si vols veure els temporitzadors de fase, la desviació del rellotge o el manteniment.
2. Per obtenir el disseny complet, instal·la [Mushroom](https://github.com/piitaya/lovelace-mushroom) i [ApexCharts Card](https://github.com/RomRider/apexcharts-card) a HACS com a recursos de dashboard, en versions compatibles amb el teu frontend. Sense aquests recursos, el dashboard fa servir targetes natives, un gràfic d’estadístiques i gràfics d’historial.
3. Copia [runxin-dashboard.js](../examples/dashboard/runxin-dashboard.js) a `/config/www/runxin-dashboard.js`. Registra `/local/runxin-dashboard.js` com a **mòdul JavaScript** a **Configuració → Dashboards → Recursos**. Si no hi veus Recursos, activa el mode avançat al teu perfil. Recarrega el navegador.
4. A **Configuració → Dashboards → Afegeix un dashboard**, tria **Runxin Local** si apareix a **Dashboards de la comunitat**. Si no apareix, crea un **dashboard separat** i enganxa [dashboard.yaml](../examples/dashboard/dashboard.yaml) a l’editor de configuració en brut:

   ```yaml
   strategy:
     type: custom:runxin-local
   ```

   Amb un sol descalcificador no cal posar-hi res més. Si en tens diversos i en vols mostrar només un, posa `device_id:` sota `strategy`, amb l’ID que surt després de `/config/devices/device/` a l’URL del dispositiu. Altrament cada descalcificador té una pestanya. Per canviar l’idioma, fes-ho al perfil de HA i recarrega el dashboard.

Si actives o reanomenes entitats, recarrega la pàgina. Si després d’instal·lar Mushroom o ApexCharts encara veus targetes natives, comprova que els recursos JavaScript estiguin registrats i torna a carregar la pàgina. Per renovar una còpia antiga a la memòria cau, pots canviar l’URL del recurs a `/local/runxin-dashboard.js?v=2`. El dashboard espera breument els recursos configurats de Mushroom i ApexCharts. Si un recurs no es carrega, fa servir les targetes natives.

En una primera prova, comprova que la vista mostra el teu equip i que apareixen els gràfics; poden estar buits si encara no hi ha historial. Si el model permet regenerar, pots comprovar la confirmació i cancel·lar-la. El botó es mostra quan l’equip està en servei i, si hi ha sensor de vacances, quan vacances està desactivat.

## Afegir Runxin com a pestanya

Al panell existent, obre **Edita el dashboard → ⋮ → Editor de configuració en brut**. Afegeix el contingut de [view.yaml](../examples/dashboard/view.yaml) com un element nou de `views:`, mantenint la resta de pestanyes. Tria un `path` que no estigui en ús. Mantén `title`, `path` i `icon` al nivell de la pestanya; les opcions i els `helpers` van sota `strategy:`. Una pestanya mostra un sol descalcificador: si n’hi ha diversos, indica `device_id` sota `strategy` abans que es mostrin els controls.

**Edita aquesta pestanya des de l’editor de configuració en brut del dashboard.** Home Assistant genera les targetes a partir de `strategy:`. Si canvies i deses el títol, la icona o altres opcions amb el llapis de la pestanya, l’editor visual pot eliminar aquest bloc. Si la pestanya queda buida, torna a posar-hi `strategy:` amb les teves opcions i `helpers`. Això recupera les targetes amb les dades existents. Les targetes generades no es poden reordenar individualment des de l’editor visual.

## Gràfics i controls

El resum mostra la connexió local, els avisos actius i l’autonomia estimada. El detall de l’autonomia i l’historial són a **Capacitat i consum**. La programació, el rellotge i les durades s’agrupen en targetes; les accions queden separades.

- **Consum diari** per canvis diaris de les estadístiques del comptador, **cabal** de les últimes 12 hores i **capacitat restant** dels últims set dies. Cal que [Recorder](https://www.home-assistant.io/integrations/recorder/) enregistri les entitats i hagi tingut temps de recollir dades. Els gràfics natius tenen un estil i una agregació diferents dels d’ApexCharts.
- **Autonomia estimada** apareix si el model dona lectures de consum diari i de capacitat restant. Divideix la capacitat actual pel consum diari mitjà de Recorder, amb un màxim de set dies i un mínim de 24 hores seguides d’estadístiques comparables. No cal cap helper. Si no hi ha prou historial, el consum mitjà és zero o la capacitat actual no està disponible, no mostra cap nombre de dies. És una estimació segons el consum recent; el controlador pot regenerar abans. El gràfic diari pot mostrar diversos dies encara que l’autonomia faci servir menys hores: l’estimació pren el tram continu més recent amb estadístiques horàries vàlides. La mitjana setmanal del controlador és una lectura independent.
- **Regeneració i rellotge** utilitzen els controls de Runxin Local. La regeneració demana confirmació i la integració valida l’estat abans d’enviar l’ordre. Si el model no ofereix un control, no es mostra. Les lectures absents no es converteixen en zero.
- **He afegit un sac de 25 kg** apareix si el model exposa l’ajust de sal. Prem-lo després d’afegir el sac físicament: fixa a **25 kg** el valor comunicat al controlador. No suma quilos al valor anterior ni mesura la sal restant. Els avisos del controlador es mostren a banda.
- **Resina** mostra el volum configurat i el llindar del recordatori si estan disponibles. Cap dels dos és una mesura física ni un recompte de cicles completats.

## Notificació d’avís de sal

Copia el [blueprint d’avís](../examples/dashboard/blueprints/runxin-salt-alert.yaml) a `/config/blueprints/automation/runxin_local/` i recarrega les automatitzacions. A **Configuració → Dispositius i serveis → Helpers**, crea un **Commutador** (*Toggle*). A l’automatització, tria l’alarma o el recordatori del controlador i assigna aquest commutador a **Toggle that remembers the active warning**. Si segueixes els dos senyals, fes servir un commutador i una automatització per a cadascun. Si havies instal·lat la versió anterior del blueprint, assigna el commutador abans de tornar a activar l’automatització.

L’avís s’envia un sol cop quan el senyal es manté actiu durant un minut. Una comprovació periòdica també detecta els avisos que ja eren actius després d’un reinici o una recàrrega. El commutador recorda l’avís durant els talls de connexió i es desactiva quan el controlador torna a indicar `off`. Si el senyal s’apaga i es reactiva sense connexió, Home Assistant no pot distingir els dos avisos. Els quilos estimats no intervenen.

Per defecte crea una notificació dins de HA. Per rebre-la al telèfon, afegeix una acció de la **Companion App** a **Additional notification actions**. Si només vols l’avís al mòbil, desactiva **Keep a notification in Home Assistant**. Pots aprofitar aquests camps al missatge de l’acció:

```yaml
title: "{{ runxin_alert_title }}"
message: "{{ runxin_alert_message }}"
```

Configura el destinatari i posa els textos en l’idioma que vulguis. Prova-ho amb **Executar accions** a l’automatització; no cal simular una falta de sal ni enviar cap ordre al descalcificador. La prova envia un missatge sense canviar l’estat de l’avís desat.

## Paquet opcional de manteniment

L’**estimació de sal restant** apareix a **Estat actual**, just sota el resum. Un avís natiu del controlador i una estimació de 10 kg es poden donar alhora: el primer és un senyal del controlador (recordatori o alarma, segons l’entitat); la segona és una estimació de l’estoc físic. L’avís no posa l’estimació a zero.

1. Per a **un descalcificador**, instal·la el [paquet de manteniment](../examples/dashboard/runxin-salt-package.yaml) a HA. Si no fas servir [paquets](https://www.home-assistant.io/docs/configuration/packages/), afegeix `packages: !include_dir_named packages` dins el bloc `homeassistant:` de `configuration.yaml`. Desa el fitxer a `/config/packages/runxin_salt.yaml`, valida la configuració i reinicia HA.
2. Afegeix el [blueprint de regeneracions observades](../examples/dashboard/blueprints/runxin-observed-regeneration.yaml) a `/config/blueprints/automation/runxin_local/`. Recarrega les automatitzacions, crea’n una amb el blueprint i tria l’entitat **Estat operatiu**, el comptador `counter.runxin_salt_observed_cycles` i l’última fase que hagis **observat** abans que el teu equip torni a servei. El comptador registra aquesta transició; si HA no l’arriba a llegir o està aturat, pot perdre el cicle. Si ja tens un comptador fiable, pots adaptar les referències del paquet i reutilitzar-lo; evita dos comptadors o dues automatitzacions que incrementin el mateix recompte. No seleccionis **Pausa 2**: també pot acabar en sortir del mode de vacances. Si l’havies configurat amb una versió anterior, edita l’automatització i tria una fase final verificada abans de reprendre el recompte.
3. Fes servir [dashboard-with-maintenance.yaml](../examples/dashboard/dashboard-with-maintenance.yaml) o afegeix `maintenance_package: true` sota `strategy:`. Per a la sal sola, fes servir `salt_package: true`. Si tens més d’un descalcificador, indica també el `device_id` del descalcificador que estàs associant. El dashboard troba els helpers del paquet amb els IDs de sèrie; si els has reanomenat, usa el bloc `helpers` de l’exemple.
4. A **Sal**, indica el consum nominal **per regeneració** del teu equip i els quilos que calcules que hi ha ara. Prem **Corregir estimació de sal**. Pots repetir aquest pas quan miris el dipòsit o afegeixis sal. Això desa els quilos, la dosi i el recompte actuals com a referència; no reinicia el comptador ni modifica el controlador. Els canvis de dosi s’apliquen en desar una nova referència.
5. Per fer el seguiment de resina, activa l’entitat de diagnòstic **Llindar de regeneracions per manteniment de resina**, si està disponible. A **Resina i manteniment**, indica quants cicles estimes que ja ha fet la resina actual i prem **Desar estimació de resina**. Si no tens una estimació inicial, deixa-ho sense calibrar. Quan canviïs físicament la resina, desa zero. Això només actualitza la referència local de resina; conserva la referència de sal i el comptador compartit.

Totes dues estimacions fan servir els mateixos cicles observats. Si el llindar és positiu, el dashboard mostra els cicles i el percentatge que falten fins al recordatori. Sense un llindar vàlid, només mostra els cicles estimats que ja s’han fet. El càlcul no mesura l’estat de la resina.

<a href="assets/dashboard/maintenance-resin.webp"><img src="assets/dashboard/maintenance-resin.webp" width="280" alt="Targeta de resina amb el volum, el llindar de l’avís i els cicles i el percentatge estimats que queden"></a>

Exemple amb helpers existents: volum de resina, llindar del recordatori, i percentatge i cicles estimats que falten fins a l’avís.

Si el comptador compartit baixa mentre Home Assistant funciona, el paquet invalida les dues referències. Les estimacions queden indisponibles fins que desis referències noves per a la sal i la resina, encara que el comptador torni a pujar.

Si ja havies provat el paquet de sal, substitueix el fitxer existent i reinicia Home Assistant. Conserva les entitats i l’automatització que ja tens. Canvia l’opció del dashboard a `maintenance_package: true` per afegir la resina.

El botó **He afegit un sac de 25 kg** i la correcció local són accions diferents. El paquet no assumeix que carregar 25 kg faci pujar l’estoc estimat exactament 25 kg. Si ja fas servir el teu propi model de sal, no cal instal·lar el paquet: associa `salt_stock` perquè surti a dalt, i opcionalment `salt_corrected_kg` i `correct_salt` per al teu ajust local.

## Estimacions opcionals de casa

Si ja tens una mitjana mòbil, un historial de regeneracions o les teves estimacions de sal i resina, conserva els helpers. El dashboard els pot mostrar en lloc de l’estimació corresponent. Indica de manera explícita els scripts locals que vulguis utilitzar.

Si ja els tens, copia [dashboard-with-helpers.yaml](../examples/dashboard/dashboard-with-helpers.yaml) i substitueix o elimina els IDs d’exemple dels **helpers**. Les entitats Runxin es detecten igualment soles. Per a més d’un aparell, indica `device_id` o utilitza `helpers_by_device: { ID_DISPOSITIU: { … } }`. El bloc compartit `helpers` només s’aplica quan hi ha un aparell detectat o seleccionat.

| Funció | Requisits |
|---|---|
| Mitjana i autonomia | `water_7_days`: substitueix el càlcul automàtic de Recorder. Ha de ser un sensor d’estadístiques de set dies amb volum consumit, en la mateixa unitat que la capacitat restant, i amb l’atribut `age_coverage_ratio`. |
| Regeneracions conegudes | `known_regenerations`: suma de regeneracions observades i qualsevol ajust històric. Opcionalment `tracked_regenerations`, `previous_regenerations` i `last_regeneration`. Compta cicles observats, no pulsacions. Pot perdre cicles si HA està aturat. L’accés per registrar un cicle anterior només modifica el helper. |
| Estimació de sal | `salt_initialized` i `salt_stock`. Opcionalment `salt_used`, `salt_per_cycle` i `salt_cycles`. Ajusta-ho a l’estoc físic i al consum del teu controlador; no hi ha una dosi universal. |
| Calibratge | Indicador d’estimació inicialitzada, `salt_calibration_kg`, `salt_calibration_cycles` i `calibrate_salt`. L’script ha d’actualitzar **només els helpers locals**. |
| Sac de 25 kg amb seguiment | `register_salt_bag` substitueix l’escriptura directa si el configures. Ha de correspondre al mateix aparell: comunicar 25 kg una vegada, comprovar el resultat i actualitzar el seguiment local només si l’escriptura s’ha confirmat. |
| Progrés estimat de resina | `resin_life` i `resin_remaining`: estimacions fins al llindar configurat, derivades de cicles observats comparables. El llindar natiu no garanteix la vida útil real. |

Si ja tens un sensor d’autonomia calculada, assigna’l a `autonomy_days` (valor numèric en dies) i, opcionalment, assigna `water_daily_average`. Té prioritat sobre `water_7_days`. Una estimació pròpia temporalment indisponible es mostra sense dades. Si ja tens un helper per al llindar de resina, assigna’l a `resin_threshold`.

Per provar el panell nou en paral·lel, enganxa l’assignació de helpers en un dashboard separat i conserva el dashboard anterior, els helpers i les automatitzacions. Si ja fas seguiment de sal o regeneracions, no cal activar el paquet opcional ni crear un altre comptador. Si l’script de càrrega `register_salt_bag` no està disponible o falta assignar-lo al dispositiu, el panell ho indica i no ofereix l’escriptura directa.

Consulta la [guia d’ús](usage.ca.md) per al significat de les lectures i els controls de cada model.
