# Runxin Local dashboard

[English](dashboard.md) | [Català](dashboard.ca.md) | [Español](dashboard.es.md) · [Documentation](index.md)

This optional dashboard builds one view per configured Runxin Local softener from Home Assistant's entity registry. Renamed entities, different room names and multiple softeners work without editing any integration entity IDs. It follows the viewer's Home Assistant language (English, Catalan and Spanish; English for other languages) and uses the units reported by the entities.

## Install

1. Configure [Runxin Local](installation.md) in Home Assistant 2026.10.0 or later and check that it has readings. Enable device diagnostic entities if you want to include their phase timers, clock drift or maintenance data. The dashboard only includes registered, enabled entities.
2. For the complete layout, install [Mushroom](https://github.com/piitaya/lovelace-mushroom) and [ApexCharts Card](https://github.com/RomRider/apexcharts-card) from HACS as dashboard resources. Use versions compatible with your Home Assistant frontend. Without them, the dashboard uses native tiles, a statistics graph and history graphs. It does not require any other custom card.
3. Copy [runxin-dashboard.js](../examples/dashboard/runxin-dashboard.js) to `/config/www/runxin-dashboard.js`. Register `/local/runxin-dashboard.js` as a **JavaScript module** under **Settings → Dashboards → Resources**. Enable Advanced mode in your profile if you do not see Resources. Reload the browser after adding or updating the resource.
4. Create a **separate** dashboard, open its raw configuration editor and paste [dashboard.yaml](../examples/dashboard/dashboard.yaml):

   ```yaml
   strategy:
     type: custom:runxin-local
   ```

   To limit this dashboard to one device, add `device_id:` under `strategy` with the value after `/config/devices/device/` in that device's Home Assistant URL. Otherwise all discovered Runxin Local devices get their own tab. Switch the language in your HA profile and reload the dashboard to see translated headings, alerts and confirmations.

After enabling or renaming entities, reload the dashboard. If the native fallback remains after installing Mushroom or ApexCharts, check that their JavaScript resources are registered and loaded, then reload the browser. When updating the strategy you can change the resource URL to `/local/runxin-dashboard.js?v=2` to refresh a cached copy.

## Data and controls

- **Daily consumption** shows daily changes from Recorder statistics for the integration's daily counter. **Flow** shows 12 hours of history; **remaining capacity** shows seven days. Keep these entities in [Recorder](https://www.home-assistant.io/integrations/recorder/) and allow data to accumulate. Native fallback charts do not use the same aggregation or styling as ApexCharts.
- **Regeneration and clock** use the existing integration controls. The regeneration shortcut asks for confirmation, and Runxin Local checks the controller's state before sending the command. A missing reading is not shown as zero. Controls absent for the selected model are omitted.
- **I added a 25 kg bag** is available where Runxin Local exposes the salt setting. Use it after physically adding a bag. It sets the controller's added-salt value to **25 kg**. It does not increment the previous value or measure the tank. The controller's salt alarms are shown separately.
- **Resin** shows the configured volume and reminder threshold when present. Neither value is a physical measurement or a count of completed cycles.

## Optional household estimates

The original dashboard also used household helpers for a rolling average and autonomy, observed regeneration history, estimates of salt and resin, and salt calibration. Those helpers do not come from the controller. The dashboard does not create them, sample the device itself or guess which scripts to call.

If you already track those values, copy [dashboard-with-helpers.yaml](../examples/dashboard/dashboard-with-helpers.yaml) and replace or remove the example **helper** IDs. All Runxin Local entities are still detected automatically. Set `device_id` or use `helpers_by_device: { DEVICE_ID: { … } }` when using several devices. Shared `helpers` apply only when one device is selected or detected.

| Feature | Required local entities and behaviour |
|---|---|
| Rolling average and autonomy | `water_7_days`: Recorder-based statistics sensor over seven days, providing consumed volume and `age_coverage_ratio`. It must use the same volume unit as remaining capacity. The Mushroom summary waits for at least one day of comparable history and divides remaining capacity by the daily average. |
| Known regenerations | `known_regenerations`: observed total plus any historical offset. Optionally add `tracked_regenerations`, `previous_regenerations` and `last_regeneration`. Derive the count from observed cycles, not button presses. It can miss cycles while HA is offline. The one-cycle historical shortcut only changes the selected local helper. |
| Salt estimate | `salt_initialized` and `salt_stock`. Optionally add `salt_used`, `salt_per_cycle` and `salt_cycles`. Calibrate the estimate from physical stock and your controller's consumption; there is no universal dose per cycle. |
| Salt calibration | The estimate's initialization flag, `salt_calibration_kg`, `salt_calibration_cycles` and `calibrate_salt`. The supplied script should initialize **only local helpers** with the entered values. |
| 25 kg with local tracking | `register_salt_bag` optionally replaces the direct write. Use your own script for this same device: write the 25 kg setting once, check the result, then update the local records. It should not register the refill if the write failed. |
| Estimated resin progress | `resin_life`, `resin_remaining`: your own estimates to the configured reminder, derived from comparable observed cycle counts. The native threshold is not an actual lifetime guarantee. |

See [Usage](usage.md) for data meanings, units and model-specific controls.
