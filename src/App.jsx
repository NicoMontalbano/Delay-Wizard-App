import { useState, useEffect } from "react";

/* ============================================================
   DELAY CALC — PWA build (Audio Service Tool)
   Versione adattata per Progressive Web App:
   - localStorage al posto di window.storage
   - resto identico alla v2 (unità m/ft + °C/°F, opzioni,
     delay A/B, estetica scuro raffinato)
   ============================================================ */

const C = {
  bg: "#0b0e14", panel: "#121620", panelSoft: "#0e121a", field: "#0a0d13",
  border: "#222a38", borderSoft: "#1a212c", text: "#dde3ec", label: "#8593a6",
  muted: "#566173", accent: "#6db5c9", amber: "#c79a5b", sage: "#8ab38a", sageSoft: "#8ab38a1a",
};

const FT_PER_M = 3.28084;
const FREQ_CHIPS = [63, 125, 250, 1000, 4000, 8000, 16000];

function loadPrefs() {
  try {
    const raw = localStorage.getItem("delaycalc-prefs");
    if (raw) return JSON.parse(raw);
  } catch (e) { /* prima apertura */ }
  return {};
}

function Switch({ on, onToggle, color }) {
  return (
    <div onClick={(e) => { e.stopPropagation(); onToggle(); }}
      style={{ width: 46, height: 26, borderRadius: 13, background: on ? color : C.border,
        position: "relative", cursor: "pointer", transition: "background 0.25s", flexShrink: 0,
        boxShadow: on ? `0 0 10px ${color}55` : "none" }}>
      <div style={{ position: "absolute", width: 20, height: 20, borderRadius: "50%", background: "#fff",
        top: 3, left: on ? 23 : 3, transition: "left 0.25s", boxShadow: "0 1px 3px rgba(0,0,0,0.5)" }} />
    </div>
  );
}

function UnitPill({ options, value, onChange, color }) {
  return (
    <div style={{ display: "inline-flex", background: C.field, border: `1px solid ${C.borderSoft}`, borderRadius: 9, padding: 2, gap: 2 }}>
      {options.map((o) => {
        const active = value === o;
        return (
          <div key={o} onClick={() => onChange(o)}
            style={{ padding: "5px 12px", borderRadius: 7, cursor: "pointer",
              fontFamily: "ui-monospace, 'SF Mono', monospace", fontSize: 12, fontWeight: 600,
              color: active ? "#0b0e14" : C.muted, background: active ? color : "transparent",
              transition: "all 0.15s", letterSpacing: 0.5 }}>
            {o}
          </div>
        );
      })}
    </div>
  );
}

function Field({ label, value, onChange, unit, min, max, step, accent = C.accent, right }) {
  const [focus, setFocus] = useState(false);
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.2, textTransform: "uppercase", color: C.label }}>{label}</span>
        {right}
      </div>
      <div style={{ display: "flex", alignItems: "center", background: C.field,
        border: `1.5px solid ${focus ? accent : C.borderSoft}`, borderRadius: 11, overflow: "hidden",
        transition: "border-color 0.2s", boxShadow: focus ? `0 0 0 3px ${accent}1a` : "none" }}>
        <input type="number" value={value} onChange={(e) => onChange(e.target.value)}
          min={min} max={max} step={step} inputMode="decimal"
          onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          style={{ background: "transparent", border: "none", outline: "none", color: C.text,
            fontFamily: "ui-monospace, 'SF Mono', monospace", fontSize: 22, fontWeight: 600,
            padding: "11px 14px", width: "100%", letterSpacing: 0.5 }} />
        <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 12, color: C.muted, paddingRight: 14, fontWeight: 600 }}>{unit}</span>
      </div>
    </div>
  );
}

function Slider({ value, onChange, min, max, step, color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: -4, marginBottom: 4 }}>
      <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 10, color: C.muted, minWidth: 26, textAlign: "center" }}>{min}</span>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(e.target.value)} style={{ flex: 1, accentColor: color, height: 4 }} />
      <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 10, color: C.muted, minWidth: 26, textAlign: "center" }}>{max}</span>
    </div>
  );
}

function OptionHead({ title, sub, on, onToggle, color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px" }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: on ? C.text : C.label, transition: "color 0.2s" }}>{title}</div>
        <div style={{ fontSize: 11.5, color: C.muted, marginTop: 2 }}>{sub}</div>
      </div>
      <Switch on={on} onToggle={onToggle} color={color} />
    </div>
  );
}

function Readout({ label, value, unit, color, hidden }) {
  if (hidden) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 18px", borderBottom: `1px solid ${C.borderSoft}` }}>
      <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase", color: C.label }}>{label}</span>
      <div style={{ textAlign: "right", display: "flex", alignItems: "baseline", gap: 7 }}>
        <span style={{ fontFamily: "ui-monospace, 'SF Mono', monospace", fontSize: 26, fontWeight: 600, color: color || C.text, lineHeight: 1, letterSpacing: 0.5 }}>{value}</span>
        <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 12, color: C.muted, fontWeight: 600, minWidth: 28, textAlign: "left" }}>{unit}</span>
      </div>
    </div>
  );
}

export default function App() {
  const p = loadPrefs();

  const [distanza, setDistanza] = useState("10");
  const [temperatura, setTemperatura] = useState("20");
  const [umidita, setUmidita] = useState("50");
  const [delayMs, setDelayMs] = useState("30");
  const [frequenza, setFrequenza] = useState("1000");
  const [spkA, setSpkA] = useState("12");
  const [spkB, setSpkB] = useState("8");

  const [distUnit, setDistUnit] = useState(p.distUnit || "m");
  const [tempUnit, setTempUnit] = useState(p.tempUnit || "°C");

  const [umOn, setUmOn] = useState(!!p.umOn);
  const [invOn, setInvOn] = useState(!!p.invOn);
  const [waveOn, setWaveOn] = useState(!!p.waveOn);
  const [spkOn, setSpkOn] = useState(!!p.spkOn);

  useEffect(() => {
    try {
      localStorage.setItem("delaycalc-prefs", JSON.stringify({ distUnit, tempUnit, umOn, invOn, waveOn, spkOn }));
    } catch (e) { /* ignora */ }
  }, [distUnit, tempUnit, umOn, invOn, waveOn, spkOn]);

  const fmt = (n, dec) => (isNaN(n) || n === null ? "—" : Number(n).toFixed(dec));
  const toMeters = (val) => (distUnit === "ft" ? val / FT_PER_M : val);
  const fromMeters = (m) => (distUnit === "ft" ? m * FT_PER_M : m);

  const tempCval = tempUnit === "°F" ? ((parseFloat(temperatura) - 32) * 5) / 9 : parseFloat(temperatura);
  const Tc = isNaN(tempCval) ? 20 : tempCval;
  const RH = umOn ? parseFloat(umidita) || 0 : 0;

  const v = 331.3 + 0.606 * Tc + (umOn ? 0.0124 * RH : 0);
  const vDisp = fromMeters(v);
  const speedUnit = distUnit === "ft" ? "ft/s" : "m/s";

  const distM = toMeters(parseFloat(distanza));
  const delay = !isNaN(distM) && distM >= 0 ? (distM / v) * 1000 : null;
  const distInv = invOn ? fromMeters((parseFloat(delayMs) / 1000) * v) : null;

  const f = parseFloat(frequenza);
  const lambdaM = waveOn && !isNaN(f) && f > 0 ? v / f : null;
  const lambda = lambdaM !== null ? fromMeters(lambdaM) : null;
  const periodo = waveOn && !isNaN(f) && f > 0 ? (1 / f) * 1000 : null;

  const aM = toMeters(parseFloat(spkA));
  const bM = toMeters(parseFloat(spkB));
  let spkDelay = null, spkWho = "";
  if (spkOn && !isNaN(aM) && !isNaN(bM)) {
    spkDelay = (Math.abs(aM - bM) / v) * 1000;
    if (aM < bM) spkWho = "Ritarda A";
    else if (bM < aM) spkWho = "Ritarda B";
    else spkWho = "Già allineati";
  }

  const distLabel = distUnit;

  return (
    <div style={{ background: C.bg, minHeight: "100vh", fontFamily: "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif", color: C.text, paddingBottom: 40 }}>
      <div style={{ background: C.panel, borderBottom: `1px solid ${C.border}`, padding: "16px 20px 14px",
        textAlign: "center", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ fontSize: 9.5, letterSpacing: 4, color: C.accent, textTransform: "uppercase", fontWeight: 600, marginBottom: 5, opacity: 0.85 }}>Audio Service Tool</div>
        <div style={{ fontSize: 21, fontWeight: 700, color: "#fff", letterSpacing: 1, textTransform: "uppercase" }}>
          Delay <span style={{ color: C.accent, fontWeight: 300 }}>Calc</span>
        </div>
      </div>

      <div style={{ padding: "16px 16px 0", maxWidth: 480, margin: "0 auto" }}>
        {/* Parametri */}
        <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 16, overflow: "hidden", marginBottom: 14 }}>
          <div style={{ padding: "13px 18px", borderBottom: `1px solid ${C.borderSoft}`, background: C.panelSoft }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: C.accent }}>Parametri</span>
          </div>
          <div style={{ padding: 18 }}>
            <Field label="Distanza" value={distanza} onChange={setDistanza} unit={distLabel} min={0} step={0.1} accent={C.accent}
              right={<UnitPill options={["m", "ft"]} value={distUnit} onChange={setDistUnit} color={C.accent} />} />
            <Field label="Temperatura" value={temperatura} onChange={setTemperatura} unit={tempUnit} step={0.5} accent={C.accent}
              right={<UnitPill options={["°C", "°F"]} value={tempUnit} onChange={setTempUnit} color={C.accent} />} />
            <Slider value={temperatura} onChange={setTemperatura}
              min={tempUnit === "°C" ? -10 : 14} max={tempUnit === "°C" ? 50 : 122} step={tempUnit === "°C" ? 0.5 : 1} color={C.accent} />
          </div>
        </div>

        {/* Opzioni */}
        <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 16, overflow: "hidden", marginBottom: 14 }}>
          <div style={{ padding: "13px 18px", borderBottom: `1px solid ${C.borderSoft}`, background: C.panelSoft }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: C.amber }}>Opzioni</span>
          </div>

          <div style={{ borderBottom: `1px solid ${C.borderSoft}` }}>
            <OptionHead title="Umidità relativa" sub="Corregge la velocità del suono" on={umOn} onToggle={() => setUmOn((x) => !x)} color={C.accent} />
            {umOn && (
              <div style={{ padding: "0 18px 16px", background: C.panelSoft }}>
                <div style={{ paddingTop: 14 }}>
                  <Field label="Umidità" value={umidita} onChange={setUmidita} unit="%RH" min={0} max={100} step={1} accent={C.accent} />
                  <Slider value={umidita} onChange={setUmidita} min={0} max={100} step={1} color={C.accent} />
                </div>
              </div>
            )}
          </div>

          <div style={{ borderBottom: `1px solid ${C.borderSoft}` }}>
            <OptionHead title="Delay → Distanza" sub="Ricava la distanza da ms noti" on={invOn} onToggle={() => setInvOn((x) => !x)} color={C.amber} />
            {invOn && (
              <div style={{ padding: "0 18px 16px", background: C.panelSoft }}>
                <div style={{ paddingTop: 14 }}>
                  <Field label="Delay noto" value={delayMs} onChange={setDelayMs} unit="ms" min={0} step={0.1} accent={C.amber} />
                </div>
              </div>
            )}
          </div>

          <div style={{ borderBottom: `1px solid ${C.borderSoft}` }}>
            <OptionHead title="Delay tra due diffusori" sub="Allinea A e B rispetto all'ascoltatore" on={spkOn} onToggle={() => setSpkOn((x) => !x)} color={C.amber} />
            {spkOn && (
              <div style={{ padding: "0 18px 16px", background: C.panelSoft }}>
                <div style={{ paddingTop: 14, display: "flex", gap: 12 }}>
                  <div style={{ flex: 1 }}><Field label="Diffusore A" value={spkA} onChange={setSpkA} unit={distLabel} min={0} step={0.1} accent={C.amber} /></div>
                  <div style={{ flex: 1 }}><Field label="Diffusore B" value={spkB} onChange={setSpkB} unit={distLabel} min={0} step={0.1} accent={C.amber} /></div>
                </div>
              </div>
            )}
          </div>

          <div>
            <OptionHead title="Lunghezza d'onda" sub="Calcolo λ e periodo per frequenza" on={waveOn} onToggle={() => setWaveOn((x) => !x)} color={C.sage} />
            {waveOn && (
              <div style={{ padding: "0 18px 16px", background: C.panelSoft }}>
                <div style={{ paddingTop: 14 }}>
                  <Field label="Frequenza" value={frequenza} onChange={setFrequenza} unit="Hz" min={20} max={20000} step={1} accent={C.sage} />
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 4 }}>
                    {FREQ_CHIPS.map((fc) => {
                      const active = parseFloat(frequenza) === fc;
                      return (
                        <div key={fc} onClick={() => setFrequenza(String(fc))}
                          style={{ background: active ? C.sageSoft : C.field, border: `1px solid ${active ? C.sage : C.borderSoft}`,
                            borderRadius: 8, padding: "7px 11px", fontFamily: "ui-monospace, monospace", fontSize: 11.5, fontWeight: 600,
                            color: active ? C.sage : C.muted, cursor: "pointer", transition: "all 0.15s" }}>
                          {fc >= 1000 ? `${fc / 1000}k` : fc} Hz
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Risultati */}
        <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 16, overflow: "hidden" }}>
          <div style={{ padding: "13px 18px", borderBottom: `1px solid ${C.borderSoft}`, background: C.panelSoft }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: C.text }}>Risultati</span>
          </div>
          <Readout label="Velocità suono" value={fmt(vDisp, distUnit === "ft" ? 1 : 2)} unit={speedUnit} color={C.accent} />
          <Readout label="Delay compensation" value={delay !== null ? fmt(delay, 2) : "—"} unit="ms" color={C.accent} />
          <Readout label="Distanza da delay" value={distInv !== null ? fmt(distInv, 2) : "—"} unit={distLabel} color={C.amber} hidden={!invOn} />
          {spkOn && (
            <div style={{ padding: "16px 18px", borderBottom: `1px solid ${C.borderSoft}` }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase", color: C.label }}>Delay A↔B</span>
                <div style={{ textAlign: "right", display: "flex", alignItems: "baseline", gap: 7 }}>
                  <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 26, fontWeight: 600, color: C.amber, lineHeight: 1 }}>{spkDelay !== null ? fmt(spkDelay, 2) : "—"}</span>
                  <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 12, color: C.muted, fontWeight: 600, minWidth: 28, textAlign: "left" }}>ms</span>
                </div>
              </div>
              {spkWho && <div style={{ marginTop: 8, fontSize: 12.5, color: C.amber, fontWeight: 600, textAlign: "right" }}>→ {spkWho}</div>}
            </div>
          )}
          <Readout label="Lunghezza d'onda λ" value={lambda !== null ? fmt(lambda, 3) : "—"} unit={distLabel} color={C.sage} hidden={!waveOn} />
          <Readout label="Periodo (1/f)" value={periodo !== null ? fmt(periodo, 3) : "—"} unit="ms" color={C.sage} hidden={!waveOn} />
        </div>
      </div>
    </div>
  );
}
