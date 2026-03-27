import { useState, useEffect, useCallback, useRef } from "react";

// ─── DATA ───────────────────────────────────────────────────────────
const WORKOUTS = {
  A: {
    name: "Workout A",
    label: "A",
    color: "#E8FF47",
    pairs: [
      {
        label: "Pair 1",
        exercises: [
          { name: "Goblet Squat", sets: 3, reps: "8–15", icon: "⬇", cues: ["Sit down, not fold over", "Knees can go forward", "Keep dumbbell close"], harder: ["Heavier DB", "2s pause at bottom", "Slower lowering"] },
          { name: "Push-Up", sets: 3, reps: "8–20", icon: "↗", cues: ["Body stiff like a plank", "Chest down, push floor away", "Elbows 30–45°"], harder: ["Feet elevated", "Slow lowering", "Pause at bottom"] },
        ],
      },
      {
        label: "Pair 2",
        exercises: [
          { name: "One-Arm DB Row", sets: 3, reps: "8–15 /side", icon: "←", cues: ["Pull with elbow, not hand", "Row toward hip", "Torso still"], harder: ["Heavier DB", "1s squeeze at top", "Slower lowering"] },
          { name: "Dumbbell RDL", sets: 3, reps: "8–15", icon: "⤵", cues: ["Close car door with your butt", "Hips back", "DBs close to legs"], harder: ["Heavier DBs", "3s lowering", "Pause in stretch"] },
        ],
      },
      {
        label: "Finisher",
        exercises: [
          { name: "Plank", sets: 2, reps: "20–45 sec", icon: "—", cues: ["Ribs down", "Butt slightly tucked", "Breathe normally"], harder: ["Longer holds", "Add shoulder taps"] },
        ],
      },
    ],
  },
  B: {
    name: "Workout B",
    label: "B",
    color: "#47E8FF",
    pairs: [
      {
        label: "Pair 1",
        exercises: [
          { name: "Bulgarian Split Squat / Rev. Lunge", sets: 3, reps: "8–12 /leg", icon: "⬇", cues: ["Work is in front leg", "Elevator, not escalator", "Control the descent"], harder: ["Heavier DBs", "Bulgarian over reverse lunge", "Pause at bottom"] },
          { name: "Pull-Up / Negative", sets: 3, reps: "3–10", icon: "↑", cues: ["Pull elbows to ribs", "Chest up", "Don't crane neck over bar"], harder: ["Full reps over negatives", "Slower negatives", "More reps"] },
        ],
      },
      {
        label: "Pair 2",
        exercises: [
          { name: "DB Overhead Press", sets: 3, reps: "8–15", icon: "⇑", cues: ["Ribs down", "Don't lean way back", "Press up smoothly"], harder: ["Heavier DBs", "Slower lowering", "One-arm version"] },
          { name: "Dumbbell RDL", sets: 3, reps: "8–15", icon: "⤵", cues: ["Hips back", "Flat back", "Feel hamstrings & glutes"], harder: ["Heavier DBs", "3s lowering", "Pause in stretch"] },
        ],
      },
      {
        label: "Finisher",
        exercises: [
          { name: "Hanging Knee Raise / Sit-Up", sets: 2, reps: "8–15", icon: "⤴", cues: ["Curl pelvis upward", "Avoid huge swing", "Lower slowly"], harder: ["Straight leg raises", "Slower reps"] },
        ],
      },
    ],
  },
  C: {
    name: "Workout C",
    label: "C",
    color: "#FF47E8",
    pairs: [
      {
        label: "Pair 1",
        exercises: [
          { name: "Push-Up", sets: 3, reps: "8–20", icon: "↗", cues: ["Plank body", "Chest to floor"], harder: [] },
          { name: "Pull-Up / DB Row", sets: 3, reps: "5–15", icon: "←", cues: ["Elbows to ribs"], harder: [] },
        ],
      },
      {
        label: "Pair 2",
        exercises: [
          { name: "Goblet Squat", sets: 3, reps: "8–15", icon: "⬇", cues: ["Sit between legs", "Chest up"], harder: [] },
          { name: "RDL", sets: 3, reps: "8–15", icon: "⤵", cues: ["Hips back", "Flat back"], harder: [] },
        ],
      },
      {
        label: "Pair 3",
        exercises: [
          { name: "Overhead Press", sets: 2, reps: "8–15", icon: "⇑", cues: ["Ribs down"], harder: [] },
          { name: "Plank / Knee Raise", sets: 2, reps: "20–45s / 8–15", icon: "—", cues: ["Breathe normally"], harder: [] },
        ],
      },
    ],
  },
};

const WEEK_PHASES = [
  { weeks: [1, 2], label: "Learn", sets: 2, desc: "2 sets · Focus on form" },
  { weeks: [3, 4, 5], label: "Build", sets: 3, desc: "3 sets · Add reps" },
  { weeks: [6, 7, 8], label: "Push", sets: 3, desc: "3 sets · Improve load/control" },
];

function getPhase(week) {
  return WEEK_PHASES.find((p) => p.weeks.includes(week)) || WEEK_PHASES[0];
}

function isCoreLike(name) {
  const n = name.toLowerCase();
  return n.includes("plank") || n.includes("knee raise") || n.includes("sit-up");
}

function getEffectiveSets(exercise, phase) {
  return isCoreLike(exercise.name) ? Math.min(exercise.sets, 2) : Math.min(exercise.sets, phase.sets);
}

// Build guided step sequence: alternating superset flow
// Pair with A,B × 3 sets → A1 rest(20) B1 rest(60) A2 rest(20) B2 rest(60) A3 rest(20) B3 rest(75→next pair)
// Single exercise × 2 sets → F1 rest(45) F2
function buildSteps(workoutKey, phase) {
  const w = WORKOUTS[workoutKey];
  const steps = [];
  w.pairs.forEach((pair, pi) => {
    const exs = pair.exercises;
    const maxSets = Math.max(...exs.map((e) => getEffectiveSets(e, phase)));
    const isSingle = exs.length === 1;
    const isLastPair = pi === w.pairs.length - 1;

    for (let s = 0; s < maxSets; s++) {
      for (let ei = 0; ei < exs.length; ei++) {
        const ex = exs[ei];
        const exSets = getEffectiveSets(ex, phase);
        if (s >= exSets) continue;

        steps.push({
          type: "exercise",
          pairIndex: pi,
          pairLabel: pair.label,
          exerciseIndex: ei,
          exercise: ex,
          setNumber: s + 1,
          totalSets: exSets,
        });

        // Determine rest
        const isLastExInRound = ei === exs.length - 1;
        const isLastRound = s === maxSets - 1;
        const isVeryLast = isLastPair && isLastRound && isLastExInRound;

        if (!isVeryLast) {
          if (isSingle) {
            if (!isLastRound) {
              steps.push({ type: "rest", seconds: 45, label: "Rest between sets" });
            } else if (!isLastPair) {
              steps.push({ type: "rest", seconds: 75, label: "Next block" });
            }
          } else if (isLastExInRound) {
            if (!isLastRound) {
              steps.push({ type: "rest", seconds: 60, label: "Rest after round" });
            } else if (!isLastPair) {
              steps.push({ type: "rest", seconds: 75, label: "Next pair" });
            }
          } else {
            steps.push({ type: "rest", seconds: 20, label: "Quick switch" });
          }
        }
      }
    }
  });
  return steps;
}

// ─── STORAGE ────────────────────────────────────────────────────────
const STORAGE_KEY = "workout_log_v3";
function loadLog() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; } }
function saveLog(log) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(log)); } catch { } }
function todayKey() { return new Date().toISOString().slice(0, 10); }
function getWeekNumber(log) {
  const dates = Object.keys(log).filter((k) => log[k]?.completed).sort();
  if (!dates.length) return 1;
  const diff = Math.floor((new Date() - new Date(dates[0])) / (7 * 86400000));
  return Math.min(Math.max(diff + 1, 1), 8);
}

// ─── STYLES ─────────────────────────────────────────────────────────
const FONTS = `
  @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Sora:wght@300;400;500;600;700;800&display=swap');
  @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes breathe { 0%,100% { box-shadow: 0 0 0 0 rgba(232,255,71,0.25); } 50% { box-shadow: 0 0 28px 4px rgba(232,255,71,0.12); } }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
  body { background: #0a0a0a; }
`;
const S = {
  page: { fontFamily: "'Sora', sans-serif", background: "#0a0a0a", color: "#fff", minHeight: "100vh" },
  mono: { fontFamily: "'JetBrains Mono', monospace" },
  muted: { color: "rgba(255,255,255,0.35)" },
  dim: { color: "rgba(255,255,255,0.2)" },
};

// ─── TIMER ──────────────────────────────────────────────────────────
function RestTimer({ seconds: initial, label, color, onDone }) {
  const [left, setLeft] = useState(initial);
  const cb = useRef(onDone); cb.current = onDone;
  useEffect(() => {
    if (left <= 0) { cb.current(); return; }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const r = 52, circ = 2 * Math.PI * r, pct = ((initial - left) / initial) * 100;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "48px 20px", animation: "fadeIn 0.3s ease", minHeight: "65vh" }}>
      <div style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", ...S.dim, marginBottom: 28 }}>{label}</div>
      <div style={{ position: "relative", width: 160, height: 160 }}>
        <svg viewBox="0 0 120 120" width="160" height="160" style={{ transform: "rotate(-90deg)" }}>
          <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" />
          <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="5" strokeDasharray={circ} strokeDashoffset={circ * (1 - pct / 100)} strokeLinecap="round" style={{ transition: "stroke-dashoffset 1s linear" }} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, fontWeight: 700, ...S.mono }}>{left}</div>
      </div>
      <button onClick={onDone} style={{ marginTop: 36, background: "none", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.4)", padding: "10px 32px", borderRadius: 10, cursor: "pointer", fontSize: 13, letterSpacing: 1, fontFamily: "'Sora', sans-serif" }}>
        Skip →
      </button>
    </div>
  );
}

// ─── GUIDED EXERCISE STEP ───────────────────────────────────────────
function GuidedStep({ step, color, reps, onReps, onDone, isLast }) {
  const [showCues, setShowCues] = useState(false);
  const { exercise, setNumber, totalSets, pairLabel } = step;
  return (
    <div style={{ padding: "24px 20px", animation: "fadeIn 0.3s ease", display: "flex", flexDirection: "column", minHeight: "calc(100vh - 60px)" }}>
      {/* Context */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
        <span style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", ...S.dim, fontWeight: 600 }}>{pairLabel}</span>
        <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.04)" }} />
        <span style={{ fontSize: 12, ...S.mono, ...S.muted }}>Set {setNumber}/{totalSets}</span>
      </div>
      {/* Set dots */}
      <div style={{ display: "flex", gap: 6, marginBottom: 28, justifyContent: "center" }}>
        {Array.from({ length: totalSets }, (_, i) => (
          <div key={i} style={{ width: 10, height: 10, borderRadius: 5, background: i < setNumber - 1 ? color : i === setNumber - 1 ? "#fff" : "rgba(255,255,255,0.1)", transition: "all 0.3s" }} />
        ))}
      </div>
      {/* Name */}
      <div style={{ textAlign: "center", marginBottom: 6 }}>
        <div style={{ fontSize: 36, opacity: 0.18, marginBottom: 8 }}>{exercise.icon}</div>
        <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.2 }}>{exercise.name}</h2>
      </div>
      <div style={{ textAlign: "center", fontSize: 18, ...S.mono, color, marginTop: 10, marginBottom: 32, fontWeight: 600 }}>{exercise.reps}</div>
      {/* Rep counter */}
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", ...S.dim, marginBottom: 12 }}>REPS DONE</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 24 }}>
          <button onClick={() => onReps(Math.max(0, reps - 1))} style={{ width: 48, height: 48, borderRadius: 14, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.03)", color: "rgba(255,255,255,0.5)", fontSize: 24, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>−</button>
          <div style={{ fontSize: 44, fontWeight: 700, ...S.mono, minWidth: 64 }}>{reps}</div>
          <button onClick={() => onReps(reps + 1)} style={{ width: 48, height: 48, borderRadius: 14, border: `1px solid ${color}40`, background: `${color}10`, color, fontSize: 24, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>+</button>
        </div>
      </div>
      {/* Cues */}
      {exercise.cues.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <button onClick={() => setShowCues(!showCues)} style={{ width: "100%", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: showCues ? "12px 12px 0 0" : 12, padding: "12px 16px", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 13, fontFamily: "'Sora', sans-serif", textAlign: "left", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>Form cues</span>
            <span style={{ transform: showCues ? "rotate(180deg)" : "none", transition: "transform 0.2s", fontSize: 16 }}>▾</span>
          </button>
          {showCues && (
            <div style={{ padding: "12px 16px", background: "rgba(255,255,255,0.02)", borderRadius: "0 0 12px 12px", border: "1px solid rgba(255,255,255,0.06)", borderTop: "none", animation: "fadeIn 0.15s ease" }}>
              {exercise.cues.map((c, i) => (
                <div key={i} style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", padding: "3px 0 3px 14px", position: "relative" }}>
                  <span style={{ position: "absolute", left: 0, color, fontSize: 7, top: 8 }}>●</span>{c}
                </div>
              ))}
              {exercise.harder.length > 0 && (
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.04)" }}>
                  <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", ...S.dim, marginBottom: 4 }}>HARDER</div>
                  {exercise.harder.map((h, i) => (
                    <div key={i} style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", padding: "2px 0 2px 14px", position: "relative" }}>
                      <span style={{ position: "absolute", left: 0, color: "rgba(255,255,255,0.1)", fontSize: 7, top: 7 }}>●</span>{h}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
      <div style={{ flex: 1 }} />
      {/* Done button */}
      <button onClick={onDone} style={{ width: "100%", padding: "18px", borderRadius: 14, border: "none", background: color, color: "#0a0a0a", fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "'Sora', sans-serif", letterSpacing: "-0.01em", animation: "breathe 3s ease infinite", marginBottom: 20 }}>
        Set Done{isLast ? " — Finish Workout" : ""}
      </button>
    </div>
  );
}

// ─── MAIN APP ───────────────────────────────────────────────────────
export default function App() {
  const [log, setLog] = useState(loadLog);
  const [view, setView] = useState("home");
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [repsLog, setRepsLog] = useState({});
  const [steps, setSteps] = useState([]);

  const week = getWeekNumber(log);
  const phase = getPhase(week);
  useEffect(() => { saveLog(log); }, [log]);

  const completedThisWeek = useCallback(() => {
    const now = new Date(), day = now.getDay(), mon = new Date(now);
    mon.setDate(now.getDate() - ((day + 6) % 7)); mon.setHours(0, 0, 0, 0);
    return Object.entries(log).filter(([d, v]) => new Date(d) >= mon && v?.completed).length;
  }, [log]);

  const totalCompleted = Object.values(log).filter((v) => v?.completed).length;

  function startGuided(key) {
    const builtSteps = buildSteps(key, phase);
    setSteps(builtSteps);
    setActiveWorkout(key);
    setStepIndex(0);
    // Default reps to 8 for every exercise step
    const defaultReps = {};
    builtSteps.forEach((s, i) => { if (s.type === "exercise") defaultReps[i] = 8; });
    setRepsLog(defaultReps);
    setView("guided");
  }

  function advanceStep() {
    if (stepIndex >= steps.length - 1) {
      setLog((p) => ({ ...p, [todayKey()]: { completed: true, workout: activeWorkout, date: todayKey(), reps: repsLog } }));
      setView("done");
    } else {
      setStepIndex((i) => i + 1);
    }
  }

  // Progress tracking computed fresh each render
  const totalExSteps = steps.filter((s) => s.type === "exercise").length;
  const doneExSteps = steps.slice(0, stepIndex).filter((s) => s.type === "exercise").length;

  // ─── HOME ─────────────────────────────────────────────────────────
  if (view === "home") {
    const wk = completedThisWeek();
    return (
      <div style={{ ...S.page, padding: "0 0 40px" }}>
        <style>{FONTS}</style>
        <div style={{ padding: "48px 24px 0", animation: "fadeIn 0.4s ease" }}>
          <div style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", ...S.dim, marginBottom: 8 }}>8-WEEK PROGRAM</div>
          <h1 style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.1 }}>Your Workouts</h1>
        </div>
        {/* Week banner */}
        <div style={{ margin: "24px 20px", padding: "20px 22px", borderRadius: 16, background: "linear-gradient(135deg, rgba(232,255,71,0.06), rgba(71,232,255,0.04))", border: "1px solid rgba(255,255,255,0.06)", animation: "fadeIn 0.5s ease" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <div>
              <span style={{ fontSize: 42, fontWeight: 800, letterSpacing: "-0.04em" }}>W{week}</span>
              <span style={{ marginLeft: 12, fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#E8FF47", fontWeight: 600, background: "rgba(232,255,71,0.1)", padding: "3px 10px", borderRadius: 20 }}>{phase.label}</span>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 28, fontWeight: 700, ...S.mono }}>{wk}<span style={{ fontSize: 14, ...S.muted }}>/2</span></div>
              <div style={{ fontSize: 11, ...S.muted, letterSpacing: 1 }}>THIS WEEK</div>
            </div>
          </div>
          <div style={{ marginTop: 14, display: "flex", gap: 4 }}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((w) => <div key={w} style={{ flex: 1, height: 4, borderRadius: 2, background: w <= week ? (w === week ? "#E8FF47" : "rgba(232,255,71,0.3)") : "rgba(255,255,255,0.06)" }} />)}
          </div>
          <div style={{ fontSize: 12, ...S.muted, marginTop: 10 }}>{phase.desc} · {totalCompleted} total sessions</div>
        </div>
        {/* Workout cards */}
        <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 12 }}>
          {Object.entries(WORKOUTS).map(([key, w], idx) => {
            const preview = buildSteps(key, phase);
            const sets = preview.filter((s) => s.type === "exercise").length;
            return (
              <button key={key} onClick={() => startGuided(key)} style={{ width: "100%", textAlign: "left", cursor: "pointer", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "22px", color: "#fff", transition: "all 0.2s", animation: `slideUp ${0.4 + idx * 0.1}s ease`, fontFamily: "'Sora', sans-serif" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: `${w.color}12`, border: `1px solid ${w.color}30`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 800, color: w.color, ...S.mono }}>{w.label}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.02em" }}>{w.name}</div>
                    <div style={{ fontSize: 12, ...S.muted, marginTop: 3 }}>{w.pairs.flatMap((p) => p.exercises).length} exercises · {sets} sets{key === "C" ? " · optional" : ""}</div>
                  </div>
                  <span style={{ fontSize: 20, color: "rgba(255,255,255,0.15)" }}>→</span>
                </div>
              </button>
            );
          })}
        </div>
        {/* How guided works */}
        <div style={{ margin: "28px 20px 0", padding: "18px 20px", borderRadius: 14, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", animation: "fadeIn 0.7s ease" }}>
          <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", ...S.dim, marginBottom: 10 }}>GUIDED MODE</div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", lineHeight: 1.7 }}>
            Walks you through superset order:<br />
            <span style={{ color: "rgba(255,255,255,0.65)", ...S.mono, fontSize: 12 }}>A1 → 20s → B1 → 60s → A2 → 20s → B2 → 60s …</span><br />
            Rest timers auto-fire between exercises.
          </div>
        </div>
        {/* Schedule */}
        <div style={{ margin: "16px 20px 0", padding: "18px 20px", borderRadius: 14, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
          <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", ...S.dim, marginBottom: 10 }}>SCHEDULE</div>
          <div style={{ display: "flex", gap: 6 }}>
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => {
              const on = i === 0 || i === 3 || i === 5;
              return <div key={i} style={{ flex: 1, textAlign: "center", padding: "8px 0", borderRadius: 8, fontSize: 12, fontWeight: 600, background: on ? "rgba(232,255,71,0.08)" : "transparent", color: on ? "#E8FF47" : "rgba(255,255,255,0.15)", border: on ? "1px solid rgba(232,255,71,0.15)" : "1px solid transparent" }}>{d}</div>;
            })}
          </div>
          <div style={{ fontSize: 11, ...S.muted, marginTop: 10, textAlign: "center" }}>Mon: A · Wed/Thu: B · Sat: C (optional)</div>
        </div>
        <div style={{ padding: "24px 20px 0", display: "flex", gap: 10, justifyContent: "center" }}>
          <button onClick={() => setView("reference")} style={{ background: "none", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)", padding: "10px 24px", borderRadius: 10, cursor: "pointer", fontSize: 13, fontFamily: "'Sora', sans-serif", letterSpacing: 0.5 }}>Full Program</button>
          <button onClick={() => setView("history")} style={{ background: "none", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)", padding: "10px 24px", borderRadius: 10, cursor: "pointer", fontSize: 13, fontFamily: "'Sora', sans-serif", letterSpacing: 0.5 }}>History</button>
        </div>
      </div>
    );
  }

  // ─── GUIDED ───────────────────────────────────────────────────────
  if (view === "guided" && activeWorkout && steps.length) {
    const w = WORKOUTS[activeWorkout];
    const cur = steps[stepIndex];
    const pct = totalExSteps ? (doneExSteps / totalExSteps) * 100 : 0;
    const isLast = stepIndex >= steps.length - 1;

    // Upcoming preview: next exercise step
    let nextEx = null;
    for (let i = stepIndex + 1; i < steps.length; i++) {
      if (steps[i].type === "exercise") { nextEx = steps[i]; break; }
    }

    return (
      <div style={{ ...S.page, position: "relative" }}>
        <style>{FONTS}</style>
        <div style={{ position: "sticky", top: 0, zIndex: 10, background: "#0a0a0a", borderBottom: "1px solid rgba(255,255,255,0.05)", padding: "14px 20px 12px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <button onClick={() => setView("home")} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 14, fontFamily: "'Sora', sans-serif", padding: "4px 8px" }}>← End</button>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ background: `${w.color}15`, color: w.color, fontSize: 12, fontWeight: 700, padding: "4px 12px", borderRadius: 8, ...S.mono }}>{w.label}</div>
              <span style={{ fontSize: 13, ...S.mono, ...S.muted }}>{doneExSteps}/{totalExSteps}</span>
            </div>
          </div>
          <div style={{ marginTop: 8, height: 3, background: "rgba(255,255,255,0.06)", borderRadius: 2 }}>
            <div style={{ height: "100%", width: `${pct}%`, background: w.color, borderRadius: 2, transition: "width 0.4s ease" }} />
          </div>
        </div>

        {cur.type === "rest" ? (
          <div>
            <RestTimer key={stepIndex} seconds={cur.seconds} label={cur.label} color={w.color} onDone={advanceStep} />
            {/* Next up preview */}
            {nextEx && (
              <div style={{ textAlign: "center", padding: "0 20px 32px", animation: "fadeIn 0.5s ease" }}>
                <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", ...S.dim, marginBottom: 8 }}>UP NEXT</div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>{nextEx.exercise.name}</div>
                <div style={{ fontSize: 13, ...S.mono, ...S.muted, marginTop: 4 }}>Set {nextEx.setNumber}/{nextEx.totalSets} · {nextEx.exercise.reps}</div>
              </div>
            )}
          </div>
        ) : (
          <GuidedStep
            key={stepIndex}
            step={cur}
            color={w.color}
            reps={repsLog[stepIndex]}
            onReps={(v) => setRepsLog((p) => ({ ...p, [stepIndex]: v }))}
            onDone={advanceStep}
            isLast={isLast}
          />
        )}
      </div>
    );
  }

  // ─── DONE ─────────────────────────────────────────────────────────
  if (view === "done") {
    const w = activeWorkout ? WORKOUTS[activeWorkout] : null;
    return (
      <div style={{ ...S.page, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40, textAlign: "center" }}>
        <style>{FONTS}</style>
        <div style={{ fontSize: 64, marginBottom: 20, animation: "slideUp 0.4s ease" }}>💪</div>
        <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.03em", animation: "slideUp 0.5s ease" }}>Session Logged</h2>
        <div style={{ fontSize: 14, ...S.muted, marginTop: 8, animation: "slideUp 0.6s ease" }}>{w?.name} · Week {week} · {todayKey()}</div>
        {/* Rep summary */}
        {Object.keys(repsLog).length > 0 && (
          <div style={{ marginTop: 24, padding: "16px 24px", borderRadius: 14, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", animation: "slideUp 0.65s ease", maxWidth: 320, width: "100%" }}>
            <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", ...S.dim, marginBottom: 10 }}>REPS LOGGED</div>
            {Object.entries(repsLog).map(([idx, r]) => {
              const s = steps[parseInt(idx)];
              if (!s || s.type !== "exercise") return null;
              return (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: 13, color: "rgba(255,255,255,0.5)" }}>
                  <span>{s.exercise.name} <span style={{ ...S.dim }}>(S{s.setNumber})</span></span>
                  <span style={{ ...S.mono, color: w?.color }}>{r}</span>
                </div>
              );
            })}
          </div>
        )}
        <div style={{ marginTop: 24, fontSize: 13, color: "rgba(255,255,255,0.25)", maxWidth: 280, lineHeight: 1.6, animation: "slideUp 0.7s ease" }}>The real win is doing this twice every week without fail.</div>
        <button onClick={() => { setView("home"); setActiveWorkout(null); }} style={{ marginTop: 32, padding: "14px 40px", borderRadius: 12, background: w?.color || "#E8FF47", color: "#0a0a0a", border: "none", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "'Sora', sans-serif", animation: "slideUp 0.8s ease" }}>Done</button>
      </div>
    );
  }

  // ─── HISTORY ──────────────────────────────────────────────────────
  if (view === "history") {
    const entries = Object.entries(log).filter(([, v]) => v?.completed).sort(([a], [b]) => b.localeCompare(a));
    return (
      <div style={{ ...S.page, padding: "0 0 40px" }}>
        <style>{FONTS}</style>
        <div style={{ padding: "48px 24px 0" }}>
          <button onClick={() => setView("home")} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 14, fontFamily: "'Sora', sans-serif", padding: "0 0 16px" }}>← Back</button>
          <h2 style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em" }}>History</h2>
          <div style={{ fontSize: 13, ...S.muted, marginTop: 4 }}>{entries.length} sessions logged</div>
        </div>
        <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: 8 }}>
          {!entries.length && <div style={{ textAlign: "center", padding: 40, ...S.dim, fontSize: 14 }}>No workouts logged yet. Go crush one.</div>}
          {entries.map(([date, v], i) => {
            const w = v.workout ? WORKOUTS[v.workout] : null;
            return (
              <div key={date} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: 12, animation: `fadeIn ${0.2 + i * 0.05}s ease` }}>
                {w && <div style={{ width: 36, height: 36, borderRadius: 10, background: `${w.color}12`, border: `1px solid ${w.color}25`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: w.color, ...S.mono }}>{w.label}</div>}
                <div style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>{w?.name || "Workout"}</div>
                <div style={{ fontSize: 12, ...S.dim, ...S.mono }}>{date}</div>
              </div>
            );
          })}
        </div>
        {entries.length > 0 && (
          <div style={{ textAlign: "center", padding: 20 }}>
            <button onClick={() => setLog({})} style={{ background: "none", border: "1px solid rgba(255,0,0,0.15)", color: "rgba(255,100,100,0.5)", padding: "8px 20px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontFamily: "'Sora', sans-serif" }}>Clear History</button>
          </div>
        )}
      </div>
    );
  }

  // ─── REFERENCE ─────────────────────────────────────────────────────
  if (view === "reference") {
    const H2 = ({ children }) => <h2 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.03em", marginTop: 36, marginBottom: 12 }}>{children}</h2>;
    const H3 = ({ children, color: c }) => <h3 style={{ fontSize: 16, fontWeight: 700, color: c || "#fff", marginTop: 20, marginBottom: 6 }}>{children}</h3>;
    const H4 = ({ children }) => <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginTop: 14, marginBottom: 6, fontWeight: 600 }}>{children}</div>;
    const P = ({ children }) => <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", lineHeight: 1.7, marginBottom: 8 }}>{children}</p>;
    const Li = ({ children, c }) => <div style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", padding: "2px 0 2px 14px", position: "relative", lineHeight: 1.6 }}><span style={{ position: "absolute", left: 0, color: c || "rgba(255,255,255,0.15)", fontSize: 7, top: 8 }}>●</span>{children}</div>;
    const Tag = ({ children, c }) => <span style={{ ...S.mono, fontSize: 12, color: c || "#E8FF47", background: `${c || "#E8FF47"}12`, padding: "2px 8px", borderRadius: 6, marginRight: 6 }}>{children}</span>;
    const Divider = () => <div style={{ height: 1, background: "rgba(255,255,255,0.06)", margin: "28px 0" }} />;
    const Card = ({ children }) => <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 14, padding: "16px 18px", marginBottom: 12 }}>{children}</div>;
    const ExHeader = ({ name, sets, reps, c }) => (
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
        <div style={{ fontSize: 16, fontWeight: 700 }}>{name}</div>
        <div style={{ ...S.mono, fontSize: 12, color: c }}>{sets} × {reps}</div>
      </div>
    );
    const SupersetFlow = ({ a, b, sets, c }) => (
      <div style={{ background: `${c}08`, border: `1px solid ${c}20`, borderRadius: 12, padding: "14px 16px", marginBottom: 14 }}>
        <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: c, marginBottom: 10, fontWeight: 600 }}>ORDER — ALTERNATE LIKE THIS</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {Array.from({ length: sets }, (_, s) => (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 0, flexWrap: "wrap" }}>
              <span style={{ ...S.mono, fontSize: 12, color: "#fff", background: "rgba(255,255,255,0.06)", padding: "3px 8px", borderRadius: 6 }}>{a}</span>
              <span style={{ ...S.mono, fontSize: 10, color: "rgba(255,255,255,0.2)", padding: "0 6px" }}>→ 20s →</span>
              <span style={{ ...S.mono, fontSize: 12, color: "#fff", background: "rgba(255,255,255,0.06)", padding: "3px 8px", borderRadius: 6 }}>{b}</span>
              {s < sets - 1 && <span style={{ ...S.mono, fontSize: 10, color: "rgba(255,255,255,0.2)", padding: "0 6px" }}>→ 60s rest →</span>}
              {s === sets - 1 && <span style={{ ...S.mono, fontSize: 10, color: "rgba(255,255,255,0.15)", padding: "0 6px" }}>→ done</span>}
            </div>
          ))}
        </div>
      </div>
    );
    const SingleFlow = ({ a, sets, c }) => (
      <div style={{ background: `${c}08`, border: `1px solid ${c}20`, borderRadius: 12, padding: "14px 16px", marginBottom: 14 }}>
        <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: c, marginBottom: 10, fontWeight: 600 }}>ORDER</div>
        <div style={{ display: "flex", alignItems: "center", gap: 0, flexWrap: "wrap" }}>
          {Array.from({ length: sets }, (_, s) => (
            <span key={s} style={{ display: "flex", alignItems: "center" }}>
              <span style={{ ...S.mono, fontSize: 12, color: "#fff", background: "rgba(255,255,255,0.06)", padding: "3px 8px", borderRadius: 6 }}>{a}</span>
              {s < sets - 1 && <span style={{ ...S.mono, fontSize: 10, color: "rgba(255,255,255,0.2)", padding: "0 6px" }}>→ 45s →</span>}
            </span>
          ))}
        </div>
      </div>
    );

    return (
      <div style={{ ...S.page, padding: "0 0 60px" }}>
        <style>{FONTS}</style>
        <div style={{ padding: "48px 24px 0" }}>
          <button onClick={() => setView("home")} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 14, fontFamily: "'Sora', sans-serif", padding: "0 0 16px" }}>← Back</button>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.2 }}>Full Program</h1>
          <P>8-week dumbbell + pull-up bar plan. 2 workouts/week minimum, 30–45 min each.</P>
        </div>

        <div style={{ padding: "0 20px" }}>

          {/* ── BIG RULES ── */}
          <H2>Big Rules</H2>
          <Card>
            <H4>1) Train 2 days minimum</H4>
            <Li c="#E8FF47">Monday: Workout A</Li>
            <Li c="#E8FF47">Thursday or Friday: Workout B</Li>
            <Li>If you get a 3rd day: Saturday or Sunday: Workout C</Li>

            <H4>2) Do not crush yourself</H4>
            <P>For most sets, stop when you feel you could do about 1–3 more reps with good form. Hard effort, but not sloppy, not complete failure on every set.</P>

            <H4>3) Progress simply</H4>
            <P>Each exercise has a rep range. Example: 8–12 reps.</P>
            <Li>Week 1: 8, 8, 8</Li>
            <Li>Week 2: 9, 8, 8</Li>
            <Li>Week 3: 10, 9, 8</Li>
            <Li>Keep building</Li>
            <Li c="#E8FF47">When you can do 12 reps on all sets with good form, make it harder: heavier dumbbells, slow the lowering, pause at the bottom, or use a harder variation</Li>

            <H4>4) Rest</H4>
            <Li>Between exercises in a superset: <strong style={{ color: "#fff" }}>15–30 sec</strong></Li>
            <Li>After the full pair: <strong style={{ color: "#fff" }}>45–75 sec</strong></Li>
            <Li>If breathing is wrecked, rest a bit longer</Li>

            <H4>5) Warm up for 3–5 min</H4>
            <Li>March in place or walk around: 1 min</Li>
            <Li>Arm circles: 20 forward, 20 backward</Li>
            <Li>Bodyweight squats: 10</Li>
            <Li>Hip hinges with no weight: 10</Li>
            <Li>Incline push-ups against couch/table or wall: 8</Li>
            <Li>Dead hang from pull-up bar or scapular pulls: 10–20 sec</Li>
          </Card>

          {/* ── HOW SUPERSETS WORK ── */}
          <H2>How Supersets Work</H2>
          <Card>
            <P>Exercises are grouped in pairs. You alternate between the two exercises set by set — you do NOT finish all sets of one exercise before starting the next.</P>
            <div style={{ background: "rgba(232,255,71,0.05)", border: "1px solid rgba(232,255,71,0.15)", borderRadius: 10, padding: "12px 14px", marginTop: 10, marginBottom: 6 }}>
              <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: "#E8FF47", marginBottom: 8, fontWeight: 600 }}>EXAMPLE: PAIR WITH 3 SETS</div>
              <div style={{ ...S.mono, fontSize: 12, color: "rgba(255,255,255,0.6)", lineHeight: 2 }}>
                Exercise A (set 1)<br />
                ↓ rest 20s<br />
                Exercise B (set 1)<br />
                ↓ rest 60s<br />
                Exercise A (set 2)<br />
                ↓ rest 20s<br />
                Exercise B (set 2)<br />
                ↓ rest 60s<br />
                Exercise A (set 3)<br />
                ↓ rest 20s<br />
                Exercise B (set 3)<br />
                ↓ done — move to next pair
              </div>
            </div>
            <P>The guided mode handles this automatically.</P>
          </Card>

          {/* ── 8 WEEK PHASES ── */}
          <H2>8-Week Phases</H2>
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            {WEEK_PHASES.map((p) => (
              <div key={p.label} style={{ flex: 1, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 12, padding: "12px 14px", textAlign: "center" }}>
                <div style={{ fontSize: 11, ...S.mono, color: "#E8FF47", marginBottom: 4 }}>W{p.weeks[0]}–{p.weeks[p.weeks.length - 1]}</div>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{p.label}</div>
                <div style={{ fontSize: 11, ...S.muted }}>{p.desc}</div>
              </div>
            ))}
          </div>
          <P>If you are very tired one week, keep the same reps instead of forcing progress.</P>

          <Divider />

          {/* ════════════════ WORKOUT A ════════════════ */}
          <H2><Tag c="#E8FF47">A</Tag> Workout A</H2>

          <H3 color="rgba(255,255,255,0.3)">Pair 1</H3>
          <SupersetFlow a="Goblet Squat" b="Push-Up" sets={3} c="#E8FF47" />

          <Card>
            <ExHeader name="1) Goblet Squat" sets="3" reps="8–15" c="#E8FF47" />
            <H4>How to do it</H4>
            <Li>Hold one dumbbell vertically at your chest</Li>
            <Li>Feet about shoulder-width apart</Li>
            <Li>Keep chest up</Li>
            <Li>Bend knees and hips and sit down between your legs</Li>
            <Li>Go as low as you can while keeping balance and back neutral</Li>
            <Li>Stand back up by pushing through whole foot</Li>
            <H4>Think</H4>
            <Li c="#E8FF47">"Sit down, not fold over"</Li>
            <Li c="#E8FF47">Knees can go forward</Li>
            <Li c="#E8FF47">Keep dumbbell close to chest</Li>
            <H4>Common mistakes</H4>
            <Li c="rgba(255,100,100,0.5)">Heels lifting</Li>
            <Li c="rgba(255,100,100,0.5)">Collapsing chest</Li>
            <Li c="rgba(255,100,100,0.5)">Rushing the bottom</Li>
            <H4>Make harder</H4>
            <Li>Heavier dumbbell</Li>
            <Li>2-second pause at bottom</Li>
            <Li>Slower lowering</Li>
          </Card>

          <Card>
            <ExHeader name="2) Push-Up" sets="3" reps="8–20" c="#E8FF47" />
            <H4>How to do it</H4>
            <Li>Hands a little wider than shoulder width</Li>
            <Li>Body in straight line from shoulders to heels</Li>
            <Li>Lower chest toward floor</Li>
            <Li>Elbows at about 30–45 degrees from body, not flared straight out</Li>
            <Li>Press back up</Li>
            <H4>If full push-ups are too hard</H4>
            <Li>Do them with hands on couch, bench, table, or bed</Li>
            <Li>Or do knee push-ups</Li>
            <H4>Think</H4>
            <Li c="#E8FF47">"Keep body stiff like a plank"</Li>
            <Li c="#E8FF47">"Chest down, push floor away"</Li>
            <H4>Common mistakes</H4>
            <Li c="rgba(255,100,100,0.5)">Hips sagging</Li>
            <Li c="rgba(255,100,100,0.5)">Chin reaching first</Li>
            <Li c="rgba(255,100,100,0.5)">Elbows flaring too much</Li>
            <H4>Make harder</H4>
            <Li>Feet elevated</Li>
            <Li>Slow lowering</Li>
            <Li>Pause at bottom</Li>
          </Card>
          <H3 color="rgba(255,255,255,0.3)">Pair 2</H3>
          <SupersetFlow a="One-Arm Row" b="RDL" sets={3} c="#E8FF47" />

          <Card>
            <ExHeader name="3) One-Arm Dumbbell Row" sets="3" reps="8–15 each side" c="#E8FF47" />
            <H4>How to do it</H4>
            <Li>Place one hand on a chair/couch/bench or brace on your thigh</Li>
            <Li>Hinge forward so torso is angled down</Li>
            <Li>Hold dumbbell in other hand</Li>
            <Li>Pull elbow back toward hip</Li>
            <Li>Lower under control</Li>
            <H4>Think</H4>
            <Li c="#E8FF47">"Pull with elbow, not hand"</Li>
            <Li c="#E8FF47">"Row toward pocket/hip"</Li>
            <Li c="#E8FF47">Keep torso mostly still</Li>
            <H4>Common mistakes</H4>
            <Li c="rgba(255,100,100,0.5)">Twisting whole body</Li>
            <Li c="rgba(255,100,100,0.5)">Shrugging shoulder up</Li>
            <Li c="rgba(255,100,100,0.5)">Yanking weight</Li>
            <H4>Make harder</H4>
            <Li>Heavier dumbbell</Li>
            <Li>1-second squeeze at top</Li>
            <Li>Slower lowering</Li>
          </Card>

          <Card>
            <ExHeader name="4) Dumbbell Romanian Deadlift (RDL)" sets="3" reps="8–15" c="#E8FF47" />
            <H4>How to do it</H4>
            <Li>Hold dumbbells in front of thighs</Li>
            <Li>Soft bend in knees</Li>
            <Li>Push hips backward</Li>
            <Li>Keep back flat/neutral</Li>
            <Li>Lower dumbbells down your legs until hamstrings feel stretched</Li>
            <Li>Stand up by driving hips forward</Li>
            <H4>Think</H4>
            <Li c="#E8FF47">"Close car door with your butt"</Li>
            <Li c="#E8FF47">"Hips back"</Li>
            <Li c="#E8FF47">"Keep dumbbells close"</Li>
            <H4>You should feel</H4>
            <Li>Hamstrings</Li>
            <Li>Glutes</Li>
            <Li>Not lower-back strain</Li>
            <H4>Common mistakes</H4>
            <Li c="rgba(255,100,100,0.5)">Squatting instead of hinging</Li>
            <Li c="rgba(255,100,100,0.5)">Rounding low back</Li>
            <Li c="rgba(255,100,100,0.5)">Lowering too far just to chase range</Li>
            <H4>Make harder</H4>
            <Li>Heavier dumbbells</Li>
            <Li>3-second lower</Li>
            <Li>Pause in stretch position</Li>
          </Card>
          <H3 color="rgba(255,255,255,0.3)">Finisher</H3>
          <SingleFlow a="Plank" sets={2} c="#E8FF47" />

          <Card>
            <ExHeader name="5) Plank" sets="2" reps="20–45 sec" c="#E8FF47" />
            <H4>How to do it</H4>
            <Li>Elbows under shoulders</Li>
            <Li>Body straight</Li>
            <Li>Squeeze glutes and abs</Li>
            <Li>Breathe normally</Li>
            <H4>Think</H4>
            <Li c="#E8FF47">"Ribs down"</Li>
            <Li c="#E8FF47">"Butt slightly tucked"</Li>
            <Li c="#E8FF47">Do not let low back sag</Li>
            <P>Option: Dead hang from bar for 15–30 sec if you like that better as an extra.</P>
          </Card>

          <Divider />

          {/* ════════════════ WORKOUT B ════════════════ */}
          <H2><Tag c="#47E8FF">B</Tag> Workout B</H2>

          <H3 color="rgba(255,255,255,0.3)">Pair 1</H3>
          <SupersetFlow a="Split Squat/Lunge" b="Pull-Up" sets={3} c="#47E8FF" />

          <Card>
            <ExHeader name="1) Bulgarian Split Squat or Reverse Lunge" sets="3" reps="8–12 each leg" c="#47E8FF" />

            <H4>Easier option: Reverse Lunge</H4>
            <Li>Stand tall holding dumbbells or bodyweight only</Li>
            <Li>Step one leg back</Li>
            <Li>Lower until front thigh is working hard and back knee approaches floor</Li>
            <Li>Push through front foot to return</Li>
            <H4>Think</H4>
            <Li c="#47E8FF">"Most of the work is in the front leg"</Li>
            <Li c="#47E8FF">Stay balanced</Li>
            <Li c="#47E8FF">Torso slightly forward is okay</Li>
            <H4>Common mistakes</H4>
            <Li c="rgba(255,100,100,0.5)">Tiny step back</Li>
            <Li c="rgba(255,100,100,0.5)">Pushing mostly off the back foot</Li>
            <Li c="rgba(255,100,100,0.5)">Wobbling from rushing</Li>

            <H4>Harder option: Bulgarian Split Squat</H4>
            <Li>Place back foot on couch/chair/bench</Li>
            <Li>Front foot far enough forward that you can lower straight down</Li>
            <Li>Hold dumbbells if able</Li>
            <Li>Lower with control</Li>
            <Li>Push through front foot to stand</Li>
            <H4>Think</H4>
            <Li c="#47E8FF">"Elevator, not escalator"</Li>
            <Li c="#47E8FF">Go down and up, not lunge way forward</Li>
            <P>Use reverse lunges first if Bulgarian split squats feel awkward.</P>
          </Card>

          <Card>
            <ExHeader name="2) Pull-Up / Assisted / Negative" sets="3" reps="varies" c="#47E8FF" />

            <H4>Option A: Pull-Up</H4>
            <Li>Grip bar about shoulder width</Li>
            <Li>Start from dead hang</Li>
            <Li>Pull chest upward by driving elbows down</Li>
            <Li>Lower under control</Li>

            <H4>Option B: Assisted pull-up</H4>
            <Li>Use a chair lightly under one foot</Li>
            <Li>Use just enough help to get reps</Li>

            <H4>Option C: Negative pull-up</H4>
            <Li>Jump or step to the top position</Li>
            <Li>Lower slowly for 3–5 seconds</Li>
            <Li>Repeat</Li>

            <H4>Think</H4>
            <Li c="#47E8FF">"Pull elbows to ribs"</Li>
            <Li c="#47E8FF">"Chest up"</Li>
            <Li c="#47E8FF">Do not just crane neck over bar</Li>
            <H4>Common mistakes</H4>
            <Li c="rgba(255,100,100,0.5)">Half reps with no control</Li>
            <Li c="rgba(255,100,100,0.5)">Kicking wildly</Li>
            <Li c="rgba(255,100,100,0.5)">Dropping too fast</Li>
            <P>Progression: Start with negatives if needed → assisted reps → full reps.</P>
          </Card>
          <H3 color="rgba(255,255,255,0.3)">Pair 2</H3>
          <SupersetFlow a="Overhead Press" b="RDL" sets={3} c="#47E8FF" />

          <Card>
            <ExHeader name="3) Dumbbell Overhead Press" sets="3" reps="8–15" c="#47E8FF" />
            <H4>How to do it</H4>
            <Li>Stand tall with dumbbells at shoulder height</Li>
            <Li>Palms can face forward or slightly inward</Li>
            <Li>Brace abs and glutes</Li>
            <Li>Press dumbbells overhead</Li>
            <Li>Lower under control to shoulders</Li>
            <H4>Think</H4>
            <Li c="#47E8FF">"Ribs down"</Li>
            <Li c="#47E8FF">"Don't lean way back"</Li>
            <Li c="#47E8FF">Press up smoothly</Li>
            <H4>Common mistakes</H4>
            <Li c="rgba(255,100,100,0.5)">Arching low back too much</Li>
            <Li c="rgba(255,100,100,0.5)">Shrugging hard</Li>
            <Li c="rgba(255,100,100,0.5)">Banging weights together overhead</Li>
            <H4>Make harder</H4>
            <Li>Heavier dumbbells</Li>
            <Li>Slower lowering</Li>
            <Li>One-arm version</Li>
          </Card>

          <Card>
            <ExHeader name="4) Dumbbell RDL" sets="2–3" reps="8–15" c="#47E8FF" />
            <P>Same exercise as Workout A.</P>
          </Card>
          <H3 color="rgba(255,255,255,0.3)">Finisher</H3>
          <SingleFlow a="Knee Raise / Sit-Up" sets={2} c="#47E8FF" />

          <Card>
            <ExHeader name="5) Hanging Knee Raise or Sit-Up" sets="2" reps="8–15" c="#47E8FF" />

            <H4>Hanging Knee Raise — How to do it</H4>
            <Li>Hang from pull-up bar</Li>
            <Li>Bend knees and bring them up toward chest</Li>
            <Li>Lower slowly</Li>
            <H4>Think</H4>
            <Li c="#47E8FF">Curl pelvis slightly upward</Li>
            <Li c="#47E8FF">Avoid huge swinging</Li>

            <H4>Sit-Up — How to do it</H4>
            <Li>Lie on back with knees bent</Li>
            <Li>Feet on floor</Li>
            <Li>Curl up and sit tall</Li>
            <Li>Lower under control</Li>
            <P>For general fitness, hanging knee raises are usually a better use of your bar if you can do them without pain.</P>
          </Card>

          <Card>
            <ExHeader name="Optional: Dumbbell Curl or Skullcrusher" sets="1–2" reps="10–15" c="#47E8FF" />
            <P>Only if you have time and want extra arm work.</P>
            <H4>Curl</H4>
            <Li>Hold dumbbells at sides</Li>
            <Li>Curl without swinging</Li>
            <Li>Lower slowly</Li>
            <H4>Skullcrusher</H4>
            <Li>Lie on floor or bench</Li>
            <Li>Hold dumbbells over chest</Li>
            <Li>Bend elbows and lower weights toward forehead/ears</Li>
            <Li>Straighten arms back up</Li>
            <P>Do these only after the main work.</P>
          </Card>

          <Divider />

          {/* ════════════════ WORKOUT C ════════════════ */}
          <H2><Tag c="#FF47E8">C</Tag> Workout C (Optional 3rd Day)</H2>
          <P>This day is shorter and simpler. Keep it lighter or faster. Do not make every day a max effort day.</P>

          <Card>
            <H4>Pair 1</H4>
            <Li>Push-Up — 2–3 sets</Li>
            <Li>Pull-Up or Dumbbell Row — 2–3 sets</Li>
            <H4>Pair 2</H4>
            <Li>Goblet Squat — 2–3 sets</Li>
            <Li>RDL — 2–3 sets</Li>
            <H4>Pair 3</H4>
            <Li>Overhead Press — 2 sets</Li>
            <Li>Plank or Hanging Knee Raise — 2 sets</Li>
          </Card>

          <Divider />

          {/* ── FIRST 2 WEEKS ── */}
          <H2>First 2 Weeks: What to Actually Do</H2>

          <Card>
            <H4>Week 1 — Workout A</H4>
            <Li>Goblet squat — 2 × 10</Li>
            <Li>Push-up — 2 × 8–12</Li>
            <Li>One-arm row — 2 × 10 each side</Li>
            <Li>RDL — 2 × 10</Li>
            <Li>Plank — 2 × 20–30 sec</Li>

            <H4>Week 1 — Workout B</H4>
            <Li>Reverse lunge — 2 × 8 each leg</Li>
            <Li>Pull-up or negative pull-up — 2 × 3–6</Li>
            <Li>Overhead press — 2 × 10</Li>
            <Li>RDL — 2 × 10</Li>
            <Li>Hanging knee raise or sit-up — 2 × 8–10</Li>

            <H4>Week 2</H4>
            <P>Try to add 1–2 reps per set, or slightly better control. Do not rush to add weight if form is messy.</P>
          </Card>

          <Divider />

          {/* ── PROGRESSION EXAMPLES ── */}
          <H2>Progression Examples</H2>
          <Card>
            <H4>Goblet Squat</H4>
            <div style={{ ...S.mono, fontSize: 12, color: "rgba(255,255,255,0.45)", lineHeight: 1.8, marginBottom: 8 }}>
              W1: 10, 10 → W2: 11, 10 → W3: 12, 11, 10 → W4: 13, 12, 11<br />Once you reach 15s on all sets, go heavier
            </div>
            <H4>Push-Up</H4>
            <P>Incline push-up → lower incline → floor push-up → feet elevated</P>
            <H4>Pull-Up</H4>
            <P>Negatives → assisted pull-ups → full pull-ups → more reps</P>
            <H4>RDL</H4>
            <P>Same reps but slower lowering → then heavier dumbbells</P>
          </Card>

          <Divider />

          {/* ── LIGHT DUMBBELLS ── */}
          <H2>If Your Dumbbells Are Light</H2>
          <Card>
            <P>If the dumbbells stop feeling challenging:</P>
            <Li c="#E8FF47">Slow the lowering to 3 seconds</Li>
            <Li c="#E8FF47">Add a 1–2 second pause</Li>
            <Li c="#E8FF47">Do single-leg or split-leg versions</Li>
            <Li c="#E8FF47">Increase reps</Li>
            <Li c="#E8FF47">Reduce rest a little</Li>
            <H4>Best exercises for lighter dumbbells</H4>
            <Li>Bulgarian split squat</Li>
            <Li>Reverse lunge</Li>
            <Li>One-arm row</Li>
            <Li>Single-arm overhead press</Li>
            <Li>Slow RDL</Li>
            <Li>Feet-elevated push-ups</Li>
          </Card>

          {/* ── TROUBLESHOOTING ── */}
          <H2>What to Do if an Exercise Feels Bad</H2>
          <Card>
            <H4>Knees hurt on squat/lunge</H4>
            <Li>Shorten range</Li>
            <Li>Try reverse lunge instead of split squat</Li>
            <Li>Slow down</Li>
            <Li>Keep weight lighter first</Li>

            <H4>Lower back feels bad on RDL</H4>
            <Li>Reduce range</Li>
            <Li>Keep dumbbells closer to legs</Li>
            <Li>Bend knees slightly more</Li>
            <Li>Think "hips back" instead of "touch floor"</Li>

            <H4>Shoulders hurt on push-up or press</H4>
            <Li>Reduce range</Li>
            <Li>Use incline push-ups</Li>
            <Li>Tuck elbows a bit more</Li>
            <Li>Use a neutral grip on dumbbells</Li>

            <H4>Pull-ups feel impossible</H4>
            <Li>Do dead hangs</Li>
            <Li>Scapular pulls</Li>
            <Li>Negatives</Li>
            <Li>Assisted reps with foot on chair</Li>
          </Card>

          {/* ── GLOSSARY ── */}
          <H2>Simple Exercise Glossary</H2>
          <Card>
            <H4>Scapular Pull</H4>
            <P>Hang from the bar and pull your shoulders down slightly without bending elbows much. Then relax back down. Good for learning pull-up control.</P>
            <H4>Dead Hang</H4>
            <P>Just hang from the bar with relaxed or slightly active shoulders. Good for grip and shoulder comfort if it feels okay.</P>
            <H4>Neutral Spine</H4>
            <P>Your back stays in its normal shape. Not over-arched, not rounded hard.</P>
            <H4>Brace</H4>
            <P>Tighten abs like you are preparing for a light punch.</P>
          </Card>

          {/* ── NUTRITION ── */}
          <H2>Nutrition and Recovery</H2>
          <Card>
            <P>You do not need bodybuilding complexity.</P>
            <H4>Aim for</H4>
            <Li c="#E8FF47">Protein at each meal</Li>
            <Li c="#E8FF47">Fruits/veggies daily</Li>
            <Li c="#E8FF47">Water</Li>
            <Li c="#E8FF47">Sleep</Li>
            <Li c="#E8FF47">Steps</Li>
            <H4>Good daily habits</H4>
            <Li>8k+ steps</Li>
            <Li>7+ hours sleep</Li>
            <Li>Protein with 3 meals is enough for most people</Li>
            <Li>Add cardio if you can, even brisk walking</Li>
          </Card>

          {/* ── WHAT TO EXPECT ── */}
          <H2>What Results to Expect</H2>
          <Card>
            <P>If you stay consistent for 8 weeks:</P>
            <Li c="#E8FF47">Better energy</Li>
            <Li c="#E8FF47">Improved general strength</Li>
            <Li c="#E8FF47">Stronger back, legs, and pressing muscles</Li>
            <Li c="#E8FF47">Visible improvement if your diet is decent</Li>
            <Li c="#E8FF47">Better pull-up ability</Li>
            <Li c="#E8FF47">Better movement quality</Li>
            <P>Not magic. But real progress.</P>
          </Card>

          <Divider />

          <div style={{ textAlign: "center", padding: "16px 0 20px" }}>
            <P>The real win is not finding the perfect routine. It is doing this twice every week without fail.</P>
          </div>

        </div>
      </div>
    );
  }

  return null;
}
