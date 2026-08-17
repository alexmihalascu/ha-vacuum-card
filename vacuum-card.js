const VERSION = "0.1.0";

const STATE_LABEL = {
  cleaning: "Curăță",
  paused: "Pauză",
  returning: "Se întoarce",
  docked: "Andocat",
  idle: "Inactiv",
  error: "Eroare",
};

const FAN_LABEL = { gentle: "Gentle", normal: "Normal", strong: "Strong" };

class VacuumCard extends HTMLElement {
  setConfig(config) {
    if (!config?.entity) throw new Error("Definește entitatea vacuum pentru robotul de aspirare");
    this.config = { name: "Robot aspirator", room: "", sensors: {}, fan_speeds: ["gentle", "normal", "strong"], ...config };
    this.attachShadow({ mode: "open" });
  }

  set hass(hass) { this._hass = hass; this.render(); }
  getCardSize() { return 7; }
  getGridOptions() { return { columns: 12, rows: 9, min_columns: 6, min_rows: 8 }; }

  state() { return this._hass?.states[this.config.entity]; }
  sensor(key) {
    const id = this.config.sensors[key];
    return id ? this._hass?.states[id] : undefined;
  }
  num(key) {
    const v = Number(this.sensor(key)?.state);
    return Number.isFinite(v) ? v : null;
  }

  async call(service, data) {
    await this._hass.callService("vacuum", service, { entity_id: this.config.entity, ...data });
  }
  toggleClean() {
    const s = this.state()?.state;
    return this.call(s === "cleaning" ? "pause" : "start");
  }
  setFan(speed) { return this.call("set_fan_speed", { fan_speed: speed }); }

  render() {
    const s = this.state();
    if (!s || !this.shadowRoot) return;
    const st = s.state;
    const cleaning = st === "cleaning";
    const error = st === "error";
    const label = STATE_LABEL[st] || (st ? st[0].toUpperCase() + st.slice(1) : "—");
    const battery = this.num("battery");
    const pct = Math.max(0, Math.min(100, battery ?? 0));
    const fan = s.attributes.fan_speed;
    const ACCENT = error ? "#e53935" : cleaning ? "#00b8a9" : "#43a047";

    const area = this.sensor("area");
    const time = this.sensor("time");
    const filter = this.num("filter");
    const sideBrush = this.num("side_brush");
    const rollBrush = this.num("roll_brush");
    const hrs = (min) => (min == null ? "—" : (min / 60).toFixed(0) + "h");
    const low = (min) => min != null && min < 24 * 60;

    const fanSpeeds = this.config.fan_speeds;

    this.shadowRoot.innerHTML = `<style>
      :host{display:block;height:100%}ha-card{height:100%;box-sizing:border-box;overflow:hidden;position:relative;padding:20px;border-radius:26px;background:linear-gradient(160deg,var(--ha-card-background,var(--card-background-color)) 30%,color-mix(in srgb,${ACCENT} 12%,var(--ha-card-background,var(--card-background-color))));transition:background .5s ease}
      ha-card:before{content:"";position:absolute;width:280px;height:280px;border-radius:50%;right:-110px;top:-130px;background:${ACCENT};filter:blur(58px);opacity:${cleaning ? ".22" : ".08"};animation:${cleaning ? "breathe 2.4s ease-in-out infinite" : "none"}}@keyframes breathe{50%{transform:scale(1.22);opacity:.32}}
      .head,.title,.status,.actions,.modes,.facts,.maint{display:flex;align-items:center}.head{position:relative;justify-content:space-between}.title{gap:11px}.title ha-icon{--mdc-icon-size:30px;color:${ACCENT}}.title strong{display:block;font-size:18px}.title small{opacity:.62}.status{gap:7px;padding:7px 12px;border-radius:99px;font-weight:700;background:color-mix(in srgb,${ACCENT} 15%,transparent);color:${error ? "#c62828" : cleaning ? "#00897b" : "var(--secondary-text-color)"}}.status i{width:9px;height:9px;border-radius:50%;background:currentColor;animation:${cleaning ? "pulse 1.5s infinite" : "none"}}@keyframes pulse{70%{box-shadow:0 0 0 10px transparent}0%{box-shadow:0 0 0 0 currentColor}}
      .dial{position:relative;width:210px;height:210px;margin:16px auto 8px;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 32% 26%,color-mix(in srgb,var(--card-background-color) 100%,white 6%),color-mix(in srgb,var(--card-background-color) 84%,black 10%));box-shadow:0 1px 0 rgba(255,255,255,.35) inset,0 -8px 16px rgba(0,0,0,.14) inset,0 10px 24px rgba(0,0,0,.16)}
      .ring{position:absolute;inset:9px;border-radius:50%;background:conic-gradient(from 0deg,${ACCENT} calc(${pct} * 1%),color-mix(in srgb,var(--secondary-text-color) 16%,transparent) 0,transparent 0);mask:radial-gradient(circle,transparent 60%,#000 61%);transition:background .7s ease}
      .center{text-align:center;z-index:1}.bot{height:36px;color:${ACCENT};animation:${cleaning ? "spin 2.2s linear infinite" : "none"}}@keyframes spin{to{transform:rotate(360deg)}}.batt{font-size:44px;font-weight:300;line-height:1;margin-top:4px}.batt sup{font-size:16px}.caption{font-size:12px;opacity:.64;margin-top:5px}
      .facts{justify-content:center;gap:30px;margin:10px 0 14px}.fact{text-align:center}.fact b{display:block;font-size:16px}.fact span{font-size:11px;opacity:.62}
      .actions{justify-content:center;gap:8px;margin-bottom:12px}.act{border:0;width:44px;height:44px;border-radius:50%;background:var(--card-background-color);color:var(--primary-text-color);font-size:20px;cursor:pointer;transition:.2s;box-shadow:0 2px 6px rgba(0,0,0,.14),0 0 0 1px color-mix(in srgb,var(--secondary-text-color) 14%,transparent) inset}.act:active{transform:scale(.9)}.act.primary{color:white;background:${ACCENT};width:52px;height:52px;font-size:24px}.act ha-icon{pointer-events:none}
      .modes{gap:9px;margin-bottom:14px}.mode{flex:1;border:0;border-radius:14px;padding:9px 8px;background:color-mix(in srgb,var(--secondary-text-color) 9%,transparent);color:var(--primary-text-color);font-weight:700;cursor:pointer;font-size:13px}.mode.active{color:white;background:${ACCENT}}
      .maint{justify-content:space-between;gap:8px;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--secondary-text-color) 14%,transparent)}.m{text-align:center;flex:1}.m b{display:block;font-size:13px}.m span{font-size:10px;opacity:.6}.m.low b{color:#e53935}
    </style><ha-card>
      <div class="head"><div class="title"><ha-icon icon="mdi:robot-vacuum"></ha-icon><div><strong>${this.config.name}</strong><small>${this.config.room}</small></div></div><div class="status"><i></i>${label}</div></div>
      <div class="dial"><div class="ring"></div><div class="center"><ha-icon class="bot" icon="mdi:robot-vacuum"></ha-icon><div class="batt">${battery ?? "—"}${battery != null ? "<sup>%</sup>" : ""}</div><div class="caption">baterie</div></div></div>
      <div class="facts"><div class="fact"><b>${area ? Number(area.state).toFixed(1) : "—"} m²</b><span>Arie curățată</span></div><div class="fact"><b>${time ? Number(time.state).toFixed(0) : "—"} min</b><span>Timp curățare</span></div></div>
      <div class="actions">
        <button class="act" data-cmd="stop" title="Stop"><ha-icon icon="mdi:stop"></ha-icon></button>
        <button class="act" data-cmd="locate" title="Localizează"><ha-icon icon="mdi:map-marker-question"></ha-icon></button>
        <button class="act primary" data-cmd="toggle" title="${cleaning ? "Pauză" : "Start"}"><ha-icon icon="${cleaning ? "mdi:pause" : "mdi:play"}"></ha-icon></button>
        <button class="act" data-cmd="home" title="Înapoi la dock"><ha-icon icon="mdi:home-import-outline"></ha-icon></button>
        <button class="act" data-cmd="spot" title="Curățare spot"><ha-icon icon="mdi:target"></ha-icon></button>
      </div>
      <div class="modes">${fanSpeeds.map((f) => `<button class="mode" data-fan="${f}">${FAN_LABEL[f] || f}</button>`).join("")}</div>
      <div class="maint">
        <div class="m ${low(filter) ? "low" : ""}"><b>${hrs(filter)}</b><span>Filtru</span></div>
        <div class="m ${low(sideBrush) ? "low" : ""}"><b>${hrs(sideBrush)}</b><span>Perie lat.</span></div>
        <div class="m ${low(rollBrush) ? "low" : ""}"><b>${hrs(rollBrush)}</b><span>Perie princ.</span></div>
      </div>
    </ha-card>`;

    this.shadowRoot.querySelectorAll(".mode").forEach((b) => {
      if (b.dataset.fan === fan) b.classList.add("active");
      b.onclick = () => this.setFan(b.dataset.fan);
    });
    this.shadowRoot.querySelector('[data-cmd="toggle"]').onclick = () => this.toggleClean();
    this.shadowRoot.querySelector('[data-cmd="stop"]').onclick = () => this.call("stop");
    this.shadowRoot.querySelector('[data-cmd="home"]').onclick = () => this.call("return_to_base");
    this.shadowRoot.querySelector('[data-cmd="locate"]').onclick = () => this.call("locate");
    this.shadowRoot.querySelector('[data-cmd="spot"]').onclick = () => this.call("clean_spot");
  }
}

customElements.define("vacuum-card", VacuumCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: "vacuum-card", name: "Vacuum Card", description: "Card animat pentru roboți de aspirare" });
console.info(`%c VACUUM-CARD %c v${VERSION} `, "color:white;background:#00897b;font-weight:700", "color:#00897b;background:white");
