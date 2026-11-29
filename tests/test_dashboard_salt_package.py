"""Exercise the optional dashboard YAML with Home Assistant's own loader."""

from pathlib import Path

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


@pytest.mark.asyncio
async def test_salt_and_resin_share_observed_cycles_but_keep_separate_baselines(tmp_path):
    config = load_yaml_dict(DASHBOARD / "runxin-salt-package.yaml")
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
    finally:
        await hass.async_stop(force=True)


@pytest.mark.asyncio
@pytest.mark.parametrize(
    ("file", "inputs"),
    [
        ("runxin-salt-alert.yaml", {"salt_signal": "binary_sensor.test_salt"}),
        (
            "runxin-salt-alert.yaml",
            {
                "salt_signal": "binary_sensor.test_salt",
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
    blueprint = Blueprint(
        load_yaml_dict(DASHBOARD / "blueprints" / file),
        expected_domain="automation",
        schema=BLUEPRINT_SCHEMA,
    )
    instance = BlueprintInputs(
        blueprint, {"use_blueprint": {"path": file, "input": inputs}}
    )
    instance.validate()
    PLATFORM_SCHEMA(instance.async_substitute())
