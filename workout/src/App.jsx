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
          { name: "Goblet Squat", sets: 3, reps: "8–12", icon: "⬇", cues: ["Sit down, not fold over", "Knees can go forward", "Keep dumbbell close"], harder: ["Heavier DB", "2s pause at bottom", "Slower lowering"] },
          { name: "Push-Up", sets: 3, reps: "8–15", icon: "↗", cues: ["Body stiff like a plank", "Chest down, push floor away", "Elbows 30–45°"], harder: ["Lower the incline", "Feet elevated", "Pause at bottom"] },
        ],
      },
      {
        label: "Pair 2",
        exercises: [
          { name: "One-Arm DB Row", sets: 3, reps: "8–15 /side", icon: "↔", cues: ["Pull with elbow, not hand", "Row toward hip", "Torso still"], harder: ["Heavier DB", "1s squeeze at top", "Slower lowering"] },
          { name: "DB Glute Bridge / Hip Thrust", sets: 3, reps: "10–15", icon: "⬆", cues: ["Drive through whole foot", "Ribs down", "Squeeze glutes at top"], harder: ["Heavier DB on hips", "2s pause at top", "Single-leg version"] },
        ],
      },
      {
        label: "Pair 3",
        exercises: [
          { name: "Suitcase Carry", sets: 2, reps: "30–45 sec /side", icon: "↔", cues: ["Stand tall", "Don't lean toward the weight", "Walk slow and controlled"], harder: ["Heavier DB", "Longer walk", "Slower pace"] },
          { name: "Side Plank", sets: 2, reps: "20–40 sec /side", icon: "—", cues: ["Straight line ear to ankle", "Push floor away", "Keep hips high"], harder: ["Longer holds", "Top-leg raise", "Weighted side plank"] },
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
          { name: "Reverse Lunge / Bulgarian Split Squat", sets: 3, reps: "8–12 /leg", icon: "⬇", cues: ["Work is in front leg", "Elevator, not escalator", "Control the descent"], harder: ["Heavier DBs", "Bulgarian over reverse lunge", "Pause at bottom"] },
          { name: "DB Overhead Press", sets: 3, reps: "8–12", icon: "⇑", cues: ["Ribs down", "Don't lean way back", "Press up smoothly"], harder: ["Heavier DBs", "Slower lowering", "One-arm version"] },
        ],
      },
      {
        label: "Pair 2",
        exercises: [
          { name: "Inverted Row / Assisted Pull-Up / Negative", sets: 3, reps: "5–10", icon: "↑", cues: ["Pull elbows to ribs", "Keep body rigid", "Control the lowering"], harder: ["Longer 5–8s negatives", "Lighter assistance", "Full pull-ups"] },
          { name: "Lateral Lunge", sets: 2, reps: "6–10 /side", icon: "↔", cues: ["Sit into one hip", "Keep other leg long", "Push floor away to return"], harder: ["Hold DB goblet-style", "Pause in bottom", "Increase depth slowly"] },
        ],
      },
      {
        label: "Pair 3",
        exercises: [
          { name: "Farmer Carry", sets: 2, reps: "30–45 sec", icon: "↕", cues: ["Tall posture", "Short quick steps", "Squeeze handles hard"], harder: ["Heavier DBs", "Longer walk", "Nasal breathing only"] },
          { name: "Dead Bug / Hanging Knee Raise", sets: 2, reps: "6–12 /side", icon: "⤴", cues: ["Low back gently down", "Exhale as limbs move", "Move slowly"], harder: ["Longer exhale", "Straight-leg dead bug", "Stricter hanging raises"] },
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
          { name: "Farmer Carry", sets: 2, reps: "30–45 sec", icon: "↕", cues: ["Tall posture", "Quiet steps", "Don't let shoulders slump"], harder: ["Heavier DBs", "Longer walk"] },
          { name: "Dead Hang / Scap Pull", sets: 2, reps: "15–30 sec", icon: "↓", cues: ["Long neck", "Shoulders move down slightly", "No wild swinging"], harder: ["Longer hangs", "More scap pulls"] },
        ],
      },
      {
        label: "Pair 2",
        exercises: [
          { name: "Hip Flexor Stretch", sets: 2, reps: "30–45 sec /side", icon: "↘", cues: ["Tuck pelvis slightly", "Squeeze back-side glute", "Reach arm up if it helps"], harder: ["Longer hold"] },
          { name: "90/90 T-Spine Reach", sets: 2, reps: "5–8 /side", icon: "↺", cues: ["Keep hips stacked", "Reach long", "Move with your breath"], harder: ["Slower reps"] },
        ],
      },
      {
        label: "Pair 3",
        exercises: [
          { name: "Glute Bridge", sets: 2, reps: "10–15", icon: "⬆", cues: ["Drive through heels", "Ribs down", "Squeeze glutes"], harder: ["Pause at top", "Single-leg version"] },
          { name: "Dead Bug", sets: 2, reps: "6–10 /side", icon: "—", cues: ["Move slowly", "Exhale fully", "Keep low back stable"], harder: ["Longer exhale", "Straight-leg version"] },
        ],
      },
    ],
  },
};

const WEEK_PHASES = [
  { weeks: [1, 2], label: "Learn", sets: 2, desc: "2 sets · Focus on form" },
  { weeks: [3], label: "Build", sets: 3, desc: "3 sets · Add reps" },
  { weeks: [4], label: "Deload", sets: 2, desc: "2 sets · Leave 3+ reps in reserve" },
  { weeks: [5, 6, 7], label: "Build", sets: 3, desc: "3 sets · Add reps or load" },
  { weeks: [8], label: "Push", sets: 3, desc: "3 sets · Improve load/control" },
];

function getPhase(week) {
  return WEEK_PHASES.find((p) => p.weeks.includes(week)) || WEEK_PHASES[0];
}

function isCoreLike(name) {
  const n = name.toLowerCase();
  return n.includes("plank") || n.includes("knee raise") || n.includes("sit-up") || n.includes("dead bug");
}

function getEffectiveSets(exercise, phase) {
  return isCoreLike(exercise.name) ? Math.min(exercise.sets, 2) : Math.min(exercise.sets, phase.sets);
}

function getDefaultTarget(repsLabel) {
  if (!repsLabel) return 8;
  if (repsLabel.includes("sec")) return 30;
  const match = repsLabel.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 8;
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
  const completedSessions = Object.values(log).filter((v) => v?.completed).length;
  return Math.min(Math.max(Math.floor(completedSessions / 2) + 1, 1), 8);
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

// ─── BEEP ──────────────────────────────────────────────────────────
function playBeep(freq = 800, duration = 150, vol = 0.3) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = freq;
    gain.gain.value = vol;
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration / 1000);
    osc.stop(ctx.currentTime + duration / 1000);
  } catch {}
}

// ─── TIMER ──────────────────────────────────────────────────────────
function RestTimer({ seconds: initial, label, color, onDone }) {
  const [left, setLeft] = useState(initial);
  const cb = useRef(onDone); cb.current = onDone;
  useEffect(() => {
    if (left <= 0) { playBeep(1000, 300, 0.4); playBeep(1200, 300, 0.4); cb.current(); return; }
    if (left <= 3) playBeep(600, 100, 0.2);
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

// ─── HISTORY VIEW ──────────────────────────────────────────────────
function HistoryView({ log, setLog, setView }) {
  const [expanded, setExpanded] = useState(null);
  const entries = Object.entries(log).filter(([, v]) => v?.completed).sort(([a], [b]) => b.localeCompare(a));

  function formatDate(dateStr) {
    const d = new Date(dateStr + "T12:00:00");
    return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  }

  function groupByExercise(exercises) {
    if (!exercises) return [];
    const map = {};
    exercises.forEach((e) => {
      if (!map[e.name]) map[e.name] = { name: e.name, sets: [], pairLabel: e.pairLabel, repsLabel: e.repsLabel };
      map[e.name].sets.push(e.reps);
    });
    return Object.values(map);
  }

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
          const isOpen = expanded === date;
          const grouped = groupByExercise(v.exercises);
          const totalSets = v.exercises ? v.exercises.length : 0;

          return (
            <div key={date} style={{ background: "rgba(255,255,255,0.02)", border: `1px solid ${isOpen && w ? w.color + "20" : "rgba(255,255,255,0.04)"}`, borderRadius: 14, animation: `fadeIn ${0.2 + i * 0.05}s ease`, overflow: "hidden" }}>
              <button onClick={() => setExpanded(isOpen ? null : date)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", background: "none", border: "none", cursor: "pointer", color: "#fff", fontFamily: "'Sora', sans-serif", textAlign: "left" }}>
                {w && <div style={{ width: 36, height: 36, borderRadius: 10, background: `${w.color}12`, border: `1px solid ${w.color}25`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: w.color, ...S.mono, flexShrink: 0 }}>{w.label}</div>}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{w?.name || "Workout"}</div>
                  <div style={{ fontSize: 11, ...S.muted, marginTop: 2 }}>{formatDate(date)}{totalSets ? ` · ${totalSets} sets` : ""}</div>
                </div>
                <span style={{ fontSize: 16, color: "rgba(255,255,255,0.2)", transform: isOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s", flexShrink: 0 }}>▾</span>
              </button>

              {isOpen && (
                <div style={{ padding: "0 18px 16px", animation: "fadeIn 0.15s ease" }}>
                  <div style={{ height: 1, background: "rgba(255,255,255,0.06)", marginBottom: 14 }} />
                  {grouped.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {grouped.map((ex, j) => (
                        <div key={j} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 500, color: "rgba(255,255,255,0.7)" }}>{ex.name}</div>
                            <div style={{ fontSize: 11, ...S.muted, marginTop: 1 }}>{ex.repsLabel}</div>
                          </div>
                          <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                            {ex.sets.map((r, si) => (
                              <div key={si} style={{ ...S.mono, fontSize: 13, fontWeight: 600, color: w?.color || "#E8FF47", background: `${w?.color || "#E8FF47"}12`, padding: "4px 10px", borderRadius: 8, minWidth: 36, textAlign: "center" }}>{r}</div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ fontSize: 12, ...S.dim, textAlign: "center", padding: 8 }}>No detailed data for this session</div>
                  )}
                </div>
              )}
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
    // Default entry to the low end of the target range.
    const defaultReps = {};
    builtSteps.forEach((s, i) => { if (s.type === "exercise") defaultReps[i] = getDefaultTarget(s.exercise.reps); });
    setRepsLog(defaultReps);
    setView("guided");
  }

  function advanceStep() {
    if (stepIndex >= steps.length - 1) {
      const exerciseSummary = Object.entries(repsLog).map(([idx, r]) => {
        const s = steps[parseInt(idx)];
        if (!s || s.type !== "exercise") return null;
        return { name: s.exercise.name, set: s.setNumber, totalSets: s.totalSets, reps: r, repsLabel: s.exercise.reps, pairLabel: s.pairLabel };
      }).filter(Boolean);
      setLog((p) => ({ ...p, [todayKey()]: { completed: true, workout: activeWorkout, date: todayKey(), reps: repsLog, exercises: exerciseSummary } }));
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
    return <HistoryView log={log} setLog={setLog} setView={setView} />;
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
            <Li>If you get a 3rd day: use Workout C as a short movement reset</Li>

            <H4>2) Do not crush yourself</H4>
            <P>For most sets, stop when you feel you could do about 1–3 more reps with good form. Hard effort, but not sloppy, not complete failure on every set.</P>

            <H4>3) Progress simply</H4>
            <P>Each exercise has a rep range. Start with a weight you could probably do for a few reps more than the target. The first week should feel smooth.</P>
            <Li>Stay at the low end until the movement feels clean</Li>
            <Li>Add reps across sets before you add load</Li>
            <Li c="#E8FF47">When you hit the top of the range on all work sets with good form, make it harder: more load, less assistance, slower lowering, longer pause, or a harder variation</Li>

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
            <H4>6) Cool down for 2–3 min</H4>
            <Li>Hip flexor stretch: 30 sec /side</Li>
            <Li>90/90 thoracic reach: 5 slow reps /side</Li>
            <Li>Dead hang or doorway chest stretch: 20–30 sec</Li>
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
          <P>Weeks advance off completed sessions, not just calendar time. Week 4 is a planned deload. Deload early if sleep is poor for several nights, joints ache, or performance clearly drops.</P>

          <Divider />

          {/* ════════════════ WORKOUT A ════════════════ */}
          <H2><Tag c="#E8FF47">A</Tag> Workout A</H2>
          <P>Full-body session with squat, horizontal push/pull, direct glute work, and trunk stability.</P>

          <H3 color="rgba(255,255,255,0.3)">Pair 1</H3>
          <SupersetFlow a="Goblet Squat" b="Push-Up" sets={3} c="#E8FF47" />

          <Card>
            <ExHeader name="1) Goblet Squat" sets="2–3" reps="8–12" c="#E8FF47" />
            <P>Main knee-dominant leg work. Keep the dumbbell close, sit between your legs, and own the bottom position.</P>
            <Li c="#E8FF47">Use a range you can control without heels popping up</Li>
            <Li c="#E8FF47">When 12s are clean across all work sets, go heavier</Li>
          </Card>

          <Card>
            <ExHeader name="2) Push-Up" sets="2–3" reps="8–15" c="#E8FF47" />
            <P>Main horizontal push. Start on an incline if needed and lower the incline over time before chasing harder variations.</P>
            <Li>Keep ribs down and whole body stiff</Li>
            <Li>Use a setup that lets every rep look the same</Li>
          </Card>

          <H3 color="rgba(255,255,255,0.3)">Pair 2</H3>
          <SupersetFlow a="One-Arm Row" b="Glute Bridge" sets={3} c="#E8FF47" />

          <Card>
            <ExHeader name="3) One-Arm Dumbbell Row" sets="2–3" reps="8–15 each side" c="#E8FF47" />
            <P>Main horizontal pull. Brace well, pull the elbow toward the hip, and avoid twisting just to finish the rep.</P>
          </Card>

          <Card>
            <ExHeader name="4) DB Glute Bridge / Hip Thrust" sets="2–3" reps="10–15" c="#E8FF47" />
            <P>This replaces the duplicate RDL. It gives direct glute work with less lower-back fatigue and better hip-extension training for long desk days.</P>
            <Li>Drive through the whole foot and pause at the top</Li>
            <Li>Keep ribs down so it feels like glutes, not low back</Li>
          </Card>

          <H3 color="rgba(255,255,255,0.3)">Pair 3</H3>
          <SupersetFlow a="Suitcase Carry" b="Side Plank" sets={2} c="#E8FF47" />

          <Card>
            <ExHeader name="5) Suitcase Carry" sets="2" reps="30–45 sec each side" c="#E8FF47" />
            <P>One dumbbell only. Walk slowly without leaning toward it. This is one of the most useful parent-life exercises in the whole program.</P>
          </Card>

          <Card>
            <ExHeader name="6) Side Plank" sets="2" reps="20–40 sec each side" c="#E8FF47" />
            <P>Anti-rotation trunk work instead of abs as an afterthought. Keep the body long and hips high.</P>
          </Card>

          <Divider />

          {/* ════════════════ WORKOUT B ════════════════ */}
          <H2><Tag c="#47E8FF">B</Tag> Workout B</H2>
          <P>Full-body session with single-leg work, vertical press, pull-up progression, lateral movement, and loaded carries.</P>

          <H3 color="rgba(255,255,255,0.3)">Pair 1</H3>
          <SupersetFlow a="Reverse Lunge" b="Overhead Press" sets={3} c="#47E8FF" />

          <Card>
            <ExHeader name="1) Reverse Lunge / Bulgarian Split Squat" sets="2–3" reps="8–12 each leg" c="#47E8FF" />
            <P>Start with reverse lunges. Move to Bulgarians when balance and control improve. Most of the work should stay in the front leg.</P>
          </Card>

          <Card>
            <ExHeader name="2) DB Overhead Press" sets="2–3" reps="8–12" c="#47E8FF" />
            <P>Main vertical press. Keep ribs down and do not turn it into a standing backbend.</P>
          </Card>

          <H3 color="rgba(255,255,255,0.3)">Pair 2</H3>
          <SupersetFlow a="Inverted Row" b="Lateral Lunge" sets={3} c="#47E8FF" />

          <Card>
            <ExHeader name="3) Inverted Row / Assisted Pull-Up / Negative" sets="2–3" reps="5–10" c="#47E8FF" />
            <P>Use this progression:</P>
            <Li>Dead hang and scap pulls to learn position</Li>
            <Li>Inverted rows if full pull-ups are still far away</Li>
            <Li>Band or chair-assisted pull-ups next</Li>
            <Li c="#47E8FF">Only chase full reps after you can control 5–8 second negatives</Li>
          </Card>

          <Card>
            <ExHeader name="4) Lateral Lunge" sets="2" reps="6–10 each side" c="#47E8FF" />
            <P>Lateral work for hips, groin, and movement quality. Keep the non-working leg long and sit into one hip.</P>
          </Card>

          <H3 color="rgba(255,255,255,0.3)">Pair 3</H3>
          <SupersetFlow a="Farmer Carry" b="Dead Bug" sets={2} c="#47E8FF" />

          <Card>
            <ExHeader name="5) Farmer Carry" sets="2" reps="30–45 sec" c="#47E8FF" />
            <P>Two dumbbells, tall posture, steady walk. This is loaded posture and grip training without needing more equipment.</P>
          </Card>

          <Card>
            <ExHeader name="6) Dead Bug / Hanging Knee Raise" sets="2" reps="6–12 each side" c="#47E8FF" />
            <P>Dead bug is the default. Hanging knee raises are great if you can do them without hip or back irritation and without swinging everywhere.</P>
          </Card>

          <Divider />

          {/* ════════════════ WORKOUT C ════════════════ */}
          <H2><Tag c="#FF47E8">C</Tag> Workout C: 15-Min Movement Reset</H2>
          <P>This is not a third hard lifting day. It is a low-friction movement session meant to improve compliance, posture, hips, shoulders, and recovery.</P>

          <Card>
            <H4>Pair 1</H4>
            <Li>Farmer carry — 2 rounds of 30–45 sec</Li>
            <Li>Dead hang or scap pull — 2 rounds of 15–30 sec</Li>
            <H4>Pair 2</H4>
            <Li>Hip flexor stretch — 2 rounds of 30–45 sec /side</Li>
            <Li>90/90 thoracic reach — 2 rounds of 5–8 /side</Li>
            <H4>Pair 3</H4>
            <Li>Glute bridge — 2 rounds of 10–15</Li>
            <Li>Dead bug — 2 rounds of 6–10 /side</Li>
          </Card>

          <Divider />

          {/* ── FIRST 2 WEEKS ── */}
          <H2>First 2 Weeks: What to Actually Do</H2>

          <Card>
            <H4>Week 1 — Workout A</H4>
            <Li>Goblet squat — 2 × 8</Li>
            <Li>Push-up — 2 × 8</Li>
            <Li>One-arm row — 2 × 10 each side</Li>
            <Li>Glute bridge or hip thrust — 2 × 10</Li>
            <Li>Suitcase carry — 2 × 30 sec each side</Li>
            <Li>Side plank — 2 × 20 sec each side</Li>

            <H4>Week 1 — Workout B</H4>
            <Li>Reverse lunge — 2 × 8 each leg</Li>
            <Li>Overhead press — 2 × 8</Li>
            <Li>Inverted row or assisted pull-up — 2 × 5–8</Li>
            <Li>Lateral lunge — 2 × 6 each side</Li>
            <Li>Farmer carry — 2 × 30 sec</Li>
            <Li>Dead bug — 2 × 6 each side</Li>

            <H4>Week 1 — Workout C</H4>
            <Li>Carry + hang + hip stretch + thoracic reach + glute bridge + dead bug</Li>
            <Li>Keep it easy. You should finish feeling better than when you started.</Li>

            <H4>Week 2</H4>
            <P>Try to add 1–2 reps per set, 5–10 more seconds on carries or hangs, or slightly better control. Do not rush load if positions are sloppy.</P>
          </Card>

          <Divider />

          {/* ── PROGRESSION EXAMPLES ── */}
          <H2>Progression Examples</H2>
          <Card>
            <H4>Goblet Squat</H4>
            <div style={{ ...S.mono, fontSize: 12, color: "rgba(255,255,255,0.45)", lineHeight: 1.8, marginBottom: 8 }}>
              8, 8 → 9, 8 → 10, 9, 8 → 12, 12, 12<br />Then go heavier and return to 8s
            </div>
            <H4>Push-Up</H4>
            <P>Higher incline → lower incline → floor push-up → feet elevated</P>
            <H4>Pull-Up Path</H4>
            <P>Dead hang/scap pull → inverted row → assisted pull-up → 5–8 second negatives → full pull-up</P>
            <H4>Carries</H4>
            <P>Longer duration first, then heavier dumbbells</P>
            <H4>Glute Bridge / Hip Thrust</H4>
            <P>12–15 clean reps → longer pause at top → heavier dumbbell → single-leg version</P>
          </Card>

          <Divider />

          {/* ── LIGHT DUMBBELLS ── */}
          <H2>If Your Dumbbells Are Light</H2>
          <Card>
            <P>If the dumbbells stop feeling challenging:</P>
            <Li c="#E8FF47">Slow the lowering to 3 seconds</Li>
            <Li c="#E8FF47">Add a 1–2 second pause</Li>
            <Li c="#E8FF47">Use single-leg or offset versions</Li>
            <Li c="#E8FF47">Increase carry time before adding complexity</Li>
            <Li c="#E8FF47">Shorten rest slightly only after form is solid</Li>
            <H4>Best exercises for lighter dumbbells</H4>
            <Li>Bulgarian split squat</Li>
            <Li>Reverse lunge</Li>
            <Li>One-arm row</Li>
            <Li>Single-arm overhead press</Li>
            <Li>Hip thrust with pause</Li>
            <Li>Suitcase and farmer carries</Li>
          </Card>

          {/* ── TROUBLESHOOTING ── */}
          <H2>What to Do if an Exercise Feels Bad</H2>
          <Card>
            <H4>Knees hurt on squat/lunge</H4>
            <Li>Shorten range</Li>
            <Li>Use reverse lunge before Bulgarian split squat</Li>
            <Li>Slow down and own the bottom</Li>
            <Li>Hold onto support if balance is the real issue</Li>

            <H4>Lower back feels bad on bridges, carries, or bugs</H4>
            <Li>Keep ribs down and reduce range</Li>
            <Li>Use lighter weight on carries</Li>
            <Li>Exhale fully on dead bugs instead of rushing</Li>

            <H4>Shoulders hurt on push-up or press</H4>
            <Li>Reduce range</Li>
            <Li>Use incline push-ups</Li>
            <Li>Tuck elbows a bit more</Li>
            <Li>Use a neutral grip on dumbbells</Li>

            <H4>Pull-ups feel impossible</H4>
            <Li>Do dead hangs</Li>
            <Li>Scapular pulls</Li>
            <Li>Inverted rows</Li>
            <Li>Assisted reps before negatives</Li>
          </Card>

          {/* ── GLOSSARY ── */}
          <H2>Simple Exercise Glossary</H2>
          <Card>
            <H4>Inverted Row</H4>
            <P>A horizontal pulling exercise where your body is under a bar, table, or straps and you pull your chest toward it. Great bridge to pull-ups.</P>
            <H4>Scapular Pull</H4>
            <P>Hang from the bar and pull your shoulders down slightly without bending elbows much. Then relax back down. Good for learning pull-up control.</P>
            <H4>Dead Hang</H4>
            <P>Just hang from the bar with relaxed or slightly active shoulders. Good for grip and shoulder comfort if it feels okay.</P>
            <H4>Carry</H4>
            <P>Walk with load while staying tall and controlled. Carries train grip, trunk stiffness, posture, and real-world strength all at once.</P>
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
            <Li c="#E8FF47">Stronger back, legs, glutes, and pressing muscles</Li>
            <Li c="#E8FF47">Visible improvement if your diet is decent</Li>
            <Li c="#E8FF47">Better pull-up ability</Li>
            <Li c="#E8FF47">Better movement quality and posture</Li>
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
