import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = readFileSync(new URL("../../examples/dashboard/runxin-dashboard.js", import.meta.url));
const {
  generateDashboard, generateView, hourlyWaterUse, recorderWaterUse, waterEstimate, resinEstimate, resolveCardFeatures,
  configuredWaterEstimate, overviewStatus, sharedWaterRequest,
} = await import("data:text/javascript;base64," + source.toString("base64"));

function entity(device_id, entity_id, translation_key, opts = {}) {
  return {
    device_id, entity_id, translation_key, unique_id: device_id + "_" + translation_key,
    platform: "ypsilon_local", disabled_by: null, ...opts,
  };
}
const station = entity("a", "sensor.fase_renamed_2", "station");
const daily = entity("a", "sensor.rellenado_daily_17", null, { unique_id: "config-entry_daily_water" });
const flow = entity("a", "sensor.flow_here", "flow_rate");
const capacity = entity("a", "sensor.remaining_here", "residual_water");
const comm = entity("a", "binary_sensor.connected_here", "communication_problem");
const alerts = entity("a", "sensor.alert_count_here", "active_alerts");
const salt = entity("a", "number.salt_here", "salt_addition");
const start = entity("a", "button.regenerate_here", "force_regeneration");
const vacation = entity("a", "sensor.vacances_renamed", "vacation_status");
const disabledClock = entity("a", "button.sync_here", "sync_clock", { disabled_by: "user" });
const unrelated = entity("a", "button.wrong_integration", "force_regeneration", { platform: "other" });
const b = entity("b", "sensor.other_station", "station");
const bStart = entity("b", "button.other_regeneration", "force_regeneration", { disabled_by: "integration" });
const entries = [station, daily, flow, capacity, comm, alerts, salt, start, vacation, disabledClock, unrelated, b, bStart];
const features = { mushroom: true, apex: true };
function hass(language, registry = entries, states = {}) {
  return {
    language, devices: { a: { name_by_user: "Main softener" }, b: { name: "Backup softener" } }, states,
    async callWS(message) {
      assert.deepEqual(message, { type: "config/entity_registry/list" });
      return registry;
    },
  };
}
function deepCards(cards) {
  return cards.flatMap((card) => [card, ...(card.card ? deepCards([card.card]) : [])]);
}
const cardsIn = (view) => deepCards(view.sections.flatMap((s) => s.cards));
const actionCards = (view) => cardsIn(view).filter((c) => c.type === "shortcut");

test("runxin-local registers a strategy for both a full dashboard and a single tab", async () => {
  const registry = new Map([["mushroom-template-card", class {}], ["apexcharts-card", class {}]]);
  globalThis.HTMLElement = class {};
  globalThis.window = {};
  globalThis.customElements = {
    get: (tag) => registry.get(tag),
    define: (tag, element) => registry.set(tag, element),
  };
  try {
    await import("data:text/javascript;base64," + source.toString("base64") + "#registration");
    const dashboard = registry.get("ll-strategy-dashboard-runxin-local");
    const strategy = registry.get("ll-strategy-view-runxin-local");
    assert.equal((await dashboard.generate({}, hass("ca"))).views.length, 2);
    const view = await strategy.generate({ device_id: "a", title: "Dashboard-only title", helpers: {
      water_7_days: "sensor.weekly_household_use", register_salt_bag: "script.household_refill",
    } }, hass("ca", entries, { "script.household_refill": { state: "off" } }));
    assert.equal(view.type, "sections");
    for (const key of ["title", "path", "icon", "views"]) assert.ok(!(key in view));
    assert.ok(cardsIn(view).some((c) => c.mode === "water" && c.helper === "sensor.weekly_household_use"));
    const actions = actionCards(view).map((c) => c.tap_action);
    assert.ok(actions.some((c) => c.perform_action === "script.turn_on" && c.target.entity_id === "script.household_refill"));
    assert.ok(actions.every((c) => c.perform_action !== "number.set_value"));
  } finally {
    delete globalThis.customElements;
    delete globalThis.window;
    delete globalThis.HTMLElement;
  }
});

test("a single tab auto-detects one device and offers no controls without an unambiguous match", async () => {
  const view = await generateView({}, hass("ca", entries.filter((entry) => entry.device_id === "a")), features);
  assert.ok(actionCards(view).some((c) => c.tap_action.target.entity_id === start.entity_id));
  const multiple = await generateView({}, hass("ca"), features);
  assert.equal(actionCards(multiple).length, 0);
  assert.match(cardsIn(multiple)[0].content, /device_id/);
  const absent = await generateView({ device_id: "missing" }, hass("ca"), features);
  assert.equal(actionCards(absent).length, 0);
  assert.match(cardsIn(absent)[0].content, /No s’ha trobat/);
});

test("cold dashboard waits for the configured optional cards", async () => {
  const defined = new Set();
  const requested = [];
  const registry = {
    get: (tag) => defined.has(tag),
    async whenDefined(tag) {
      requested.push(tag);
      await Promise.resolve();
      defined.add(tag);
    },
  };
  const client = { async callWS(msg) {
    assert.deepEqual(msg, { type: "lovelace/resources/list" });
    return [{ url: "/hacsfiles/lovelace-mushroom/mushroom.js?hacstag=123" },
      { url: "/hacsfiles/apexcharts-card/apexcharts-card.js#v2" }];
  } };
  const actual = await resolveCardFeatures(client, registry);
  assert.deepEqual(requested, ["mushroom-template-card", "apexcharts-card"]);
  assert.deepEqual(actual, { mushroom: true, apex: true });
  const warm = await resolveCardFeatures({ callWS() { throw Error("already loaded"); } }, registry);
  assert.deepEqual(warm, actual);
});

test("native cards survive missing or broken optional resources", async () => {
  const requested = [];
  const registry = {
    get: (tag) => tag === "mushroom-template-card",
    whenDefined(tag) { requested.push(tag); return new Promise(() => {}); },
  };
  const fallback = { mushroom: true, apex: false };
  assert.deepEqual(await resolveCardFeatures({ callWS: async () => [] }, registry), fallback);
  assert.deepEqual(requested, []);
  assert.deepEqual(await resolveCardFeatures({ callWS: async () => {
    throw Error("resource listing unavailable");
  } }, registry), fallback);
  assert.deepEqual(await resolveCardFeatures({ callWS: async () => [
    { url: "/local/apexcharts-card.js" },
  ] }, registry, 10), fallback);
  assert.deepEqual(requested, ["apexcharts-card"]);
});

test("renamed entities, model capabilities and locale-specific chart titles", async () => {
  const d = await generateDashboard({}, hass("ca-ES"), features);
  assert.equal(d.title, "Descalcificador");
  assert.deepEqual(d.views.map((v) => v.title), ["Main softener", "Backup softener"]);
  const [a, b] = d.views;
  const graphs = cardsIn(a).filter((c) => c.type === "custom:apexcharts-card");
  assert.equal(graphs.length, 3);
  assert.equal(graphs[1].header.title, "Consum diari · últims 7 dies");
  assert.deepEqual(graphs.map((c) => c.series[0].entity), [capacity.entity_id, daily.entity_id, flow.entity_id]);
  assert.deepEqual(graphs[1].series[0].statistics, { type: "change", period: "day", align: "start" });
  const [regenerate, bag] = actionCards(a).map((c) => c.tap_action);
  assert.equal(regenerate.target.entity_id, start.entity_id);
  assert.ok(regenerate.confirmation.text.includes("mou la vàlvula"));
  const guard = cardsIn(a).find((c) => c.card?.tap_action === regenerate);
  assert.deepEqual(guard.conditions[0], { condition: "state", entity: start.entity_id, state_not: "unavailable" });
  assert.deepEqual(guard.conditions.slice(1), [
    { condition: "state", entity: station.entity_id, state: "in_service" },
    { condition: "state", entity: vacation.entity_id, state: "off" },
  ]);
  assert.equal(bag.perform_action, "number.set_value");
  assert.equal(bag.target.entity_id, salt.entity_id);
  assert.deepEqual(cardsIn(a).find((c) => c.card?.tap_action === bag).conditions[0].state_not, ["unknown", "unavailable"]);
  assert.deepEqual(bag.data, { value: 25 });
  assert.ok(bag.confirmation.text.includes("no suma"));
  assert.deepEqual(actionCards(b), []);
  assert.ok(!JSON.stringify(d).includes("button.sync_here"));
  assert.ok(!JSON.stringify(d).includes("button.wrong_integration"));
});

test("Spanish phone view keeps local labels and room for graph axes and long states", async () => {
  const fixture = (role, domain = "sensor") =>
    entity("a", domain + ".an_arbitrarily_long_entity_name_" + role, role);
  const registry = [...entries, ...["regeneration_pattern", "work_pattern", "backwash_time", "slow_wash_time",
    "weekly_average", "resin_regeneration_alarm_number", "last_sync"].map((role) => fixture(role))];
  const result = await generateDashboard({ device_id: "a" }, hass("es", registry), features);
  const view = result.views[0];
  const cards = cardsIn(view);
  const names = (role) => cards.flatMap((c) => [c, ...(c.entities ?? [])])
    .find((c) => c.entity === fixture(role).entity_id);
  const program = cards.find((c) => c.title === "Programación del ciclo");
  assert.ok(program.entities.includes(names("work_pattern")));
  assert.ok(program.entities.includes(names("regeneration_pattern")));
  assert.equal(names("work_pattern").name, "Patrón de trabajo");
  assert.equal(program.grid_options.columns, 12);
  assert.ok(program.entities.every((row) => row.type === "simple-entity" && row.tap_action.action === "more-info"));
  assert.equal(names("weekly_average").name, "Media semanal del controlador");
  assert.equal(names("resin_regeneration_alarm_number").name, "Umbral de resina");
  assert.equal(names("last_sync").name, "Última lectura");
  assert.deepEqual(cards.find((c) => c.title === "Duración de las fases").entities.map((row) => row.name),
    ["Contralavado", "Lavado lento"]);
  const water = view.sections.find((s) => s.cards[0].heading === "Capacidad y consumo");
  assert.equal(water.cards[1].mode, "water");
  const charts = water.cards.filter((c) => c.type === "custom:apexcharts-card");
  assert.equal(charts.length, 3);
  assert.ok(charts.every((c) => c.grid_options.rows >= 5 && c.apex_config.chart?.height === undefined &&
    c.series[0].show.name_in_header === false));
});

test("uses native graphs without HACS resources and falls back to English", async () => {
  const d = await generateDashboard({ device_id: "a" }, hass("pl", entries), { mushroom: false, apex: false });
  assert.equal(d.title, "Water softener");
  assert.equal(d.views.length, 1);
  const cards = cardsIn(d.views[0]);
  assert.deepEqual(cards.filter((c) => c.type.startsWith("custom:")).map((c) => c.type),
    ["custom:runxin-local-estimate-card", "custom:runxin-local-estimate-card"]);
  assert.deepEqual(cards.find((c) => c.type === "statistics-graph").stat_types, ["change"]);
  assert.deepEqual(cards.filter((c) => c.type === "history-graph").map((c) => c.hours_to_show), [168, 12]);
});

const hour = 3600000;
const end = Date.UTC(2026, 10, 29, 12);
function sums(length, step = 10, windowEnd = end) {
  return Array.from({ length }, (_, i) => ({
    start: windowEnd - (length - i) * hour, end: windowEnd - (length - i - 1) * hour,
    sum: 4000 + i * step,
  }));
}
const volume = (state, unit = "L") => ({ state, attributes: { unit_of_measurement: unit } });

test("overview and detail keep the same personal estimate and do not substitute stale data", async () => {
  const states = {
    "sensor.personal_days": volume("5.2", "d"),
    "sensor.personal_average": volume("0.44", "m³/d"),
    [comm.entity_id]: { state: "off" },
    [alerts.entity_id]: { state: "0" },
  };
  const client = hass("ca", entries, states);
  const d = await generateDashboard({ device_id: "a", helpers: {
    autonomy_days: "sensor.personal_days", water_daily_average: "sensor.personal_average",
  } }, client, features);
  const [overview, detail] = cardsIn(d.views[0]).filter((c) => ["overview", "water"].includes(c.mode));
  assert.equal(d.views[0].sections[0].cards[2], overview);
  assert.equal(detail.consumption, undefined);
  const expected = { days: 5.2, average: 0.44, unit: "m³/d" };
  assert.deepEqual(configuredWaterEstimate(overview.water, states), expected);
  assert.deepEqual(configuredWaterEstimate(detail, states), expected);
  assert.equal(configuredWaterEstimate(detail, { ...states, "sensor.personal_days": { state: "unavailable" } }).days, null);
  assert.deepEqual(overviewStatus(client, overview), { connection: "ok", alerts: 0 });
  assert.deepEqual(overviewStatus({ ...client, connected: false }, overview), { connection: "unknown", alerts: null });
  states[comm.entity_id].state = "on";
  assert.deepEqual(overviewStatus(client, overview), { connection: "problem", alerts: null });
  states[comm.entity_id].state = "off";
  states[alerts.entity_id].state = "2";
  assert.deepEqual(overviewStatus(client, overview), { connection: "ok", alerts: 2 });
});

test("overview and detail share a single Recorder request across hass state updates", async () => {
  const connection = {};
  const messages = [];
  const client = { connection, async callWS(message) {
    messages.push(message.type);
    return message.type === "recorder/get_statistics_metadata"
      ? [{ unit_class: "volume", has_sum: true, statistics_unit_of_measurement: "L" }]
      : { [daily.entity_id]: sums(25) };
  } };
  const overview = sharedWaterRequest(client, daily.entity_id, "L", end, end);
  const detail = sharedWaterRequest({ ...client }, daily.entity_id, "L", end, end);
  assert.equal(overview, detail);
  await detail.promise;
  assert.deepEqual(overview.history, { total: 240, hours: 24 });
  assert.deepEqual(messages, ["recorder/get_statistics_metadata", "recorder/statistics_during_period"]);
});

test("water autonomy ignores partial hours, gaps, and the total from before the window", () => {
  const rows = [...sums(170), { start: end, end: end + hour, sum: 10000 }];
  assert.deepEqual(hourlyWaterUse(rows, end), { total: 1680, hours: 168 });
  assert.equal(hourlyWaterUse(rows.filter((row) => row.start !== end - 12 * hour), end), null);
  const late = hourlyWaterUse(sums(25, 10, end - hour), end);
  assert.deepEqual(late, { total: 240, hours: 24 });
  assert.equal(hourlyWaterUse(sums(25, 10, end - 2 * hour), end), null);
  assert.equal(hourlyWaterUse(sums(25, -10), end), null);
  assert.deepEqual(waterEstimate(late, "L", volume("600")), { unit: "L", average: 240, hours: 24, days: 2.5 });
  assert.equal(waterEstimate(late, "L", volume("0")).days, 0);
  assert.equal(waterEstimate(late, "L", volume("0.6", "m³")).days, null);
  assert.equal(waterEstimate(late, "L", volume("unavailable")).days, null);
  assert.equal(waterEstimate(hourlyWaterUse(sums(25, 0), end), "L", volume("600")).days, null);
});

test("automatic autonomy uses Recorder volumes converted to the capacity unit", async () => {
  const entity = daily.entity_id;
  const messages = [];
  const recorder = { async callWS(message) {
    messages.push(message);
    return message.type === "recorder/get_statistics_metadata"
      ? [{ statistic_id: entity, unit_class: "volume", has_sum: true, statistics_unit_of_measurement: "m³" }]
      : { [entity]: sums(25) };
  } };
  assert.deepEqual(await recorderWaterUse(recorder, entity, "L", end), { total: 240, hours: 24 });
  assert.deepEqual(messages, [
    { type: "recorder/get_statistics_metadata", statistic_ids: [entity] },
    { type: "recorder/statistics_during_period", statistic_ids: [entity], period: "hour", types: ["sum"],
      units: { volume: "L" }, start_time: new Date(end - 169 * hour).toISOString(), end_time: new Date(end).toISOString() },
  ]);
  assert.equal(await recorderWaterUse({ callWS: async () => [] }, entity, "L", end), null);
});

test("resin is relative to a valid reminder threshold and stays at zero after the threshold", () => {
  const state = (value) => ({ state: value });
  assert.deepEqual(resinEstimate(state("250"), state("1000")), { used: 250, remaining: 750, percentage: 75 });
  assert.deepEqual(resinEstimate(state("1200"), state("1000")), { used: 1200, remaining: 0, percentage: 0 });
  assert.deepEqual(resinEstimate(state("250"), state("0")), { used: 250 });
  assert.deepEqual(resinEstimate(state("250"), state("unavailable")), { used: 250 });
  assert.equal(resinEstimate(state("unavailable"), state("1000")), null);
});

test("maintenance follows one device and preserves configured household estimates", async () => {
  const threshold = entity("a", "sensor.native_resin_threshold", "resin_regeneration_alarm_number");
  const registry = [...entries, threshold];
  const states = Object.fromEntries([
    "sensor.runxin_estimated_salt_remaining", "input_number.runxin_salt_corrected_kg",
    "script.runxin_correct_salt_estimate", "counter.runxin_salt_observed_cycles",
    "sensor.runxin_estimated_resin_cycles", "input_number.runxin_resin_cycles_correction",
    "script.runxin_correct_resin_estimate", "sensor.existing_resin", "sensor.existing_water", "sensor.existing_salt",
  ].map((id) => [id, {}]));
  const scoped = (config) => generateDashboard({ device_id: "a", maintenance_package: true, ...config },
    hass("ca", registry, states), { mushroom: false, apex: false });
  const multiple = await generateDashboard({ maintenance_package: true }, hass("ca", registry, states), features);
  assert.ok(!JSON.stringify(multiple).includes("runxin_estimated_resin_cycles"));
  const single = await generateDashboard({ maintenance_package: true },
    hass("ca", registry.filter((entry) => entry.device_id === "a"), states), features);
  assert.ok(cardsIn(single.views[0]).some((card) => card.mode === "resin"));
  const base = (await scoped({})).views[0];
  const [water, resin] = cardsIn(base).filter((c) => ["water", "resin"].includes(c.mode));
  assert.equal(water.consumption, daily.entity_id);
  assert.equal(resin.threshold, threshold.entity_id);
  assert.ok(actionCards(base).some((c) => c.tap_action.perform_action === "script.turn_on" &&
    c.tap_action.target.entity_id === "script.runxin_correct_resin_estimate"));
  const existing = (await scoped({ helpers: {
    resin_life: "sensor.existing_resin", water_7_days: "sensor.existing_water", salt_stock: "sensor.existing_salt",
  } })).views[0];
  assert.ok(cardsIn(existing).some((c) => c.mode === "water" && c.helper === "sensor.existing_water"));
  assert.ok(cardsIn(existing).some((c) => c.entities?.some((row) => row.entity === "sensor.existing_resin")));
  assert.ok(!JSON.stringify(existing).includes("script.runxin_correct_resin_estimate"));
  assert.ok(!JSON.stringify(existing).includes("script.runxin_correct_salt_estimate"));
});

test("a single softener works with empty configuration and no household helpers", async () => {
  const registry = entries.filter((entry) => entry.device_id === "a");
  const d = await generateDashboard({}, hass("ca", registry), features);
  assert.equal(d.views.length, 1);
  assert.equal(d.views[0].title, "Main softener");
  assert.ok(cardsIn(d.views[0]).some((card) => card.series?.[0].entity === daily.entity_id));
  assert.ok(actionCards(d.views[0]).some((card) => card.tap_action.target.entity_id === start.entity_id));
  assert.ok(!JSON.stringify(d).includes("runxin_estimated_salt_remaining"));
});

test("a personal script needs an explicit per-device association with multiple softeners", async () => {
  const helpers = { register_salt_bag: "script.user_refill", salt_stock: "sensor.user_salt", salt_initialized: "input_boolean.user_calibrated" };
  const states = Object.fromEntries(Object.values(helpers).map((id) => [id, {}]));
  const shared = await generateDashboard({ helpers }, hass("es-MX", entries, states), features);
  assert.ok(!actionCards(shared.views[0]).some((c) => c.tap_action.perform_action === "number.set_value"));
  assert.ok(cardsIn(shared.views[0]).some((c) => c.content?.includes("script de recarga de sal no está disponible")));
  const scoped = await generateDashboard({ helpers_by_device: { a: helpers } }, hass("es-MX", entries, states), features);
  assert.ok(actionCards(scoped.views[0]).some((c) => c.label === "He añadido un saco de 25 kg" &&
    c.tap_action.perform_action === "script.turn_on" && c.tap_action.target.entity_id === helpers.register_salt_bag));
  assert.ok(!actionCards(scoped.views[0]).some((c) => c.tap_action.perform_action === "number.set_value"));
  assert.ok(!JSON.stringify(scoped.views[1]).includes("script.user_refill"));
  const missing = await generateDashboard({ device_id: "a", helpers }, hass("es", entries), features);
  assert.ok(!actionCards(missing.views[0]).some((c) => c.tap_action.perform_action === "number.set_value"));
  assert.ok(cardsIn(missing.views[0]).some((c) => c.content?.includes("script de recarga de sal no está disponible")));
});

test("omits ambiguous write targets and explains an empty registry", async () => {
  const duplicate = entity("a", "button.other_write", "force_regeneration");
  const d = await generateDashboard({ device_id: "a" }, hass("en", [...entries, duplicate]), features);
  assert.ok(!actionCards(d.views[0]).some((c) => c.tap_action.perform_action === "button.press"));
  const empty = await generateDashboard({}, hass("es", []), features);
  assert.match(empty.views[0].cards[0].content, /No se ha encontrado/);
});

test("salt estimate appears under Current status and correction is a separate local action", async () => {
  const states = Object.fromEntries([
    "sensor.runxin_estimated_salt_remaining", "input_number.runxin_salt_corrected_kg",
    "input_number.runxin_salt_nominal_dose", "script.runxin_correct_salt_estimate",
  ].map((id) => [id, {}]));
  const unscoped = await generateDashboard({ salt_package: true }, hass("ca", entries, states), features);
  assert.ok(!JSON.stringify(unscoped).includes("sensor.runxin_estimated_salt_remaining"));
  const scoped = await generateDashboard({ salt_package: true, device_id: "a" }, hass("ca", entries, states), features);
  const firstSection = scoped.views[0].sections[0].cards;
  assert.equal(firstSection[0].heading, "Estat actual");
  assert.equal(firstSection[3].entity, "sensor.runxin_estimated_salt_remaining");
  const actions = actionCards(scoped.views[0]).map((c) => c.tap_action);
  assert.ok(actions.some((action) => action.perform_action === "script.turn_on" &&
    action.target.entity_id === "script.runxin_correct_salt_estimate"));
  assert.ok(actions.some((action) => action.perform_action === "number.set_value" &&
    action.target.entity_id === salt.entity_id && action.data.value === 25));
});
