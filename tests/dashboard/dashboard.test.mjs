import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = readFileSync(new URL("../../examples/dashboard/runxin-dashboard.js", import.meta.url));
const { generateDashboard } = await import("data:text/javascript;base64," + source.toString("base64"));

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

test("renamed entities, model capabilities and locale-specific chart titles", async () => {
  const d = await generateDashboard({}, hass("ca-ES"), features);
  assert.equal(d.title, "Descalcificador");
  assert.deepEqual(d.views.map((v) => v.title), ["Main softener", "Backup softener"]);
  const [a, b] = d.views;
  const graphs = cardsIn(a).filter((c) => c.type === "custom:apexcharts-card");
  assert.equal(graphs.length, 3);
  assert.equal(graphs[0].header.title, "Consum diari · últims 7 dies");
  assert.deepEqual(graphs.map((c) => c.series[0].entity), [daily.entity_id, flow.entity_id, capacity.entity_id]);
  assert.deepEqual(graphs[0].series[0].statistics, { type: "change", period: "day", align: "start" });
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

test("uses native graphs without HACS resources and falls back to English", async () => {
  const d = await generateDashboard({ device_id: "a" }, hass("pl", entries), { mushroom: false, apex: false });
  assert.equal(d.title, "Water softener");
  assert.equal(d.views.length, 1);
  const cards = cardsIn(d.views[0]);
  assert.ok(cards.every((c) => !c.type.startsWith("custom:")));
  assert.deepEqual(cards.find((c) => c.type === "statistics-graph").stat_types, ["change"]);
  assert.deepEqual(cards.filter((c) => c.type === "history-graph").map((c) => c.hours_to_show), [12, 168]);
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
  assert.ok(actionCards(shared.views[0]).some((c) => c.tap_action.perform_action === "number.set_value"));
  const scoped = await generateDashboard({ helpers_by_device: { a: helpers } }, hass("es-MX", entries, states), features);
  assert.ok(actionCards(scoped.views[0]).some((c) => c.label === "He añadido un saco de 25 kg" &&
    c.tap_action.perform_action === "script.turn_on" && c.tap_action.target.entity_id === helpers.register_salt_bag));
  assert.ok(!actionCards(scoped.views[0]).some((c) => c.tap_action.perform_action === "number.set_value"));
  assert.ok(!JSON.stringify(scoped.views[1]).includes("script.user_refill"));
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
  assert.equal(firstSection[2].entity, "sensor.runxin_estimated_salt_remaining");
  const actions = actionCards(scoped.views[0]).map((c) => c.tap_action);
  assert.ok(actions.some((action) => action.perform_action === "script.turn_on" &&
    action.target.entity_id === "script.runxin_correct_salt_estimate"));
  assert.ok(actions.some((action) => action.perform_action === "number.set_value" &&
    action.target.entity_id === salt.entity_id && action.data.value === 25));
});
