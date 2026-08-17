# Vacuum Card

Animated Home Assistant Lovelace card for robot vacuums.

## Installation

Add this repository to HACS as a custom **Dashboard** repository and install it.

```yaml
type: custom:vacuum-card
entity: vacuum.mhl_robo
name: Rowenta X-Plorer 75s
room: Sufragerie
sensors:
  battery: sensor.mhl_robo_battery
  area: sensor.mhl_robo_cleaning_area
  time: sensor.mhl_robo_cleaning_time
  filter: sensor.mhl_robo_filter_lifetime
  side_brush: sensor.mhl_robo_side_brush_lifetime
  roll_brush: sensor.mhl_robo_rolling_brush_lifetime
fan_speeds: [gentle, normal, strong]
```

The card provides live battery level, session area/time, start/pause/stop/home/locate/spot controls, fan speed selection, and a maintenance summary (filter and brush life remaining).

## License

MIT
