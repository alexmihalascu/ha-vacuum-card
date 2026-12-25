# Vacuum Card

Animated Home Assistant Lovelace card for robot vacuums.

![Robot vacuum card while cleaning, with demo data](screenshot.png)

## Installation

Add this repository to HACS as a custom **Dashboard** repository and install it.

```yaml
type: custom:vacuum-card
entity: vacuum.robot
name: Rowenta X-Plorer 75s
room: Sufragerie
sensors:
  battery: sensor.robot_battery
  area: sensor.robot_cleaning_area
  time: sensor.robot_cleaning_time
  filter: sensor.robot_filter_lifetime
  side_brush: sensor.robot_side_brush_lifetime
  roll_brush: sensor.robot_rolling_brush_lifetime
fan_speeds: [gentle, normal, strong]
```

The card provides live battery level, session area/time, start/pause/stop/home/locate/spot controls, fan speed selection, and a maintenance summary (filter and brush life remaining).

## License

MIT
