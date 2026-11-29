# Runxin Local dashboard

[English](dashboard.md) | [Català](dashboard.ca.md) | [Español](dashboard.es.md) · [Documentation](index.md)

This optional dashboard builds one view per configured Runxin Local softener from Home Assistant's entity registry. Renamed entities, different room names and multiple softeners work without editing any integration entity IDs. It follows the viewer's Home Assistant language (English, Catalan and Spanish; English for other languages) and uses the units reported by the entities.

## What the dashboard shows

With **one softener**, start with the base dashboard: it finds the device and needs no entity or device IDs.

| Setup | What you see |
| --- | --- |
| **Base dashboard (no helpers)** | Current status, local connection, device alerts, and the available capacity, consumption and flow graphs. Estimated autonomy appears when the model supplies the necessary readings and there is enough recorded history. |
| **Optional maintenance** | Everything in the base dashboard, plus estimated salt remaining at the top and remaining resin cycles up to the controller's reminder. Install and calibrate the [maintenance package](#optional-maintenance-package) or [reuse your existing helpers](#optional-household-estimates). The salt and resin estimates are not physical measurements. |

Mushroom and ApexCharts change the presentation in either setup; without them the dashboard uses native cards and graphs. [Phone alerts](#salt-warning-notifications) can be configured independently, even without a dashboard.

Mobile examples from a Ypsilon G6, with Mushroom and ApexCharts enabled in both setups. The maintenance example uses existing helpers. The available cards depend on the model.

| Basic dashboard | With maintenance tracking |
| --- | --- |
| <a href="assets/dashboard/basic.webp"><img src="assets/dashboard/basic.webp" width="280" alt="Basic dashboard showing the operating status, local connection, estimated autonomy and remaining capacity graph"></a> | <a href="assets/dashboard/maintenance-overview.webp"><img src="assets/dashboard/maintenance-overview.webp" width="280" alt="Dashboard with estimated salt remaining directly below the current status"></a> |

## Install

1. Configure [Runxin Local](installation.md) in Home Assistant 2026.10.0 or later and check that it has readings. Enable device diagnostic entities if you want to include their phase timers, clock drift or maintenance data. The dashboard only includes registered, enabled entities.
2. For the complete layout, install [Mushroom](https://github.com/piitaya/lovelace-mushroom) and [ApexCharts Card](https://github.com/RomRider/apexcharts-card) from HACS as dashboard resources. Use versions compatible with your Home Assistant frontend. Without them, the dashboard uses native tiles, a statistics graph and history graphs. The estimate cards are included in the dashboard module and need no other resource.
3. Copy [runxin-dashboard.js](../examples/dashboard/runxin-dashboard.js) to `/config/www/runxin-dashboard.js`. Register `/local/runxin-dashboard.js` as a **JavaScript module** under **Settings → Dashboards → Resources**. Enable Advanced mode in your profile if you do not see Resources. Reload the browser after adding or updating the resource.
4. Under **Settings → Dashboards → Add dashboard**, choose **Runxin Local** in **Community dashboards** if it is listed. Otherwise create a **separate** dashboard, open its raw configuration editor and paste [dashboard.yaml](../examples/dashboard/dashboard.yaml):

   ```yaml
   strategy:
     type: custom:runxin-local
   ```

   With one softener, no further configuration is needed. With several devices, to display only one, add `device_id:` under `strategy` with the value after `/config/devices/device/` in that device's Home Assistant URL. Otherwise all discovered Runxin Local devices get their own tab. Switch the language in your HA profile and reload the dashboard to see translated headings, alerts and confirmations.

After enabling or renaming entities, reload the dashboard. If the native fallback remains after installing Mushroom or ApexCharts, check that their JavaScript resources are registered and loaded, then reload the browser. When updating the strategy you can change the resource URL to `/local/runxin-dashboard.js?v=2` to refresh a cached copy. The dashboard waits briefly for configured Mushroom and ApexCharts resources, then uses native cards if a resource does not load.

On the first run, check that the view shows your device and its charts; there may be no data yet if history is empty. If your model supports regeneration, open the confirmation and cancel it. The shortcut only appears while the device is in service and, if a vacation sensor is available, while vacation is off.

## Add Runxin as a tab

On the existing dashboard, open **Edit dashboard → ⋮ → Raw configuration editor**. Add the contents of [view.yaml](../examples/dashboard/view.yaml) as a new entry under `views:`, keeping the other tabs intact. Choose a `path` that is not already in use. Keep `title`, `path` and `icon` at the tab level and put options and any `helpers` under `strategy:`. A tab displays one softener; if several are registered, set `device_id` under `strategy` before controls are shown.

**Edit this tab from the dashboard’s raw configuration editor.** Home Assistant generates its cards from `strategy:`. If you change and save the title, icon or other settings with the tab’s pencil icon, the visual editor can remove that block. If the tab becomes empty, restore `strategy:` with your options and `helpers` to bring the cards back with their existing data. The generated cards cannot be rearranged individually in the visual editor.

## Data and controls

The overview shows the local link, active alerts and estimated autonomy. The source data and graphs are under **Capacity and consumption**. Cards group the regeneration settings, clock and phase durations; controls stay separate.

- **Daily consumption** shows daily changes from Recorder statistics for the integration's daily counter. **Flow** shows 12 hours of history; **remaining capacity** shows seven days. Keep these entities in [Recorder](https://www.home-assistant.io/integrations/recorder/) and allow data to accumulate. Native fallback charts do not use the same aggregation or styling as ApexCharts.
- **Estimated autonomy** is enabled when the device has daily consumption and remaining capacity readings. It divides the current capacity by the daily average from Recorder, using up to seven days and at least 24 consecutive hours of usable statistics. It does not need a helper. If Recorder has no suitable data, consumption is zero, or the current capacity is unavailable, the panel leaves the number of days blank. The result is an estimate based on recent use; it does not predict the controller’s next regeneration date. The daily chart can show several days even when the autonomy estimate uses fewer hours: the estimate starts from the most recent continuous run of usable hourly statistics. The weekly average reported by the controller is separate from this calculation.
- **Regeneration and clock** use the existing integration controls. The regeneration shortcut asks for confirmation, and Runxin Local checks the controller's state before sending the command. A missing reading is not shown as zero. Controls absent for the selected model are omitted.
- **I added a 25 kg bag** is available where Runxin Local exposes the salt setting. Use it after physically adding a bag. It sets the controller's added-salt value to **25 kg**. It does not increment the previous value or measure the tank. The controller's salt alarms are shown separately.
- **Resin** shows the configured volume and reminder threshold when present. Neither value is a physical measurement or a count of completed cycles.

## Salt warning notifications

Copy the [salt notification blueprint](../examples/dashboard/blueprints/runxin-salt-alert.yaml) to `/config/blueprints/automation/runxin_local/` and reload automations. In **Settings → Devices & services → Helpers**, create a **Toggle**. In the automation, select the controller alarm or reminder and assign the toggle under **Toggle that remembers the active warning**. If you follow both signals, use a separate toggle and automation for each. If you installed an earlier version of this blueprint, add the toggle to your existing automation before enabling it again.

The automation notifies once after the signal stays on for one minute. A periodic check also catches warnings already active after a restart or reload. The toggle remembers the warning through connection losses and is cleared when the controller reports `off`. If the signal clears and reactivates entirely while offline, Home Assistant cannot distinguish the two warnings. The estimate is not part of the trigger.

The default action creates a Home Assistant notification. Add a **Companion App** action under **Additional notification actions** for a mobile push. Turn off **Keep a notification in Home Assistant** if you only want the push. Select your own phone and set the title and message in the language you prefer. The action can reuse these data fields:

```yaml
title: "{{ runxin_alert_title }}"
message: "{{ runxin_alert_message }}"
```

Use **Run actions** to test delivery without simulating a warning or sending a command to the softener. The test sends a message without changing the remembered warning state.

## Optional maintenance package

**Estimated salt remaining** appears under **Current status**. An estimated 10 kg and an active controller warning can coexist. The estimate follows the local stock model; the warning is a separate signal from the controller. A warning does not set the estimate to zero.

1. For **one softener**, install the [maintenance package](../examples/dashboard/runxin-salt-package.yaml) as `/config/packages/runxin_salt.yaml`. If you have not enabled [packages](https://www.home-assistant.io/docs/configuration/packages/), add `packages: !include_dir_named packages` under `homeassistant:` in `configuration.yaml`. Validate the configuration and restart HA.
2. Copy the [observed cycle blueprint](../examples/dashboard/blueprints/runxin-observed-regeneration.yaml) to `/config/blueprints/automation/runxin_local/`, reload automations and create one from the blueprint. Select the softener's **Operating status**, `counter.runxin_salt_observed_cycles`, and the last phase you have **observed** before your unit returns to service. Polling or downtime can miss a transition. An existing reliable counter can be reused by adapting the package references; do not increment the same counter from two observers. Do not select **Pause 2**: leaving vacation mode can also end that phase. If an earlier version used it, edit the automation and select a verified final phase before resuming the counter.
3. Use [dashboard-with-maintenance.yaml](../examples/dashboard/dashboard-with-maintenance.yaml) or add `maintenance_package: true` under `strategy:`. For salt only, use `salt_package: true`. If you have multiple softeners, also set `device_id` for the softener using this package. The dashboard uses the package's default entity IDs; use the `helpers` configuration if you have renamed them.
4. In **Salt**, enter the nominal salt used per regeneration and your current estimate of the kilograms in the tank. Click **Correct salt estimate** to save those values and the current count as the new reference. Repeat after checking the tank or adding salt. The correction does not reset the counter or write to the controller. A dose change takes effect when you save a new reference.
5. To track resin, enable the device’s **Resin maintenance regeneration threshold** diagnostic if it is available. In **Resin and maintenance**, enter how many cycles you estimate the current resin has already run and select **Save resin estimate**. Leave it uncalibrated if you do not have a starting estimate. After physically replacing the resin, save a new estimate of zero. This only changes the local resin baseline and leaves the salt baseline and the shared counter intact.

Both estimates follow the same observed cycles. When the threshold is a positive value, the dashboard shows the cycles and percentage left to the configured reminder. Without a usable threshold it shows the estimated cycles used. This does not measure the resin’s condition.

<a href="assets/dashboard/maintenance-resin.webp"><img src="assets/dashboard/maintenance-resin.webp" width="280" alt="Resin card showing its volume, the reminder threshold, and the estimated percentage and cycles remaining"></a>

Example with existing helpers: resin volume, reminder threshold, and the estimated percentage and cycles left until the reminder.

If the shared counter decreases while Home Assistant is running, the package clears both saved references. The estimates stay unavailable until you save new reference values for salt and resin, even after the counter catches up.

If you installed the salt preview already, replace the existing package file in place and restart Home Assistant, keeping the same entities and automation. Then change the dashboard option to `maintenance_package: true` to add resin.

The **I added a 25 kg bag** action reports the amount to the controller separately. The package does not assume this adds exactly 25 kg to the local estimate. If you have your own salt model, use its `salt_stock` helper instead and optionally provide `salt_corrected_kg` and `correct_salt` for your local correction.

## Optional household estimates

If you already have a rolling average, a regeneration history, or your own salt and resin estimates, keep those helpers. The dashboard can display them instead of the corresponding built-in estimate. Assign local scripts explicitly.

If you already track those values, copy [dashboard-with-helpers.yaml](../examples/dashboard/dashboard-with-helpers.yaml) and replace or remove the example **helper** IDs. All Runxin Local entities are still detected automatically. Set `device_id` or use `helpers_by_device: { DEVICE_ID: { … } }` when using several devices. Shared `helpers` apply only when one device is selected or detected.

| Feature | Required local entities and behaviour |
|---|---|
| Rolling average and autonomy | `water_7_days`: Optional override for Recorder. Use a seven-day statistics sensor that reports consumed volume in the same unit as remaining capacity and supplies `age_coverage_ratio`. |
| Known regenerations | `known_regenerations`: observed total plus any historical offset. Optionally add `tracked_regenerations`, `previous_regenerations` and `last_regeneration`. Derive the count from observed cycles, not button presses. It can miss cycles while HA is offline. The one-cycle historical shortcut only changes the selected local helper. |
| Salt estimate | `salt_initialized` and `salt_stock`. Optionally add `salt_used`, `salt_per_cycle` and `salt_cycles`. Calibrate the estimate from physical stock and your controller's consumption; there is no universal dose per cycle. |
| Salt calibration | The estimate's initialization flag, `salt_calibration_kg`, `salt_calibration_cycles` and `calibrate_salt`. The supplied script should initialize **only local helpers** with the entered values. |
| 25 kg with local tracking | `register_salt_bag` optionally replaces the direct write. Use your own script for this same device: write the 25 kg setting once, check the result, then update the local records. It should not register the refill if the write failed. |
| Estimated resin progress | `resin_life`, `resin_remaining`: your own estimates to the configured reminder, derived from comparable observed cycle counts. The native threshold is not an actual lifetime guarantee. |

If you already have an autonomy sensor, map its numeric state in days to `autonomy_days` (which takes precedence over `water_7_days`) and optionally map `water_daily_average`. An unavailable household estimate displays as missing. If you already have a resin threshold helper, map it to `resin_threshold`.

To try the panel alongside an existing one, paste the helper mapping into a separate dashboard. Keep your original dashboard, helpers and automations. If you already track regeneration or salt, leave the optional package and its counter off. If the configured `register_salt_bag` script is unavailable or not assigned to the device, the dashboard shows an explanation instead of offering the direct write.

See [Usage](usage.md) for data meanings, units and model-specific controls.
