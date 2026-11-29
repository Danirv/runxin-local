/* Optional Lovelace strategy for Runxin Local. Apache-2.0. */

const DOMAIN = "ypsilon_local";
const TYPE = "runxin-local";
const ICON = "mdi:water-circle";
const ESTIMATE_CARD = "runxin-local-estimate-card";
const HOUR = 3600000;
const HISTORY_HOURS = 7 * 24;
const LOCALES = {
  en: {
    title: "Water softener", now: "Current status", water: "Capacity and consumption",
    regen: "Regeneration", salt: "Salt", maintenance: "Resin and maintenance", system: "System",
    calibrate: "Salt calibration", none: "No matching Runxin Local device found.",
    selectDevice: "More than one Runxin Local device was found. Add device_id under strategy to choose the softener for this view.",
    noData: "No data", flow: "Flow", today: "Consumption today", remaining: "Remaining capacity",
    waterChart: "Daily consumption · last 7 days", flowChart: "Flow · last 12 hours",
    capacityChart: "Remaining capacity · last 7 days",
    localError: "Local communication problem", alerts: "Active alerts",
    localShort: "Local OK", clearShort: "No alerts", controllerSettings: "Regeneration program",
    currentTime: "Current time", homeEstimate: "Existing household estimate", resinStatus: "Resin status",
    saltScriptMissing: "The configured salt refill script is unavailable. Check its entity ID and device assignment.",
    force: "Start regeneration", forceDesc: "Request a complete regeneration cycle",
    forceConfirm: "This moves the valve and uses water and salt. Start regeneration?",
    sync: "Sync clock", syncDesc: "Copy the current time from Home Assistant",
    clock: "Clock", drift: "Clock drift", phase: "Current phase", timeLeft: "Time remaining",
    duration: "Cycle durations", washSlow: "Slow rinse", added: "Salt reported to the controller",
    bag: "I added a 25 kg bag", bagDesc: "Report 25 kg to the controller",
    bagConfirm: "Only continue if you physically added salt. This sets the controller's value to 25 kg; it does not add 25 kg to its previous value.",
    trackedBag: "Report 25 kg and update the local salt estimate",
    trackedConfirm: "Only continue if you physically added salt. The configured script will report 25 kg and update the local salt records.",
    confirm: "Continue", cancel: "Cancel", waterAverage: "Rolling daily average",
    autonomy: "Estimated autonomy", day: "day", days: "days", insufficient: "Not enough comparable history",
    hoursObserved: "History used", noConsumption: "No water use recorded in this period",
    known: "Known regenerations", tracked: "Tracked", prior: "Before tracking", last: "Last",
    initialRegen: "Record an earlier regeneration", initialRegenDesc: "Set the historical offset to one",
    initialRegenConfirm: "Record one previously observed cycle in Home Assistant? No command is sent to the softener.",
    saltStock: "Estimated salt remaining", notCalibrated: "Salt estimate needs calibration",
    saltUsed: "Estimated salt used", saltDose: "Nominal salt per cycle",
    sinceSalt: "Regenerations since last refill", stockInput: "Estimated salt currently in the tank",
    applyCalibration: "Apply salt calibration", calibrationConfirm: "Initialize the local estimate with the entered values?",
    correctSalt: "Correct salt estimate", correctionConfirm: "Use the entered kilograms as the new local estimate? This does not reset the cycle count or send a command to the softener.",
    resinLife: "Estimated progress to the resin reminder", resinRemaining: "Regenerations to resin reminder",
    resinCycles: "Estimated cycles since resin was replaced", resinLeft: "Estimated percentage left to the reminder",
    resinBaseline: "Estimated cycles on the current resin", correctResin: "Save resin estimate",
    resinNeedsCalibration: "Set an estimate of the cycles already run on this resin.",
    resinConfirm: "Save this local estimate? Enter zero only for newly replaced resin. No settings or counters are changed on the softener.",
    resinNoThreshold: "No usable resin reminder threshold reported.",
    resinTarget: "Resin threshold", configured: "Controller settings",
    vacation: "Vacation", weeklyAverage: "Weekly average from the controller",
    regenerationMode: "Regeneration mode", workPattern: "Work pattern", cycleStart: "Start time",
    referenceSchedule: "Reference start time", washStart: "Wash start time", interval: "Max. interval",
    resinVolume: "Resin volume", filterInterval: "Filter interval", lastSync: "Last reading",
    localConnection: "Local link", pollingMode: "Polling mode", scan: "Poll interval", failed: "Failed polls",
    hardness: "Hardness", continuousFlow: "Max. flow time", cutoffFlow: "Flow cutoff",
    alarmLabels: ["Valve closed", "Clock fault", "Memory fault", "Multiple valve positions",
      "No valve position", "Low salt alarm", "Salt reminder", "Replace resin", "Filter maintenance"],
    needed: "Install Mushroom for the summaries and ApexCharts Card for the enhanced graphs. Native cards are used when those resources are not loaded.",
    stations: ["In service", "Backwash", "Brine draw / slow rinse", "Brine refill", "Fast rinse", "Valve closed", "Salt dissolving", "Pause 1", "Pause 2"],
  },
  ca: {
    title: "Descalcificador", now: "Estat actual", water: "Capacitat i consum",
    regen: "Regeneració", salt: "Sal", maintenance: "Resina i manteniment", system: "Estat del sistema",
    calibrate: "Calibratge de sal", none: "No s’ha trobat cap dispositiu Runxin Local que coincideixi.",
    selectDevice: "S’ha trobat més d’un dispositiu Runxin Local. Afegeix device_id sota strategy per triar el descalcificador d’aquesta vista.",
    noData: "Sense dades", flow: "Cabal", today: "Consum avui", remaining: "Capacitat restant",
    waterChart: "Consum diari · últims 7 dies", flowChart: "Cabal · últimes 12 hores",
    capacityChart: "Capacitat restant · últims 7 dies",
    localError: "Problema de comunicació local", alerts: "Avisos actius",
    localShort: "Local OK", clearShort: "Sense avisos", controllerSettings: "Programació del cicle",
    currentTime: "Hora actual", homeEstimate: "Estimació del seguiment propi", resinStatus: "Estat de la resina",
    saltScriptMissing: "L’script de càrrega de sal no està disponible. Revisa l’ID de l’entitat i el dispositiu assignat.",
    force: "Forçar regeneració", forceDesc: "Demanar l’inici d’un cicle complet",
    forceConfirm: "Aquesta acció mou la vàlvula i consumeix aigua i sal. Vols iniciar la regeneració?",
    sync: "Sincronitzar rellotge", syncDesc: "Copiar l’hora actual de Home Assistant",
    clock: "Rellotge", drift: "Desviació", phase: "Fase actual", timeLeft: "Temps restant",
    duration: "Durades del cicle", washSlow: "Rentat lent", added: "Sal comunicada al controlador",
    bag: "He afegit un sac de 25 kg", bagDesc: "Comunicar 25 kg al controlador",
    bagConfirm: "Continua si has afegit sal físicament. Això fixa el valor del controlador a 25 kg; no suma 25 kg al valor anterior.",
    trackedBag: "Comunicar 25 kg i actualitzar l’estimació local de sal",
    trackedConfirm: "Continua si has afegit sal físicament. L’script configurat comunicarà 25 kg i actualitzarà el registre local de sal.",
    confirm: "Continuar", cancel: "Cancel·lar", waterAverage: "Mitjana mòbil diària",
    autonomy: "Autonomia estimada", day: "dia", days: "dies", insufficient: "Encara no hi ha prou historial comparable",
    hoursObserved: "Historial utilitzat", noConsumption: "No consta consum d’aigua en aquest període",
    known: "Regeneracions conegudes", tracked: "Detectades", prior: "Anteriors al comptador", last: "Última",
    initialRegen: "Registrar una regeneració anterior", initialRegenDesc: "Fixar el recompte històric a una",
    initialRegenConfirm: "Registrar un cicle observat anteriorment a Home Assistant? No s’enviarà cap ordre al descalcificador.",
    saltStock: "Sal estimada restant", notCalibrated: "L’estimació de sal necessita calibratge",
    saltUsed: "Sal gastada estimada", saltDose: "Sal nominal per cicle",
    sinceSalt: "Regeneracions des de l’última càrrega", stockInput: "Sal que estimes que queda ara al dipòsit",
    applyCalibration: "Aplicar calibratge de sal", calibrationConfirm: "Inicialitzar l’estimació local amb els valors introduïts?",
    correctSalt: "Corregir estimació de sal", correctionConfirm: "Fer servir els quilos introduïts com a nova estimació local? Es conserva el comptador de cicles i no s’envia cap ordre al descalcificador.",
    resinLife: "Progrés estimat fins al recordatori de resina", resinRemaining: "Regeneracions fins al recordatori de resina",
    resinCycles: "Cicles estimats des del canvi de resina", resinLeft: "Percentatge estimat que falta fins al recordatori",
    resinBaseline: "Cicles estimats acumulats amb la resina actual", correctResin: "Desar estimació de resina",
    resinNeedsCalibration: "Introdueix una estimació dels cicles que ja s’han fet amb aquesta resina.",
    resinConfirm: "Vols desar aquesta estimació local? Introdueix zero només si acabes de canviar la resina. No es modifica cap ajust ni comptador del descalcificador.",
    resinNoThreshold: "El controlador no informa d’un llindar de resina vàlid.",
    resinTarget: "Llindar de resina", configured: "Ajustos del controlador",
    vacation: "Vacances", weeklyAverage: "Mitjana setmanal del controlador",
    regenerationMode: "Mode de regeneració", workPattern: "Patró de treball", cycleStart: "Hora del cicle",
    referenceSchedule: "Hora de referència", washStart: "Inici del rentat", interval: "Interval màx.",
    resinVolume: "Vol. de resina", filterInterval: "Interval del filtre", lastSync: "Darrera lectura",
    localConnection: "Connexió local", pollingMode: "Mode de lectura", scan: "Interval de lectura", failed: "Errors de lectura",
    hardness: "Duresa", continuousFlow: "Temps màx. de flux", cutoffFlow: "Cabal de tall",
    alarmLabels: ["Vàlvula tancada", "Error de rellotge", "Error de memòria", "Múltiples posicions de vàlvula",
      "Vàlvula sense posició", "Alarma de falta de sal", "Recordatori de sal", "Substituir resina", "Manteniment del filtre"],
    needed: "Instal·la Mushroom per als resums i ApexCharts Card per als gràfics avançats. Si aquests recursos no estan carregats, es fan servir targetes natives.",
    stations: ["En servei", "Contrarentat", "Aspiració de salmorra / rentat lent", "Ompliment de salmorra", "Rentat ràpid", "Vàlvula tancada", "Dissolució de sal", "Pausa 1", "Pausa 2"],
  },
  es: {
    title: "Descalcificador", now: "Estado actual", water: "Capacidad y consumo",
    regen: "Regeneración", salt: "Sal", maintenance: "Resina y mantenimiento", system: "Estado del sistema",
    calibrate: "Calibración de sal", none: "No se ha encontrado ningún dispositivo Runxin Local que coincida.",
    selectDevice: "Se ha encontrado más de un dispositivo Runxin Local. Añade device_id bajo strategy para elegir el descalcificador de esta vista.",
    noData: "Sin datos", flow: "Caudal", today: "Consumo hoy", remaining: "Capacidad restante",
    waterChart: "Consumo diario · últimos 7 días", flowChart: "Caudal · últimas 12 horas",
    capacityChart: "Capacidad restante · últimos 7 días",
    localError: "Problema de comunicación local", alerts: "Avisos activos",
    localShort: "Local OK", clearShort: "Sin avisos", controllerSettings: "Programación del ciclo",
    currentTime: "Hora actual", homeEstimate: "Estimación del seguimiento propio", resinStatus: "Estado de la resina",
    saltScriptMissing: "El script de recarga de sal no está disponible. Revisa el ID de la entidad y el dispositivo asignado.",
    force: "Forzar regeneración", forceDesc: "Solicitar el inicio de un ciclo completo",
    forceConfirm: "Esta acción mueve la válvula y consume agua y sal. ¿Quieres iniciar la regeneración?",
    sync: "Sincronizar reloj", syncDesc: "Copiar la hora actual de Home Assistant",
    clock: "Reloj", drift: "Desviación", phase: "Fase actual", timeLeft: "Tiempo restante",
    duration: "Duración de las fases", washSlow: "Lavado lento", added: "Sal comunicada al controlador",
    bag: "He añadido un saco de 25 kg", bagDesc: "Comunicar 25 kg al controlador",
    bagConfirm: "Continúa si has añadido sal físicamente. Esto fija el valor del controlador en 25 kg; no suma 25 kg al valor anterior.",
    trackedBag: "Comunicar 25 kg y actualizar la estimación local de sal",
    trackedConfirm: "Continúa si has añadido sal físicamente. El script configurado comunicará 25 kg y actualizará el registro local de sal.",
    confirm: "Continuar", cancel: "Cancelar", waterAverage: "Media móvil diaria",
    autonomy: "Autonomía estimada", day: "día", days: "días", insufficient: "Aún no hay suficiente historial comparable",
    hoursObserved: "Historial utilizado", noConsumption: "No consta consumo de agua en este período",
    known: "Regeneraciones conocidas", tracked: "Detectadas", prior: "Anteriores al contador", last: "Última",
    initialRegen: "Registrar una regeneración anterior", initialRegenDesc: "Fijar el recuento histórico en una",
    initialRegenConfirm: "¿Registrar un ciclo observado anteriormente en Home Assistant? No se enviará ninguna orden al descalcificador.",
    saltStock: "Sal estimada restante", notCalibrated: "La estimación de sal necesita calibración",
    saltUsed: "Sal consumida estimada", saltDose: "Sal nominal por ciclo",
    sinceSalt: "Regeneraciones desde la última carga", stockInput: "Sal que estimas que queda ahora en el depósito",
    applyCalibration: "Aplicar calibración de sal", calibrationConfirm: "¿Inicializar la estimación local con los valores introducidos?",
    correctSalt: "Corregir estimación de sal", correctionConfirm: "¿Usar los kilos introducidos como nueva estimación local? Se conserva el contador de ciclos y no se envía ninguna orden al descalcificador.",
    resinLife: "Progreso estimado hasta el recordatorio de resina", resinRemaining: "Regeneraciones hasta el recordatorio de resina",
    resinCycles: "Ciclos estimados desde el cambio de resina", resinLeft: "Porcentaje estimado que falta hasta el recordatorio",
    resinBaseline: "Ciclos estimados acumulados con la resina actual", correctResin: "Guardar estimación de resina",
    resinNeedsCalibration: "Introduce una estimación de los ciclos ya realizados con esta resina.",
    resinConfirm: "¿Guardar esta estimación local? Introduce cero solo si acabas de cambiar la resina. No se modifica ningún ajuste ni contador del descalcificador.",
    resinNoThreshold: "El controlador no informa de un umbral de resina válido.",
    resinTarget: "Umbral de resina", configured: "Ajustes del controlador",
    vacation: "Vacaciones", weeklyAverage: "Media semanal del controlador",
    regenerationMode: "Modo de regeneración", workPattern: "Patrón de trabajo", cycleStart: "Hora del ciclo",
    referenceSchedule: "Hora de referencia", washStart: "Inicio de lavado", interval: "Intervalo máx.",
    resinVolume: "Vol. de resina", filterInterval: "Intervalo del filtro", lastSync: "Última lectura",
    localConnection: "Conexión local", pollingMode: "Modo de lectura", scan: "Intervalo de lectura", failed: "Errores de lectura",
    hardness: "Dureza", continuousFlow: "Tiempo máx. de flujo", cutoffFlow: "Caudal de corte",
    alarmLabels: ["Válvula cerrada", "Error de reloj", "Error de memoria", "Múltiples posiciones de válvula",
      "Válvula sin posición", "Alarma de falta de sal", "Recordatorio de sal", "Sustituir resina", "Mantenimiento del filtro"],
    needed: "Instala Mushroom para los resúmenes y ApexCharts Card para los gráficos avanzados. Si esos recursos no están cargados, se usan tarjetas nativas.",
    stations: ["En servicio", "Contralavado", "Aspiración de salmuera / lavado lento", "Llenado de salmuera", "Lavado rápido", "Válvula cerrada", "Disolución de sal", "Pausa 1", "Pausa 2"],
  },
};
const STATIONS = ["in_service", "backwash", "brine_draw", "brine_refill", "fast_rinse", "closed", "salt_dissolving", "pause_1", "pause_2"];
const PHASE_TIMERS = {
  backwash: "backwash_remaining", brine_draw: "slow_wash_remaining",
  brine_refill: "refill_remaining", fast_rinse: "wash_remaining",
  salt_dissolving: "salt_dissolution_remaining", pause_1: "pause_1_remaining",
};
const ALARMS = [
  "valve_closed_alarm", "clock_fault", "memory_fault", "multiple_position_fault",
  "no_position_fault", "salt_shortage_alarm", "salt_shortage_reminder", "resin_replacement", "filter_reminder",
];
const ROLES = {
  sensor: [
    "station", "flow_rate", "daily_water", "residual_water", "weekly_average", "active_alerts",
    "regeneration_pattern", "work_pattern", "maximum_regeneration_interval", "vacation_status",
    "clock_drift", "reference_clock", "reference_schedule", "wash_initiation_time", "reference_salt",
    "resin_volume", "filter_work_days", "resin_regeneration_alarm_number", "last_sync", "failed_polls",
    "polling_mode", "scan_interval", "backwash_time", "slow_wash_time", "refill_time", "wash_time",
    ...Object.values(PHASE_TIMERS),
  ],
  binary_sensor: ["communication_problem", ...ALARMS],
  button: ["force_regeneration", "sync_clock"],
  time: ["device_clock", "regenerating_trigger_time"],
  number: ["salt_addition", "raw_water_hardness", "continuous_water_time", "flow_rate_off"],
};
const HELPERS = {
  water_7_days: "sensor", autonomy_days: "sensor", water_daily_average: "sensor",
  known_regenerations: "sensor", tracked_regenerations: "counter",
  previous_regenerations: "input_number", last_regeneration: "input_datetime",
  salt_stock: "sensor", salt_used: "sensor", salt_per_cycle: "sensor", salt_cycles: "counter",
  salt_initialized: "input_boolean", salt_calibration_kg: "input_number",
  salt_calibration_cycles: "input_number", register_salt_bag: "script", calibrate_salt: "script",
  salt_corrected_kg: "input_number", correct_salt: "script", salt_dose_setting: "input_number",
  resin_life: "sensor", resin_remaining: "sensor", resin_threshold: "sensor",
  resin_cycles_used: "sensor", resin_cycles_correction: "input_number", correct_resin: "script",
};
const SALT_PACKAGE_ENTITIES = {
  salt_stock: "sensor.runxin_estimated_salt_remaining",
  salt_corrected_kg: "input_number.runxin_salt_corrected_kg",
  salt_dose_setting: "input_number.runxin_salt_nominal_dose",
  correct_salt: "script.runxin_correct_salt_estimate",
};
const MAINTENANCE_PACKAGE_ENTITIES = {
  ...SALT_PACKAGE_ENTITIES,
  tracked_regenerations: "counter.runxin_salt_observed_cycles",
  resin_cycles_used: "sensor.runxin_estimated_resin_cycles",
  resin_cycles_correction: "input_number.runxin_resin_cycles_correction",
  correct_resin: "script.runxin_correct_resin_estimate",
};
const MORE = { action: "more-info" };
const FULL = { columns: 12, rows: "auto" };
const ENTITY_ID = /^[a-z_]+\.[a-z0-9_]+$/;
const json = JSON.stringify;
const state = (id) => `states(${json(id)})`;
const attr = (id, key) => `state_attr(${json(id)}, ${json(key)})`;
const value = (id) => `states(${json(id)}, with_unit=True)`;
const display = (id) => `{{ ${value(id)} if has_value(${json(id)}) else '—' }}`;
const jstr = json; // JSON strings are valid quoted Jinja strings.
const tile = (entity, name) => entity ? { type: "tile", entity, ...(name ? { name } : {}) } : null;
const fullTile = (entity, name) => entity ? { ...tile(entity, name), grid_options: FULL } : null;
const inputTile = (entity, name) => ({ ...tile(entity, name), features: [{ type: "numeric-input", style: "buttons" }] });
const BAD_STATES = ["unknown", "unavailable"];
const WATER_HELPERS = new Set(["water_7_days", "autonomy_days", "water_daily_average"]);

function texts(language) {
  const key = String(language || "en").toLowerCase().split(/[-_]/)[0];
  return Object.hasOwn(LOCALES, key) ? LOCALES[key] : LOCALES.en;
}

export function discoverDevices(entries) {
  const devices = new Map();
  for (const entry of entries) {
    const { device_id, entity_id, platform, translation_key, unique_id } = entry;
    if (platform !== DOMAIN || !device_id || entry.disabled_by || !ENTITY_ID.test(entity_id || "")) continue;
    const roles = ROLES[entity_id.split(".")[0]];
    if (!roles) continue;
    const role = roles.includes(translation_key) ? translation_key :
      // Match the complete suffix after the entry identity, never an entity's displayed name.
      roles.find((key) => typeof unique_id === "string" && unique_id.slice(unique_id.indexOf("_") + 1) === key);
    if (!role) continue;
    if (!devices.has(device_id)) devices.set(device_id, { entities: {}, duplicates: new Set() });
    const bucket = devices.get(device_id);
    if (bucket.entities[role] && bucket.entities[role] !== entity_id) bucket.duplicates.add(role);
    bucket.entities[role] = entity_id;
  }
  return new Map([...devices].map(([id, { entities, duplicates }]) => {
    for (const role of duplicates) delete entities[role];
    return [id, entities];
  }).filter(([, entities]) => Object.keys(entities).length));
}

function helperEntities(config, id, states, allowShared) {
  const overrides = allowShared ? config.helpers : undefined;
  const defaults = !allowShared ? undefined : config.maintenance_package === true
    ? MAINTENANCE_PACKAGE_ENTITIES : config.salt_package === true ? SALT_PACKAGE_ENTITIES : undefined;
  const custom = { ...overrides, ...config.helpers_by_device?.[id] };
  const settings = { ...defaults, ...custom };
  // A household estimate must not show the package's unrelated correction controls.
  if (Object.hasOwn(custom, "salt_stock") && custom.salt_stock !== defaults?.salt_stock) {
    for (const key of ["salt_corrected_kg", "salt_dose_setting", "correct_salt"]) {
      if (!Object.hasOwn(custom, key)) delete settings[key];
    }
  }
  const resolved = Object.fromEntries(Object.entries(HELPERS).flatMap(([key, domain]) => {
    const entity = settings[key];
    return typeof entity === "string" && ENTITY_ID.test(entity) && entity.startsWith(domain + ".") &&
      (states[entity] || WATER_HELPERS.has(key))
      ? [[key, entity]] : [];
  }));
  // Never replace a household refill workflow with a direct controller write.
  const requestedScript = custom.register_salt_bag ??
    (!allowShared && !Object.hasOwn(custom, "register_salt_bag") ? config.helpers?.register_salt_bag : null);
  return { ...resolved, saltScriptMissing: Boolean(requestedScript && !resolved.register_salt_bag) };
}

function section(heading, cards) {
  const present = cards.filter(Boolean);
  return present.length ? { type: "grid", cards: [{ type: "heading", heading }, ...present] } : null;
}

function basicRows(pairs) {
  return pairs.filter(([, entity]) => entity).map(([label, entity]) => tile(entity, label));
}

function readingsCard(title, pairs) {
  const entities = pairs.filter(([, entity]) => entity).map(([name, entity]) => ({
    entity, name, type: "simple-entity", tap_action: MORE,
  }));
  return entities.length ? { type: "entities", title, entities, show_header_toggle: false, grid_options: FULL } : null;
}

function summary(primary, secondary, icon, ids, color = "blue") {
  const [entity] = ids.filter(Boolean);
  return entity ? {
    type: "custom:mushroom-template-card", entity, entity_id: [...new Set(ids.filter(Boolean))], primary,
    secondary, multiline_secondary: true, icon, color, grid_options: FULL, tap_action: MORE,
  } : null;
}

function conditional(entity, stateValue, card) {
  return entity && card ? { type: "conditional", conditions: [{ condition: "state", entity, state: stateValue }], card } : null;
}

function available(entity, card, conditions = [], allowUnpressed = false) {
  return entity ? { type: "conditional", conditions: [
    // Button state is the last press timestamp (unknown before the first press).
    { condition: "state", entity, state_not: allowUnpressed ? "unavailable" : BAD_STATES },
    ...conditions,
  ], card } : null;
}

function action(entity, label, description, icon, color, service, data, message, t, conditions) {
  if (!entity) return null;
  const tap_action = { action: "perform-action", perform_action: service, target: { entity_id: entity } };
  if (data) tap_action.data = data;
  if (message) tap_action.confirmation = { title: label, text: message, confirm_text: t.confirm, dismiss_text: t.cancel };
  return available(entity, { type: "shortcut", label, description, icon, color, grid_options: FULL, tap_action },
    conditions, service === "button.press");
}

function chart(entity, title, kind, apex, label) {
  if (!entity) return null;
  if (!apex) {
    if (kind === "daily") return { type: "statistics-graph", title, entities: [entity], chart_type: "bar", stat_types: ["change"], period: "day", days_to_show: 7, grid_options: FULL };
    return { type: "history-graph", title, entities: [entity], hours_to_show: kind === "flow" ? 12 : 168, grid_options: FULL };
  }
  const series = {
    entity, name: label, type: { daily: "column", flow: "area", capacity: "line" }[kind],
    float_precision: 2, show: { name_in_header: false },
  };
  if (kind === "daily") series.statistics = { type: "change", period: "day", align: "start" };
  else series.group_by = kind === "flow" ? { duration: "5min", func: "avg" } : { duration: "30min", func: "last" };
  return {
    type: "custom:apexcharts-card", section_mode: true, graph_span: kind === "flow" ? "12h" : "7d",
    ...(kind === "daily" ? { span: { end: "day" } } : {}),
    header: { show: true, title, show_states: kind !== "daily" }, series: [series], yaxis: [{ min: 0 }],
    apex_config: { dataLabels: { enabled: false }, legend: { show: false },
      ...(kind === "capacity" ? { stroke: { curve: "stepline" } } : {}) }, grid_options: { columns: 12, rows: 5 },
  };
}

const estimateCard = (mode, config) => ({ type: "custom:" + ESTIMATE_CARD, mode, ...config, grid_options: FULL });

// Recorder sums already account for resets of total_increasing sensors.
// Use differences between adjacent complete hours to avoid counting consumption across gaps.
export function hourlyWaterUse(rows, end) {
  const sums = new Map(rows.filter(({ start, end: stop, sum }) =>
    start % HOUR === 0 && stop === start + HOUR && stop <= end &&
    start >= end - (HISTORY_HOURS + 1) * HOUR && Number.isFinite(sum))
    .map(({ start, sum }) => [start, sum]));
  const latest = sums.has(end - HOUR) ? end - HOUR : end - 2 * HOUR;
  const latestSum = sums.get(latest);
  let hours = 0;
  let firstSum = latestSum;
  for (let time = latest - HOUR; hours < HISTORY_HOURS; time -= HOUR) {
    const sum = sums.get(time);
    if (sum === undefined || firstSum === undefined || sum > firstSum) break;
    firstSum = sum;
    hours++;
  }
  return hours >= 24 ? { total: latestSum - firstSum, hours } : null;
}

const reading = (stateObj) => {
  const raw = stateObj?.state;
  const number = typeof raw === "string" && raw.trim() ? Number(raw) : NaN;
  return Number.isFinite(number) && number >= 0 ? number : null;
};
const unitOf = (stateObj) => stateObj?.attributes?.unit_of_measurement;

export function waterEstimate(history, unit, capacity) {
  if (!history || !unit) return null;
  const { total, hours } = history;
  if (!Number.isFinite(total) || total < 0 || !(hours >= 24 && hours <= HISTORY_HOURS)) return null;
  const average = total * 24 / hours;
  if (!Number.isFinite(average)) return null;
  const remaining = unit === unitOf(capacity) ? reading(capacity) : null;
  const days = average > 0 && remaining !== null ? remaining / average : null;
  return { average, unit, hours, days: Number.isFinite(days) ? days : null };
}

export function resinEstimate(cycles, threshold) {
  const used = reading(cycles);
  if (!Number.isInteger(used)) return null;
  const target = reading(threshold);
  if (!Number.isInteger(target) || target <= 0) return { used };
  const remaining = Math.max(0, target - used);
  return { used, remaining, percentage: 100 * remaining / target };
}

export async function recorderWaterUse(hass, entity, unit, end) {
  const [metadata] = await hass.callWS({ type: "recorder/get_statistics_metadata", statistic_ids: [entity] });
  if (metadata?.unit_class !== "volume" || !metadata.has_sum || !metadata.statistics_unit_of_measurement) return null;
  const rows = await hass.callWS({
    type: "recorder/statistics_during_period", statistic_ids: [entity], types: ["sum"], period: "hour",
    start_time: new Date(end - (HISTORY_HOURS + 1) * HOUR).toISOString(), end_time: new Date(end).toISOString(),
    units: { volume: unit },
  });
  return hourlyWaterUse(rows[entity] ?? [], end);
}

function waterConfig(e, h) {
  if (h.autonomy_days) return { daysHelper: h.autonomy_days, averageHelper: h.water_daily_average };
  if (!e.residual_water || !(h.water_7_days || e.daily_water)) return null;
  return { capacity: e.residual_water, ...(h.water_7_days
    ? { helper: h.water_7_days } : { consumption: e.daily_water }) };
}

export function configuredWaterEstimate(config, states, history) {
  if (!config) return null;
  if (config.daysHelper) {
    const avg = states[config.averageHelper];
    return { days: reading(states[config.daysHelper]), average: reading(avg), unit: unitOf(avg) };
  }
  const capacity = states[config.capacity];
  if (config.helper) {
    const helper = states[config.helper];
    const sample = { total: reading(helper), hours: Number(helper?.attributes?.age_coverage_ratio) * HISTORY_HOURS };
    return waterEstimate(sample, unitOf(helper), capacity);
  }
  return waterEstimate(history, unitOf(capacity), capacity);
}

const waterRequests = new WeakMap();

export function sharedWaterRequest(hass, entity, unit, end, now) {
  // HA replaces its hass object on state changes; its connection remains stable.
  const source = hass.connection ?? hass;
  let cache = waterRequests.get(source);
  if (!cache) waterRequests.set(source, cache = new Map());
  const previous = cache.get(entity);
  if (previous?.unit === unit && previous.end === end && (!previous.retryAt || previous.retryAt > now)) return previous;
  const request = {
    unit, end,
    history: previous?.unit === unit && previous.end === end - HOUR ? previous.history : null,
  };
  cache.set(entity, request);
  request.promise = recorderWaterUse(hass, entity, unit, end).then((history) => {
    request.history = history;
  }).catch(() => {
    request.history = null;
    request.retryAt = Date.now() + 5 * 60000;
  });
  return request;
}

export function overviewStatus(hass, config) {
  const live = hass.connected !== false;
  const link = live && hass.states[config.comm]?.state;
  const count = live && link !== "on" ? reading(hass.states[config.alerts]) : null;
  return {
    connection: link === "off" ? "ok" : link === "on" ? "problem" : "unknown",
    alerts: Number.isInteger(count) && (count > 0 || link === "off") ? count : null,
  };
}

function packageResin(e, h, t) {
  if (h.resin_life || h.resin_remaining) return [];
  return [
    h.resin_cycles_used ? estimateCard("resin", {
      cycles: h.resin_cycles_used, threshold: h.resin_threshold || e.resin_regeneration_alarm_number,
    }) : null,
    h.resin_cycles_used && h.resin_cycles_correction && h.correct_resin
      ? inputTile(h.resin_cycles_correction, t.resinBaseline) : null,
    h.resin_cycles_used && h.resin_cycles_correction
      ? action(h.correct_resin, t.correctResin, t.resinBaseline, "mdi:tune-variant", "blue",
        "script.turn_on", null, t.resinConfirm, t) : null,
  ];
}

function currentStatus(e, t, mushroom) {
  const { station, flow_rate: flow, daily_water: daily, residual_water: remaining } = e;
  const pairs = [[t.flow, flow], [t.today, daily], [t.remaining, remaining]];
  const entities = [station, flow, daily, remaining];
  if (!mushroom || !station) return basicRows([[t.phase, station], ...pairs]);
  const phases = json(Object.fromEntries(STATIONS.map((key, i) => [key, t.stations[i]])));
  const prefix = "{% set s = " + state(station) + " %}";
  const readings = pairs.filter(([, id]) => id).map(([label, id]) => label + ": " + display(id)).join(" · ");
  return [summary(
    prefix + "{{ " + phases + ".get(s, s) if s not in ['unknown', 'unavailable'] else " + jstr(t.noData) + " }}",
    readings,
    prefix + "{{ 'mdi:water-check' if s == 'in_service' else 'mdi:valve-closed' if s == 'closed' else 'mdi:water-alert' if s not in " + json(STATIONS) + " else 'mdi:recycle-variant' }}",
    entities,
    prefix + "{{ 'green' if s == 'in_service' else 'red' if s == 'closed' else 'amber' if s not in " + json(STATIONS) + " or s in ['pause_1','pause_2'] else 'blue' }}",
  )];
}

function availablePhase(e, t, mushroom) {
  const timers = Object.entries(PHASE_TIMERS).filter(([, role]) => e[role]);
  if (!e.station || !timers.length) return [];
  if (!mushroom) return timers.map(([phase, role]) => conditional(e.station, phase,
    fullTile(e[role], t.stations[STATIONS.indexOf(phase)])));
  return timers.map(([phase, role]) => conditional(e.station, phase,
    summary(t.phase + " · " + t.stations[STATIONS.indexOf(phase)],
      t.timeLeft + ": " + display(e[role]), "mdi:timer-sand", [e[role], e.station])));
}

function historicalRegenerations(h, t, mushroom) {
  const { known_regenerations: known, tracked_regenerations: tracked, previous_regenerations: previous, last_regeneration: last } = h;
  const ids = [known, tracked, previous, last];
  const labels = [t.known, t.tracked, t.prior, t.last];
  const init = known && previous ? {
    type: "conditional", conditions: [{ condition: "numeric_state", entity: known, below: 1 }],
    card: action(previous, t.initialRegen, t.initialRegenDesc, "mdi:history", "amber",
      "input_number.set_value", { value: 1 }, t.initialRegenConfirm, t),
  } : null;
  return [
    ...(mushroom && known ?
      [summary(t.known + ": " + display(known),
        ids.slice(1).map((id, i) => id ? labels[i + 1] + ": " + display(id) : null).filter(Boolean).join(" · "),
        "mdi:counter", ids)] :
      basicRows(ids.map((id, i) => [labels[i], id]))),
    init,
  ];
}

function estimatedSalt(h, t, mushroom) {
  const { salt_stock: stock, salt_used: used, salt_per_cycle: dose, salt_cycles: cycles, salt_initialized: initialized } = h;
  const rows = [[t.saltStock, stock], [t.saltUsed, used], [t.saltDose, dose], [t.sinceSalt, cycles]];
  // The optional package's sensor is unavailable until calibrated. Other
  // installations can additionally gate their estimate on a ready flag.
  if (!stock) return [];
  const cards = mushroom ? [summary(
    t.saltStock + " · " + display(stock),
    rows.slice(1).filter(([, id]) => id).map(([label, id]) => label + ": " + display(id)).join(" · "),
    "mdi:shaker-outline", [stock, used, dose, cycles],
  )] : basicRows(rows);
  if (!initialized) return cards;
  return [
    ...cards.map((card) => conditional(initialized, "on", card)),
    conditional(initialized, "off", { type: "markdown", content: t.notCalibrated }),
  ];
}

function correctSalt(h, t) {
  if (!h.salt_corrected_kg || !h.correct_salt) return [];
  return [
    inputTile(h.salt_corrected_kg, t.stockInput),
    h.salt_dose_setting ? inputTile(h.salt_dose_setting, t.saltDose) : null,
    action(h.correct_salt, t.correctSalt, t.stockInput, "mdi:tune-variant", "blue",
      "script.turn_on", null, t.correctionConfirm, t, h.salt_dose_setting
        ? [{ condition: "numeric_state", entity: h.salt_dose_setting, above: 0 }] : []),
  ];
}

function calibrateSalt(h, t) {
  if (!h.salt_initialized || !h.salt_calibration_kg || !h.salt_calibration_cycles || !h.calibrate_salt) return [];
  return [
    conditional(h.salt_initialized, "off", inputTile(h.salt_calibration_kg, t.stockInput)),
    conditional(h.salt_initialized, "off", inputTile(h.salt_calibration_cycles, t.sinceSalt)),
    conditional(h.salt_initialized, "off",
      action(h.calibrate_salt, t.applyCalibration, t.notCalibrated, "mdi:tune-variant", "blue",
        "script.turn_on", null, t.calibrationConfirm, t)),
  ];
}

function buildView(e, h, t, features) {
  const { mushroom, apex } = features;
  const water = waterConfig(e, h);
  const system = { comm: e.communication_problem, alerts: e.active_alerts };
  const overview = water || system.comm || system.alerts ? estimateCard("overview", { water, ...system }) : null;
  const schedule = e.regenerating_trigger_time || e.reference_schedule || e.wash_initiation_time;
  const scheduleLabel = e.regenerating_trigger_time ? t.cycleStart :
    e.reference_schedule ? t.referenceSchedule : t.washStart;
  const clock = e.device_clock || e.reference_clock;
  const salt = e.salt_addition || e.reference_salt;
  const saltWarning = { type: "markdown", content: t.saltScriptMissing, grid_options: FULL };
  const saltAction = e.salt_addition && (h.saltScriptMissing
    ? saltWarning
    : h.register_salt_bag
    ? available(e.salt_addition, action(h.register_salt_bag, t.bag, t.trackedBag, "mdi:plus-circle", "blue",
      "script.turn_on", null, t.trackedConfirm, t))
    : action(e.salt_addition, t.bag, t.bagDesc, "mdi:plus-circle", "blue",
      "number.set_value", { value: 25 }, t.bagConfirm, t));
  const alertCard = (role) => conditional(e[role], "on", fullTile(e[role], t.alarmLabels[ALARMS.indexOf(role)]));
  const canRegenerate = [
    e.station && { condition: "state", entity: e.station, state: "in_service" },
    e.vacation_status && { condition: "state", entity: e.vacation_status, state: "off" },
  ].filter(Boolean);
  return {
    type: "sections", max_columns: 2, dense_section_placement: false, cards: [],
    sections: [
      section(t.now, [
        ...currentStatus(e, t, mushroom), overview, ...estimatedSalt(h, t, mushroom),
      ]),
      section(t.water, [
        water && estimateCard("water", { ...water, comm: system.comm }),
        chart(e.residual_water, t.capacityChart, "capacity", apex, t.remaining),
        chart(e.daily_water, t.waterChart, "daily", apex, t.today),
        chart(e.flow_rate, t.flowChart, "flow", apex, t.flow),
        fullTile(e.weekly_average, t.weeklyAverage),
      ]),
      section(t.regen, [
        ...historicalRegenerations(h, t, mushroom),
        readingsCard(t.controllerSettings, [[t.regenerationMode, e.regeneration_pattern], [t.workPattern, e.work_pattern],
          [scheduleLabel, schedule], [t.interval, e.maximum_regeneration_interval], [t.vacation, e.vacation_status]]),
        ...availablePhase(e, t, mushroom),
        e.station && action(e.force_regeneration, t.force, t.forceDesc, "mdi:recycle-variant", "orange",
          "button.press", null, t.forceConfirm, t, canRegenerate),
        readingsCard(t.clock, [[t.currentTime, clock], [t.drift, e.clock_drift]]),
        action(e.sync_clock, t.sync, t.syncDesc, "mdi:clock-check", "blue", "button.press", null, null, t),
        readingsCard(t.duration, [[t.stations[1], e.backwash_time], [t.washSlow, e.slow_wash_time],
          [t.stations[3], e.refill_time], [t.stations[4], e.wash_time]]),
      ]),
      section(t.salt, [
        saltAction,
        e.salt_addition && conditional(h.register_salt_bag, BAD_STATES, saltWarning),
        fullTile(salt, t.added),
        alertCard("salt_shortage_reminder"), alertCard("salt_shortage_alarm"),
        ...correctSalt(h, t),
      ]),
      section(t.maintenance, [
        readingsCard(t.resinStatus, [[t.resinVolume, e.resin_volume],
          [t.resinTarget, h.resin_threshold || e.resin_regeneration_alarm_number],
          [t.resinLife, h.resin_life], [t.resinRemaining, h.resin_remaining]]),
        fullTile(e.filter_work_days, t.filterInterval),
        ...packageResin(e, h, t),
        alertCard("resin_replacement"), alertCard("filter_reminder"),
      ]),
      section(t.system, [
        ...basicRows([[t.localConnection, e.communication_problem], [t.alerts, e.active_alerts],
          [t.lastSync, e.last_sync], [t.pollingMode, e.polling_mode], [t.scan, e.scan_interval], [t.failed, e.failed_polls]]),
        ...["valve_closed_alarm", "clock_fault", "memory_fault", "multiple_position_fault", "no_position_fault"].map(alertCard),
        ...(!mushroom || !apex ? [{ type: "markdown", content: t.needed }] : []),
      ]),
      section(t.configured, basicRows([[t.hardness, e.raw_water_hardness],
        [t.continuousFlow, e.continuous_water_time], [t.cutoffFlow, e.flow_rate_off]])),
      section(t.calibrate, calibrateSalt(h, t)),
    ].filter(Boolean),
  };
}

async function selectedDevices(config, hass) {
  const entries = await hass.callWS({ type: "config/entity_registry/list" });
  return [...discoverDevices(entries)].filter(([id]) => !config.device_id || id === config.device_id);
}

export async function generateDashboard(config, hass, features) {
  const t = texts(hass.language);
  const selected = await selectedDevices(config, hass);
  if (!selected.length) {
    return { title: t.title, views: [{ title: t.title, path: "runxin", icon: ICON,
      cards: [{ type: "markdown", content: t.none }] }] };
  }
  return {
    title: config.title || t.title,
    views: selected.map(([id, entities]) => {
      const device = hass.devices?.[id];
      return {
        title: config.title || device?.name_by_user || device?.name || t.title,
        path: "runxin-" + id, icon: ICON,
        ...buildView(entities, helperEntities(config, id, hass.states, selected.length === 1), t, features),
      };
    }),
  };
}

export async function generateView(config, hass, features) {
  const t = texts(hass.language);
  const selected = await selectedDevices(config, hass);
  // The enclosing dashboard owns this tab's title, path, icon and visibility.
  // A view must never silently attach controls or household helpers to the first of several devices.
  return selected.length === 1
    ? buildView(selected[0][1], helperEntities(config, selected[0][0], hass.states, true), t, features)
    : {
      type: "sections", cards: [], sections: [{
        type: "grid", cards: [{ type: "markdown", content: selected.length ? t.selectDevice : t.none }],
      }],
  };
}

const OPTIONAL_CARDS = {
  mushroom: { tag: "mushroom-template-card", resource: /(?:^|\/)mushroom(?:[.-][^/]*)?\.js$/i },
  apex: { tag: "apexcharts-card", resource: /(?:^|\/)apexcharts-card(?:[.-][^/]*)?\.js$/i },
};

export async function resolveCardFeatures(hass, registry = customElements, timeoutMs = 2500) {
  const cards = Object.entries(OPTIONAL_CARDS);
  const missing = cards.filter(([, card]) => !registry.get(card.tag));
  if (missing.length) {
    let timer;
    const deadline = new Promise((resolve) => { timer = setTimeout(resolve, timeoutMs); });
    try {
      // HA starts loading resources in parallel with strategy generation.
      // Don't wait on custom elements whose modules are not configured.
      await Promise.race([deadline, (async () => {
        const resources = await hass.callWS({ type: "lovelace/resources/list" });
        await Promise.all(missing.filter(([, { resource }]) => resources.some(({ url }) =>
          typeof url === "string" && resource.test(url.split(/[?#]/, 1)[0]),
        )).map(([, { tag }]) => registry.whenDefined(tag)));
      })()]);
    } catch {
      // Resources may be unavailable on some installations; use the native cards.
    } finally {
      clearTimeout(timer);
    }
  }
  return Object.fromEntries(cards.map(([key, { tag }]) => [key, Boolean(registry.get(tag))]));
}

if (globalThis.customElements && !customElements.get(ESTIMATE_CARD)) {
  class RunxinEstimateCard extends HTMLElement {
    setConfig(config) {
      this.config = config;
      this.request = null;
      this.update();
    }

    set hass(hass) {
      this.homeAssistant = hass;
      this.update();
    }

    connectedCallback() { this.update(); }
    getCardSize() { return 2; }

    update() {
      const hass = this.homeAssistant, config = this.config;
      if (!this.isConnected || !hass || !config) return;
      const t = texts(hass.language);
      const language = hass.locale?.language || hass.language || "en";
      const fmt = new Intl.NumberFormat(language, { maximumFractionDigits: 2 });
      if (config.mode === "resin") {
        const resin = resinEstimate(hass.states[config.cycles], hass.states[config.threshold]);
        this.show(t.resinCycles, resin ? [
          fmt.format(resin.used),
          ...(resin.remaining === undefined ? [t.resinNoThreshold] : [
            t.resinRemaining + ": " + fmt.format(resin.remaining),
            t.resinLeft + ": " + fmt.format(resin.percentage) + "%",
          ]),
        ] : [t.resinNeedsCalibration]);
        return;
      }
      const health = overviewStatus(hass, config);
      const live = hass.connected !== false && (!config.comm || health.connection === "ok");
      const water = config.mode === "overview" ? config.water : config;
      let history;
      if (water?.consumption) {
        // Give Recorder a few minutes to publish the just-completed hour.
        const now = Date.now(), end = Math.floor((now - 5 * 60000) / HOUR) * HOUR;
        const consumption = hass.states[water.consumption];
        const unit = unitOf(hass.states[water.capacity]);
        if (live && unit && consumption?.attributes?.state_class === "total_increasing") {
          const request = sharedWaterRequest(hass, water.consumption, unit, end, now);
          if (request !== this.request) {
            this.request = request;
            request.promise.then(() => {
              if (this.request === request) this.update();
            });
          }
          history = request.history;
        }
      }
      const estimate = live ? configuredWaterEstimate(water, hass.states, history) : null;
      const daysFormat = water?.helper ? new Intl.NumberFormat(language, { maximumFractionDigits: 1 }) : fmt;
      const days = estimate?.days == null ? null :
        "~" + daysFormat.format(estimate.days) + " " + (estimate.days === 1 ? t.day : t.days);
      if (config.mode === "overview") {
        const { connection, alerts } = health;
        this.showBadges([
          config.comm && [connection === "ok" ? t.localShort : connection === "problem" ? t.localError :
            t.localConnection + ": " + t.noData, "mdi:lan-connect", connection === "ok" ? "success" :
              connection === "problem" ? "error" : "warning"],
          config.alerts && [alerts === 0 ? t.clearShort : t.alerts + ": " +
            (alerts === null ? t.noData : fmt.format(alerts)), "mdi:shield-check-outline",
              alerts === 0 ? "success" : alerts === null ? "warning" : "error"],
          water && [days ?? t.autonomy + ": —", "mdi:progress-clock", "info", t.autonomy],
        ].filter(Boolean));
        return;
      }
      if (water.daysHelper) {
        this.show(t.autonomy, [
          days ?? t.noData,
          ...(estimate?.average != null ? [t.waterAverage + ": " + fmt.format(estimate.average) +
            (estimate.unit ? " " + estimate.unit : "")] : []),
          t.homeEstimate,
        ]);
        return;
      }
      this.show(t.waterAverage, estimate ? [
        fmt.format(estimate.average) + " " + estimate.unit + "/" + t.day,
        t.hoursObserved + ": " + fmt.format(estimate.hours) + " h",
        ...(days !== null ? [t.autonomy + ": " + days] :
          [estimate.average === 0 ? t.noConsumption : t.autonomy + ": " + t.noData]),
      ] : [live ? t.insufficient : t.noData]);
    }

    showBadges(entries) {
      const content = JSON.stringify(entries);
      if (this.content === content) return;
      this.content = content;
      const bar = document.createElement("div");
      bar.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:var(--ha-font-size-s, 14px)";
      for (const [label, icon, tone, title] of entries) {
        const badge = document.createElement("span");
        badge.style.cssText = "display:inline-flex;align-items:center;gap:5px;max-width:100%;box-sizing:border-box;" +
          "min-height:36px;padding:4px 10px;border:1px solid var(--divider-color);border-radius:20px;" +
          "background:var(--ha-card-background, var(--card-background-color));color:var(--primary-text-color)";
        if (title) badge.title = title;
        const visual = document.createElement("ha-icon");
        visual.setAttribute("icon", icon);
        visual.setAttribute("aria-hidden", "true");
        visual.style.cssText = "--mdc-icon-size:16px;flex:none;color:var(--" + tone + "-color,var(--primary-color))";
        const caption = document.createElement("span");
        caption.textContent = label;
        badge.append(visual, caption);
        bar.append(badge);
      }
      this.replaceChildren(bar);
    }

    show(title, lines) {
      const content = JSON.stringify([title, ...lines]);
      if (this.content === content) return;
      this.content = content;
      const card = document.createElement("ha-card");
      const body = document.createElement("div");
      body.style.padding = "16px";
      const heading = document.createElement("strong");
      heading.textContent = title;
      body.append(heading);
      for (const line of lines) {
        const row = document.createElement("div");
        row.textContent = line;
        body.append(row);
      }
      card.append(body);
      this.replaceChildren(card);
    }
  }
  customElements.define(ESTIMATE_CARD, RunxinEstimateCard);
}

if (globalThis.customElements && !customElements.get("ll-strategy-dashboard-runxin-local")) {
  class RunxinDashboardStrategy extends HTMLElement {
    static registryDependencies = ["entities", "devices"];
    static noEditor = true;
    static getCreateSuggestions(hass) {
      return { title: texts(hass.language).title, icon: ICON };
    }
    static async generate(config, hass) {
      return generateDashboard(config, hass, await resolveCardFeatures(hass));
    }
  }
  customElements.define("ll-strategy-dashboard-runxin-local", RunxinDashboardStrategy);
  // Newer frontends can offer the base dashboard without using the raw editor.
  window.customStrategies ??= [];
  window.customStrategies.push({ type: TYPE, strategyType: "dashboard", name: "Runxin Local" });
}

if (globalThis.customElements && !customElements.get("ll-strategy-view-runxin-local")) {
  class RunxinViewStrategy extends HTMLElement {
    static registryDependencies = ["entities", "devices"];
    static noEditor = true;
    static async generate(config, hass) {
      return generateView(config, hass, await resolveCardFeatures(hass));
    }
  }
  customElements.define("ll-strategy-view-runxin-local", RunxinViewStrategy);
}
