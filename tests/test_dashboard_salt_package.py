"""Exercise the optional dashboard YAML with Home Assistant's own loader."""

import asyncio
from contextlib import asynccontextmanager
from pathlib import Path
from time import time

import pytest

pytest.importorskip("homeassistant", reason="Requires requirements-test-ha.txt")

from homeassistant import bootstrap, loader
from homeassistant.components.automation.config import PLATFORM_SCHEMA
from homeassistant.components.blueprint.models import Blueprint, BlueprintInputs
from homeassistant.components.blueprint.schemas import BLUEPRINT_SCHEMA
from homeassistant.core import HomeAssistant
from homeassistant.util.yaml import load_yaml_dict

DASHBOARD = Path(__file__).resolve().parents[1] / "examples/dashboard"
CYCLES = "counter.runxin_salt_observed_cycles"
KG = "input_number.runxin_salt_corrected_kg"
DOSE = "input_number.runxin_salt_nominal_dose"
CORRECT = "script.runxin_correct_salt_estimate"
ESTIMATE = "sensor.runxin_estimated_salt_remaining"
RESIN_INPUT = "input_number.runxin_resin_cycles_correction"
RESIN_CORRECT = "script.runxin_correct_resin_estimate"
RESIN_ESTIMATE = "sensor.runxin_estimated_resin_cycles"
ALERT_LATCH = "input_boolean.runxin_test_alert"
SALT_SIGNAL = "binary_sensor.test_salt"
STATION = "sensor.test_station"

@asynccontextmanager
async def running_ha(config, tmp_path):
    hass = HomeAssistant(str(tmp_path))
    loader.async_setup(hass)
    hass.config.skip_pip = True

    async def call(domain, action, entity_id, **data):
        await hass.services.async_call(
            domain, action, {"entity_id": entity_id, **data}, blocking=True
        )
        await hass.async_block_till_done()

    try:
        assert await bootstrap.async_from_config_dict(config, hass) is hass
        await hass.async_start()
        await hass.async_block_till_done()

        yield hass, call
    finally:
        await hass.async_stop(force=True)


def expand_blueprint(file, inputs):
    blueprint = Blueprint(
        load_yaml_dict(DASHBOARD / "blueprints" / file),
        expected_domain="automation",
        schema=BLUEPRINT_SCHEMA,
    )
    instance = BlueprintInputs(
        blueprint, {"use_blueprint": {"path": file, "input": inputs}}
    )
    instance.validate()
    return instance.async_substitute()


@pytest.mark.asyncio
async def test_salt_and_resin_share_observed_cycles_but_keep_separate_baselines(tmp_path):
    config = load_yaml_dict(DASHBOARD / "runxin-salt-package.yaml")
    async with running_ha(config, tmp_path) as (hass, call):
        assert hass.states.get(ESTIMATE).state == "unavailable"
        assert hass.states.get(RESIN_ESTIMATE).state == "unavailable"
        await call("input_number", "set_value", DOSE, value=2.5)
        await call("input_number", "set_value", KG, value=10)
        await call("script", "turn_on", CORRECT)
        await call("counter", "increment", CYCLES)
        assert float(hass.states.get(ESTIMATE).state) == 7.5

        await call("input_number", "set_value", KG, value=9)
        await call("script", "turn_on", CORRECT)
        assert float(hass.states.get(ESTIMATE).state) == 9
        assert hass.states.get(CYCLES).state == "1"
        await call("input_number", "set_value", RESIN_INPUT, value=200)
        await call("script", "turn_on", RESIN_CORRECT)
        assert hass.states.get(RESIN_ESTIMATE).state == "200"

        # Editing the nominal dose alone must not reinterpret past cycles.
        await call("input_number", "set_value", DOSE, value=5)
        await call("input_number", "set_value", RESIN_INPUT, value=0)
        await call("counter", "increment", CYCLES)
        assert float(hass.states.get(ESTIMATE).state) == 6.5
        assert hass.states.get(RESIN_ESTIMATE).state == "201"

        # A resin change resets the resin baseline only when explicitly saved.
        await call("script", "turn_on", RESIN_CORRECT)
        assert hass.states.get(RESIN_ESTIMATE).state == "0"
        assert hass.states.get(CYCLES).state == "2"
        assert float(hass.states.get(ESTIMATE).state) == 6.5

        await call("counter", "reset", CYCLES)
        assert hass.states.get(ESTIMATE).state == "unavailable"
        assert hass.states.get(RESIN_ESTIMATE).state == "unavailable"
        for _ in range(3):
            await call("counter", "increment", CYCLES)
        assert hass.states.get(ESTIMATE).state == "unavailable"
        assert hass.states.get(RESIN_ESTIMATE).state == "unavailable"

        await call("script", "turn_on", CORRECT)
        await call("script", "turn_on", RESIN_CORRECT)
        await call("counter", "increment", CYCLES)
        await call("counter", "increment", CYCLES)
        assert float(hass.states.get(ESTIMATE).state) == 0
        assert hass.states.get(RESIN_ESTIMATE).state == "2"
        # A decrease above both baselines would previously have raised salt.
        await call("counter", "decrement", CYCLES)
        assert hass.states.get(ESTIMATE).state == "unavailable"
        assert hass.states.get(RESIN_ESTIMATE).state == "unavailable"
    async with running_ha(config, tmp_path) as (hass, call):
        # The invalidation persists, as does the counter, across an HA restart.
        assert hass.states.get(CYCLES).state == "4"
        await call("counter", "increment", CYCLES)
        assert hass.states.get(ESTIMATE).state == "unavailable"
        assert hass.states.get(RESIN_ESTIMATE).state == "unavailable"


@pytest.mark.asyncio
async def test_legacy_pause_two_cannot_count_as_a_regeneration(tmp_path):
    def observer(phase):
        return expand_blueprint("runxin-observed-regeneration.yaml", {
            "operating_status": STATION, "final_phase": phase, "cycle_counter": CYCLES,
        })

    config = {
        "counter": {"runxin_salt_observed_cycles": {}},
        "automation": [observer("pause_2"), observer("fast_rinse")],
    }
    async with running_ha(config, tmp_path) as (hass, _):
        for station, expected in [("pause_2", 0), ("in_service", 0), ("fast_rinse", 0), ("in_service", 1)]:
            hass.states.async_set(STATION, station)
            await hass.async_block_till_done()
            assert hass.states.get(CYCLES).state == str(expected)


@pytest.mark.asyncio
async def test_salt_alert_latches_across_disconnects_and_rearms_after_off(tmp_path):
    notifications = "counter.test_salt_notifications"
    automation = expand_blueprint("runxin-salt-alert.yaml", {
        "salt_signal": SALT_SIGNAL, "alert_latch": ALERT_LATCH, "notify_in_ha": False,
        "notify_actions": [{"action": "counter.increment", "target": {"entity_id": notifications}}],
    })
    automation["alias"] = "Test salt alert"
    # Inject an already aged sample without waiting a minute for the state timer.
    automation["triggers"][0]["for"] = {"milliseconds": 25}
    config = {
        "automation": [automation],
        "counter": {"test_salt_notifications": {}},
        "input_boolean": {"runxin_test_alert": {}},
    }
    async with running_ha(config, tmp_path) as (hass, call):
        async def change(state, expected, latch, *, age=61):
            hass.states.async_set(SALT_SIGNAL, state, timestamp=time() - age)
            await asyncio.sleep(0.05)
            await hass.async_block_till_done()
            assert hass.states.get(notifications).state == str(expected)
            assert hass.states.get(ALERT_LATCH).state == latch

        await change("off", 0, "off")
        await call("automation", "trigger", "automation.test_salt_alert")
        assert hass.states.get(notifications).state == "1"
        assert hass.states.get(ALERT_LATCH).state == "off"
        await change("on", 1, "off", age=0)  # A transient warning is ignored.
        await change("off", 1, "off")
        await change("on", 2, "on")
        await change("unavailable", 2, "on")
        await change("on", 2, "on")
        await change("off", 2, "off")
        await change("on", 3, "on")
    async with running_ha(config, tmp_path) as (hass, _):
        assert hass.states.get(ALERT_LATCH).state == "on"
        hass.states.async_set(SALT_SIGNAL, "on", timestamp=time() - 61)
        await asyncio.sleep(0.05)
        await hass.async_block_till_done()
        assert hass.states.get(notifications).state == "3"


@pytest.mark.asyncio
@pytest.mark.parametrize(
    ("file", "inputs"),
    [
        ("runxin-salt-alert.yaml", {"salt_signal": SALT_SIGNAL, "alert_latch": ALERT_LATCH}),
        (
            "runxin-salt-alert.yaml",
            {
                "salt_signal": SALT_SIGNAL,
                "alert_latch": ALERT_LATCH,
                "notify_in_ha": False,
                "notify_actions": [
                    {"action": "notify.mobile_app_test_phone",
                     "data": {"title": "{{ runxin_alert_title }}", "message": "{{ runxin_alert_message }}"}}
                ],
            },
        ),
        (
            "runxin-observed-regeneration.yaml",
            {
                "operating_status": "sensor.test_station",
                "final_phase": "fast_rinse",
                "cycle_counter": CYCLES,
            },
        ),
    ],
)
async def test_salt_blueprints_instantiate_as_native_automations(file, inputs):
    PLATFORM_SCHEMA(expand_blueprint(file, inputs))
