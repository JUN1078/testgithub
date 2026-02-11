import { useEffect, useState } from "react";
import {
  getDailyNeeds,
  getWeeklySummary,
  logFood,
  login,
  uploadCoros,
  uploadInbody
} from "./api.js";

function Section({ title, children }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [daily, setDaily] = useState(null);
  const [weekly, setWeekly] = useState(null);
  const [foodType, setFoodType] = useState("text");
  const [foodText, setFoodText] = useState("2 eggs and oats");
  const [inbodyText, setInbodyText] = useState("BMR: 1413 Weight: 68 SMM: 28 PBF: 21");
  const [inbodyFile, setInbodyFile] = useState(null);
  const [corosText, setCorosText] = useState("Active Calories: 850 Training Load: 145 Avg HR: 152 Recovery: low Resting HR: 61");
  const [corosFile, setCorosFile] = useState(null);
  const [status, setStatus] = useState("");

  async function refreshData(userId = "demo-user") {
    const [d, w] = await Promise.all([getDailyNeeds(userId), getWeeklySummary(userId)]);
    setDaily(d);
    setWeekly(w);
  }

  useEffect(() => {
    async function init() {
      const auth = await login();
      setUser(auth.user);
      await refreshData(auth.user.id);
    }
    init().catch((err) => setStatus(err.message));
  }, []);

  async function handleFoodSubmit(event) {
    event.preventDefault();
    if (!user) return;
    setStatus("Logging food...");
    await logFood({
      userId: user.id,
      inputType: foodType,
      text: foodText
    });
    await refreshData(user.id);
    setStatus("Food logged.");
  }

  async function handleInbodySubmit(event) {
    event.preventDefault();
    if (!user) return;
    setStatus("Saving InBody...");
    await uploadInbody({
      userId: user.id,
      rawText: inbodyText,
      file: inbodyFile
    });
    await refreshData(user.id);
    setStatus("InBody updated.");
  }

  async function handleCorosSubmit(event) {
    event.preventDefault();
    if (!user) return;
    setStatus("Saving COROS metrics...");
    await uploadCoros({
      userId: user.id,
      rawText: corosText,
      file: corosFile
    });
    await refreshData(user.id);
    setStatus("COROS upload parsed.");
  }

  return (
    <main className="layout">
      <header className="hero">
        <h1>FuelAI Energy Engine</h1>
        <p>Calories as fuel, based on body composition, training load, and recovery.</p>
      </header>

      <div className="grid">
        <Section title="Food Log">
          <form onSubmit={handleFoodSubmit}>
            <select value={foodType} onChange={(e) => setFoodType(e.target.value)}>
              <option value="text">Text</option>
              <option value="voice">Voice Transcript</option>
              <option value="photo">Photo Description</option>
            </select>
            <textarea value={foodText} onChange={(e) => setFoodText(e.target.value)} rows={3} />
            <button type="submit">Log Food</button>
          </form>
        </Section>

        <Section title="InBody Upload (OCR text)">
          <form onSubmit={handleInbodySubmit}>
            <input type="file" accept=".png,.jpg,.jpeg,.pdf" onChange={(e) => setInbodyFile(e.target.files?.[0] || null)} />
            <textarea value={inbodyText} onChange={(e) => setInbodyText(e.target.value)} rows={3} />
            <button type="submit">Save InBody</button>
          </form>
        </Section>

        <Section title="COROS Screenshot Parse (OCR text)">
          <form onSubmit={handleCorosSubmit}>
            <input type="file" accept=".png,.jpg,.jpeg" onChange={(e) => setCorosFile(e.target.files?.[0] || null)} />
            <textarea value={corosText} onChange={(e) => setCorosText(e.target.value)} rows={3} />
            <button type="submit">Save COROS</button>
          </form>
        </Section>

        <Section title="Daily Dashboard">
          {!daily ? <p>No data yet.</p> : (
            <div className="stats">
              <p><strong>Target Intake:</strong> {daily.targetCalories} kcal</p>
              <p><strong>Intake Logged:</strong> {daily.intakeCalories} kcal</p>
              <p><strong>Fueling Score:</strong> {daily.fuelingScore}/100</p>
              <p><strong>Load:</strong> {daily.loadClass}</p>
              <p><strong>Macros:</strong> P {daily.macroTargets.proteinTarget}g / C {daily.macroTargets.carbsTarget}g / F {daily.macroTargets.fatTarget}g</p>
              <p><strong>AI Summary:</strong> {daily.aiSummary}</p>
            </div>
          )}
        </Section>

        <Section title="Weekly Trend">
          {!weekly ? <p>No trend data.</p> : (
            <ul className="list">
              {weekly.days.map((d) => (
                <li key={d.date}>
                  <span>{d.date}</span>
                  <span>Intake {d.intakeCalories} kcal</span>
                  <span>Burn {d.activeCalories} kcal</span>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <footer className="status">{status}</footer>
    </main>
  );
}
