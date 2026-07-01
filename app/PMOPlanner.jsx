"use client";

import React, { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

const MS_PER_DAY = 86400000;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

const addDays = (date, days) => new Date(date.getTime() + days * MS_PER_DAY);

const diffDays = (a, b) => (b.getTime() - a.getTime()) / MS_PER_DAY;

const toISOInput = (d) => {
  const off = d.getTimezoneOffset();
  const local = new Date(d.getTime() - off * 60000);
  return local.toISOString().slice(0, 10);
};

const fromISOInput = (s) => new Date(`${s}T00:00:00`);

const fmtDate = (d) =>
  d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });

const fmtDays = (n) => `${Math.round(n * 10) / 10} j`;

let idSeq = 0;
const genId = (prefix) => `${prefix}-${idSeq++}-${Math.random().toString(36).slice(2, 7)}`;

const PESSIMISM_FACTOR = { Aucune: 1.15, Modérée: 1.3, Forte: 1.5 };
const BUFFER_PCT = { Aucune: 0.3, Modérée: 0.4, Forte: 0.5 };
const SCORE_VAL = { Faible: 1, Moyenne: 2, Forte: 3 };
const STATUS_OPTIONS = ["Non démarré", "En cours", "Fait", "Bloqué"];

/* ------------------------------------------------------------------ */
/* Skeleton generation                                                */
/* ------------------------------------------------------------------ */

function makeMilestone(name, pct, totalDays, pessimism, isLot = false) {
  const M = Math.max(Math.round(totalDays * pct), 1);
  const O = Math.max(Math.round(M * 0.85), 1);
  const P = Math.max(Math.round(M * pessimism), M + 1);
  return {
    id: genId("ms"),
    name,
    status: "Non démarré",
    O,
    M,
    P,
    progressPct: 0,
    daysSinceUpdate: 0,
    isLot,
  };
}

function generateSkeleton(type, startISO, deadlineISO, dependencyLevel, numLots) {
  const totalDays = Math.max(
    diffDays(fromISOInput(startISO), fromISOInput(deadlineISO)),
    3
  );
  const pessimism = PESSIMISM_FACTOR[dependencyLevel] ?? 1.15;

  if (type === "recurrent") {
    return [
      makeMilestone("Lancement", 0.15, totalDays, pessimism),
      makeMilestone("Exécution", 0.55, totalDays, pessimism),
      makeMilestone("Clôture - Validation", 0.3, totalDays, pessimism),
    ];
  }
  if (type === "nouveau") {
    return [
      makeMilestone("Cadrage", 0.1, totalDays, pessimism),
      makeMilestone("Validation du cadrage", 0.05, totalDays, pessimism),
      makeMilestone("Réalisation", 0.55, totalDays, pessimism),
      makeMilestone("Test - Vérification", 0.15, totalDays, pessimism),
      makeMilestone("Déploiement - Clôture", 0.15, totalDays, pessimism),
    ];
  }
  // chantier
  const n = Math.max(numLots || 1, 1);
  const lotPct = 0.7 / n;
  const list = [makeMilestone("Cadrage global", 0.15, totalDays, pessimism)];
  for (let i = 1; i <= n; i++) {
    list.push(makeMilestone(`Lot ${i}`, lotPct, totalDays, pessimism, true));
  }
  list.push(makeMilestone("Clôture globale", 0.15, totalDays, pessimism));
  return list;
}

/* ------------------------------------------------------------------ */
/* Schedule computation                                               */
/* ------------------------------------------------------------------ */

function computeSchedule(milestones, startISO) {
  let cursor = fromISOInput(startISO);
  return milestones.map((m) => {
    const pertDuration = (m.O + 4 * m.M + m.P) / 6;
    const stdev = (m.P - m.O) / 6;
    const msStart = new Date(cursor);
    const msEnd = addDays(msStart, pertDuration);
    cursor = msEnd;
    const feedingBuffer = m.isLot ? pertDuration * 0.5 : 0;
    return { ...m, pertDuration, stdev, startDate: msStart, endDate: msEnd, feedingBuffer };
  });
}

function computeRAG(m, today) {
  if (m.status === "Fait") {
    return { code: "VERT", label: "Fait", ecart: 0, pctElapsed: 100 };
  }
  const total = m.pertDuration;
  let elapsed = diffDays(m.startDate, today);
  elapsed = clamp(elapsed, 0, total);
  const pctElapsed = total > 0 ? (elapsed / total) * 100 : 100;
  const ecart = pctElapsed - m.progressPct;
  let code;
  if (ecart <= 5) code = "VERT";
  else if (ecart <= 15) code = "AMBRE";
  else code = "ROUGE";
  return { code, ecart, pctElapsed };
}

const RAG_LABEL = { VERT: "Vert", AMBRE: "Ambre", ROUGE: "Rouge" };

/* ------------------------------------------------------------------ */
/* Small UI atoms                                                     */
/* ------------------------------------------------------------------ */

function InfoTip({ text }) {
  return (
    <span className="pmo-infotip" title={text}>
      i
    </span>
  );
}

function RagBadge({ code }) {
  return <span className={`pmo-rag pmo-rag--${code.toLowerCase()}`}>{RAG_LABEL[code]}</span>;
}

function Field({ label, children, hint }) {
  return (
    <label className="pmo-field">
      <span className="pmo-field__label">
        {label}
        {hint ? <InfoTip text={hint} /> : null}
      </span>
      {children}
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Setup form                                                         */
/* ------------------------------------------------------------------ */

function SetupForm({ onSubmit }) {
  const today = new Date();
  const [name, setName] = useState("");
  const [type, setType] = useState("nouveau");
  const [startISO, setStartISO] = useState(toISOInput(today));
  const [deadlineISO, setDeadlineISO] = useState(toISOInput(addDays(today, 60)));
  const [dependency, setDependency] = useState("Modérée");
  const [numLots, setNumLots] = useState(3);
  const [tensions, setTensions] = useState(["", "", ""]);
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (!name.trim()) return setError("Le nom du projet est requis.");
    if (fromISOInput(deadlineISO) <= fromISOInput(startISO))
      return setError("La deadline doit être postérieure à la date de début.");
    if (type === "chantier" && (!numLots || numLots < 1))
      return setError("Indiquez au moins 1 lot pour un gros chantier multi-lots.");
    setError("");
    onSubmit({ name: name.trim(), type, startISO, deadlineISO, dependency, numLots, tensions });
  };

  return (
    <div className="pmo-setup">
      <div className="pmo-setup__intro">
        <span className="pmo-eyebrow">Boîte à outils PMO — CCPM / PERT</span>
        <h1>Planificateur de portefeuille</h1>
        <p>
          Cadrez un projet en trois minutes : jalons proportionnés, marge de sécurité
          regroupée en bout de chaîne, et un seul indicateur qui prédit vraiment le
          dérapage — le fever chart.
        </p>
      </div>

      <div className="pmo-card pmo-setup__form">
        <Field label="Nom du projet">
          <input
            className="pmo-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. Refonte procédure retard Code D"
          />
        </Field>

        <Field
          label="Type de projet"
          hint="Le type conditionne le squelette de jalons généré automatiquement."
        >
          <select className="pmo-input" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="recurrent">Récurrent / déjà fait</option>
            <option value="nouveau">Nouveau / incertain</option>
            <option value="chantier">Gros chantier multi-lots</option>
          </select>
        </Field>

        <div className="pmo-setup__row">
          <Field label="Date de début">
            <input
              type="date"
              className="pmo-input"
              value={startISO}
              onChange={(e) => setStartISO(e.target.value)}
            />
          </Field>
          <Field label="Deadline finale">
            <input
              type="date"
              className="pmo-input"
              value={deadlineISO}
              onChange={(e) => setDeadlineISO(e.target.value)}
            />
          </Field>
        </div>

        <Field
          label="Niveau de dépendance externe"
          hint="Forte dépendance (validation tierce, DGAC, fournisseur…) = buffer projet plus généreux et estimation pessimiste relevée."
        >
          <select
            className="pmo-input"
            value={dependency}
            onChange={(e) => setDependency(e.target.value)}
          >
            <option value="Aucune">Aucune</option>
            <option value="Modérée">Modérée</option>
            <option value="Forte">Forte</option>
          </select>
        </Field>

        {type === "chantier" && (
          <Field label="Nombre de lots estimé">
            <input
              type="number"
              min={1}
              max={12}
              className="pmo-input"
              value={numLots}
              onChange={(e) => setNumLots(parseInt(e.target.value || "1", 10))}
            />
          </Field>
        )}

        <div className="pmo-field">
          <span className="pmo-field__label">Points de tension connus (facultatif)</span>
          {tensions.map((t, i) => (
            <input
              key={i}
              className="pmo-input pmo-input--stacked"
              placeholder={`Point de tension ${i + 1}`}
              value={t}
              onChange={(e) => {
                const next = [...tensions];
                next[i] = e.target.value;
                setTensions(next);
              }}
            />
          ))}
        </div>

        {error && <div className="pmo-error">{error}</div>}

        <button className="pmo-btn pmo-btn--primary" onClick={handleSubmit}>
          Générer le plan
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Fever chart                                                        */
/* ------------------------------------------------------------------ */

function FeverChart({ point, totalCritical, bufferDays }) {
  const bandData = [];
  for (let x = 0; x <= 100; x += 5) {
    const y1 = clamp(x - 12, 0, 100);
    const y2 = clamp(x + 12, 0, 100);
    bandData.push({
      x,
      green: y1,
      amber: y2 - y1,
      red: 120 - y2,
    });
  }

  return (
    <div className="pmo-card pmo-fever">
      <div className="pmo-fever__head">
        <div>
          <span className="pmo-eyebrow">Signal de dérapage — CCPM</span>
          <h2>Fever chart : consommation du buffer projet</h2>
        </div>
        <div className="pmo-fever__zone" data-zone={point.zone}>
          Zone actuelle : <strong>{point.zoneLabel}</strong>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={340}>
        <ComposedChart data={bandData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
          <CartesianGrid stroke="#2A3140" strokeDasharray="3 3" />
          <XAxis
            dataKey="x"
            type="number"
            domain={[0, 100]}
            stroke="#9AA4B2"
            tickFormatter={(v) => `${v}%`}
            label={{
              value: "Avancement du chemin critique",
              position: "insideBottom",
              offset: -6,
              fill: "#9AA4B2",
            }}
          />
          <YAxis
            type="number"
            domain={[0, 120]}
            stroke="#9AA4B2"
            tickFormatter={(v) => `${v}%`}
            label={{
              value: "Buffer consommé",
              angle: -90,
              position: "insideLeft",
              fill: "#9AA4B2",
            }}
          />
          <Tooltip
            contentStyle={{ background: "#171B22", border: "1px solid #2A3140", color: "#F7F8FA" }}
            formatter={(v, name) => [`${Math.round(v)}%`, name]}
          />
          <Area
            type="monotone"
            dataKey="green"
            stackId="zones"
            stroke="none"
            fill="#2EA043"
            fillOpacity={0.18}
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="amber"
            stackId="zones"
            stroke="none"
            fill="#D9A02B"
            fillOpacity={0.22}
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="red"
            stackId="zones"
            stroke="none"
            fill="#DA3633"
            fillOpacity={0.22}
            isAnimationActive={false}
          />
          <Scatter
            data={[{ x: point.x, y: clamp(point.y, 0, 120) }]}
            fill={point.color}
            shape="star"
          />
        </ComposedChart>
      </ResponsiveContainer>

      <div className="pmo-fever__legend">
        <span>
          <i className="pmo-swatch" style={{ background: "#2EA043" }} /> Vert — buffer consommé
          &lt; avancement
        </span>
        <span>
          <i className="pmo-swatch" style={{ background: "#D9A02B" }} /> Ambre — consommation
          proche de l'avancement
        </span>
        <span>
          <i className="pmo-swatch" style={{ background: "#DA3633" }} /> Rouge — buffer consommé
          &gt; avancement du chemin critique
        </span>
      </div>

      <div className="pmo-fever__stats">
        <div>
          <span className="pmo-kpi__label">Chemin critique</span>
          <span className="pmo-kpi__value">{fmtDays(totalCritical)}</span>
        </div>
        <div>
          <span className="pmo-kpi__label">Buffer projet</span>
          <span className="pmo-kpi__value">{fmtDays(bufferDays)}</span>
        </div>
        <div>
          <span className="pmo-kpi__label">Avancement réel déclaré</span>
          <span className="pmo-kpi__value">{Math.round(point.x)}%</span>
        </div>
        <div>
          <span className="pmo-kpi__label">Buffer consommé</span>
          <span className="pmo-kpi__value">{Math.round(point.y)}%</span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Milestone card                                                     */
/* ------------------------------------------------------------------ */

function MilestoneCard({ m, index, onChange, onRemove }) {
  const rag = m._rag;
  const frozen = m.daysSinceUpdate > 15 && m.status !== "Fait";

  const set = (field) => (e) => {
    const raw = e.target.value;
    const value = ["O", "M", "P", "progressPct", "daysSinceUpdate"].includes(field)
      ? clamp(parseFloat(raw || "0"), 0, field === "progressPct" ? 100 : 9999)
      : raw;
    onChange({ ...m, [field]: value });
  };

  return (
    <div className={`pmo-ms pmo-ms--${rag.code.toLowerCase()}`}>
      <div className="pmo-ms__top">
        <span className="pmo-ms__index">{String(index + 1).padStart(2, "0")}</span>
        <input className="pmo-input pmo-ms__name" value={m.name} onChange={set("name")} />
        <RagBadge code={rag.code} />
        {frozen && (
          <span className="pmo-freeze" title="Aucune mise à jour depuis plus de 15 jours">
            ⚠ Gel
          </span>
        )}
        {m.isLot && <span className="pmo-lot-tag">Lot</span>}
        <button className="pmo-btn pmo-btn--ghost pmo-ms__remove" onClick={() => onRemove(m.id)}>
          Supprimer
        </button>
      </div>

      <div className="pmo-ms__dates">
        <span>
          {fmtDate(m.startDate)} → {fmtDate(m.endDate)}
        </span>
        <span className="pmo-ms__stdev">
          cible ± {Math.round(m.stdev * 10) / 10} j — durée PERT {fmtDays(m.pertDuration)}
        </span>
        {m.isLot && (
          <span className="pmo-ms__feeding" title="Buffer d'alimentation = 50% de la durée du lot, protège le point de fusion vers la clôture globale.">
            buffer d'alimentation : {fmtDays(m.feedingBuffer)}
          </span>
        )}
      </div>

      <div className="pmo-ms__grid">
        <Field label="Optimiste (O)" hint="Durée si tout se passe sans accroc, en jours.">
          <input type="number" className="pmo-input" value={m.O} onChange={set("O")} />
        </Field>
        <Field label="Probable (M)" hint="Durée la plus vraisemblable, en jours.">
          <input type="number" className="pmo-input" value={m.M} onChange={set("M")} />
        </Field>
        <Field
          label="Pessimiste (P)"
          hint="Doit intégrer le risque de dépendance externe déclaré au cadrage."
        >
          <input type="number" className="pmo-input" value={m.P} onChange={set("P")} />
        </Field>
        <Field label="Statut">
          <select className="pmo-input" value={m.status} onChange={set("status")}>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Avancement déclaré (%)">
          <input
            type="number"
            min={0}
            max={100}
            className="pmo-input"
            value={m.progressPct}
            onChange={set("progressPct")}
          />
        </Field>
        <Field label="Jours depuis dernier point">
          <input
            type="number"
            min={0}
            className="pmo-input"
            value={m.daysSinceUpdate}
            onChange={set("daysSinceUpdate")}
          />
        </Field>
      </div>

      <div className="pmo-ms__ecart">
        % temps écoulé {Math.round(rag.pctElapsed)}% — écart vs avancement déclaré{" "}
        <strong>{Math.round(rag.ecart)} pts</strong>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Risk registry                                                      */
/* ------------------------------------------------------------------ */

function scoreOf(risk) {
  return SCORE_VAL[risk.probability] * SCORE_VAL[risk.impact];
}

function riskColor(score) {
  if (score >= 6) return "rouge";
  if (score >= 3) return "ambre";
  return "vert";
}

function RiskRegistry({ risks, setRisks }) {
  const sorted = useMemo(() => [...risks].sort((a, b) => scoreOf(b) - scoreOf(a)), [risks]);

  const update = (id, field, value) => {
    setRisks(risks.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };
  const remove = (id) => setRisks(risks.filter((r) => r.id !== id));
  const add = () =>
    setRisks([
      ...risks,
      { id: genId("risk"), description: "", probability: "Moyenne", impact: "Moyenne", mitigation: "", owner: "" },
    ]);

  return (
    <div className="pmo-card pmo-risks">
      <div className="pmo-risks__head">
        <div>
          <span className="pmo-eyebrow">Registre séparé de la timeline</span>
          <h2>Points de tension</h2>
        </div>
        <button className="pmo-btn pmo-btn--secondary" onClick={add}>
          + Ajouter un point de tension
        </button>
      </div>

      {sorted.length === 0 && <p className="pmo-empty">Aucun point de tension enregistré.</p>}

      <div className="pmo-risks__table">
        {sorted.map((r) => {
          const score = scoreOf(r);
          const color = riskColor(score);
          return (
            <div key={r.id} className={`pmo-risk-row pmo-risk-row--${color}`}>
              <input
                className="pmo-input pmo-risk-row__desc"
                placeholder="Description du risque"
                value={r.description}
                onChange={(e) => update(r.id, "description", e.target.value)}
              />
              <select
                className="pmo-input"
                value={r.probability}
                onChange={(e) => update(r.id, "probability", e.target.value)}
              >
                <option>Faible</option>
                <option>Moyenne</option>
                <option>Forte</option>
              </select>
              <select
                className="pmo-input"
                value={r.impact}
                onChange={(e) => update(r.id, "impact", e.target.value)}
              >
                <option>Faible</option>
                <option>Moyenne</option>
                <option>Forte</option>
              </select>
              <span className={`pmo-score pmo-score--${color}`}>{score}</span>
              <input
                className="pmo-input"
                placeholder="Plan de mitigation"
                value={r.mitigation}
                onChange={(e) => update(r.id, "mitigation", e.target.value)}
              />
              <input
                className="pmo-input pmo-risk-row__owner"
                placeholder="Owner"
                value={r.owner}
                onChange={(e) => update(r.id, "owner", e.target.value)}
              />
              <button className="pmo-btn pmo-btn--ghost" onClick={() => remove(r.id)}>
                ✕
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Toolbox panel                                                      */
/* ------------------------------------------------------------------ */

function ToolboxPanel({ open, onClose, worstRag }) {
  const cadence = worstRag === "VERT" ? "Mensuelle" : "Hebdomadaire";
  return (
    <div className={`pmo-toolbox ${open ? "pmo-toolbox--open" : ""}`}>
      <div className="pmo-toolbox__head">
        <span className="pmo-eyebrow">Boîte à outils PMO</span>
        <button className="pmo-btn pmo-btn--ghost" onClick={onClose}>
          Fermer
        </button>
      </div>

      <div className="pmo-toolbox__cadence">
        Cadence de revue recommandée pour ce projet :{" "}
        <strong>{cadence}</strong>
      </div>

      <div className="pmo-toolbox__item">
        <h3>Estimation analogique vs PERT</h3>
        <p>
          L'estimation analogique compare à un projet passé similaire — rapide, utile pour un
          jalon récurrent déjà fait dix fois. La méthode PERT (O, M, P) force à expliciter
          l'incertitude quand le travail est nouveau ou dépend d'un tiers : c'est elle qui
          alimente le buffer projet.
        </p>
      </div>

      <div className="pmo-toolbox__item">
        <h3>Syndrome de l'étudiant &amp; loi de Parkinson</h3>
        <p>
          Une marge posée sur chaque tâche individuelle se dissout systématiquement : le travail
          démarre tard (syndrome de l'étudiant) et s'étale pour occuper tout le temps disponible
          (loi de Parkinson). D'où le choix CCPM : aucune marge tâche par tâche, un seul buffer
          projet regroupé en bout de chaîne.
        </p>
      </div>

      <div className="pmo-toolbox__item">
        <h3>RACI express</h3>
        <p>
          Un jalon doit avoir un seul Owner responsable — jamais une liste de collaborateurs sans
          arbitrage. Consulté et Informé peuvent être plusieurs ; Responsable ne l'est jamais.
        </p>
      </div>

      <div className="pmo-toolbox__item">
        <h3>Cadence de revue</h3>
        <p>
          Hebdomadaire si le projet est Ambre ou Rouge, mensuelle s'il est Vert. Un jalon gelé
          depuis plus de 15 jours mérite un point même s'il affiche encore un statut vert.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                          */
/* ------------------------------------------------------------------ */

function Dashboard({ project, milestones, setMilestones, risks, setRisks, onReset }) {
  const [todayISO, setTodayISO] = useState(toISOInput(new Date()));
  const [toolboxOpen, setToolboxOpen] = useState(false);

  const scheduled = useMemo(
    () => computeSchedule(milestones, project.startISO),
    [milestones, project.startISO]
  );

  const today = fromISOInput(todayISO);

  const withRag = useMemo(
    () => scheduled.map((m) => ({ ...m, _rag: computeRAG(m, today) })),
    [scheduled, todayISO]
  );

  const totalCritical = scheduled.reduce((s, m) => s + m.pertDuration, 0);
  const bufferPct = BUFFER_PCT[project.dependency] ?? 0.3;
  const bufferDays = totalCritical * bufferPct;
  const lastEnd = scheduled.length ? scheduled[scheduled.length - 1].endDate : fromISOInput(project.startISO);
  const bufferEnd = addDays(lastEnd, bufferDays);
  const deadline = fromISOInput(project.deadlineISO);
  const overrunDays = diffDays(deadline, bufferEnd);

  const feverPoint = useMemo(() => {
    const offset = clamp(diffDays(fromISOInput(project.startISO), today), 0, totalCritical);
    const plannedPct = totalCritical > 0 ? (offset / totalCritical) * 100 : 0;
    const actualPct =
      totalCritical > 0
        ? scheduled.reduce((s, m) => s + m.progressPct * m.pertDuration, 0) / totalCritical
        : 0;
    const delayDays = ((plannedPct - actualPct) / 100) * totalCritical;
    const bufferConsumed = bufferDays > 0 ? Math.max(0, (delayDays / bufferDays) * 100) : 0;
    let zone = "vert";
    if (bufferConsumed > actualPct + 12) zone = "rouge";
    else if (bufferConsumed > actualPct - 12) zone = "ambre";
    const color = zone === "vert" ? "#2EA043" : zone === "ambre" ? "#D9A02B" : "#DA3633";
    const zoneLabel = zone === "vert" ? "Vert" : zone === "ambre" ? "Ambre" : "Rouge";
    return { x: actualPct, y: bufferConsumed, zone, zoneLabel, color };
  }, [scheduled, totalCritical, bufferDays, todayISO, project.startISO]);

  const worstRag = withRag.reduce((worst, m) => {
    const order = { VERT: 0, AMBRE: 1, ROUGE: 2 };
    return order[m._rag.code] > order[worst] ? m._rag.code : worst;
  }, "VERT");

  const updateMilestone = (updated) => {
    setMilestones(milestones.map((m) => (m.id === updated.id ? { ...m, ...pick(updated) } : m)));
  };
  const pick = (m) => ({
    name: m.name,
    status: m.status,
    O: m.O,
    M: m.M,
    P: m.P,
    progressPct: m.progressPct,
    daysSinceUpdate: m.daysSinceUpdate,
  });
  const removeMilestone = (id) => setMilestones(milestones.filter((m) => m.id !== id));
  const addMilestone = () =>
    setMilestones([
      ...milestones,
      { id: genId("ms"), name: "Nouveau jalon", status: "Non démarré", O: 4, M: 5, P: 8, progressPct: 0, daysSinceUpdate: 0, isLot: false },
    ]);

  return (
    <div className="pmo-dashboard">
      <header className="pmo-header">
        <div>
          <span className="pmo-eyebrow">{typeLabel(project.type)} · dépendance {project.dependency}</span>
          <h1>{project.name}</h1>
          <div className="pmo-header__meta">
            <span>Début {fmtDate(fromISOInput(project.startISO))}</span>
            <span>Deadline {fmtDate(deadline)}</span>
            <span>Fin projetée + buffer {fmtDate(bufferEnd)}</span>
          </div>
        </div>
        <div className="pmo-header__actions">
          <Field label="Aujourd'hui (simulé)">
            <input
              type="date"
              className="pmo-input"
              value={todayISO}
              onChange={(e) => setTodayISO(e.target.value)}
            />
          </Field>
          <button className="pmo-btn pmo-btn--secondary" onClick={() => setToolboxOpen(true)}>
            Boîte à outils PMO
          </button>
          <button className="pmo-btn pmo-btn--ghost" onClick={onReset}>
            Nouveau projet
          </button>
        </div>
      </header>

      {overrunDays > 0 && (
        <div className="pmo-banner pmo-banner--warning">
          La fin projetée (jalons + buffer projet) dépasse la deadline de{" "}
          <strong>{fmtDays(overrunDays)}</strong>. Resserrer le chemin critique ou renégocier la
          date.
        </div>
      )}

      <FeverChart point={feverPoint} totalCritical={totalCritical} bufferDays={bufferDays} />

      <section className="pmo-timeline">
        <div className="pmo-timeline__head">
          <div>
            <span className="pmo-eyebrow">Jalons — aucune marge individuelle</span>
            <h2>Chemin critique</h2>
          </div>
          <button className="pmo-btn pmo-btn--secondary" onClick={addMilestone}>
            + Ajouter un jalon
          </button>
        </div>

        {withRag.map((m, i) => (
          <MilestoneCard key={m.id} m={m} index={i} onChange={updateMilestone} onRemove={removeMilestone} />
        ))}

        <div className="pmo-buffer-bar">
          <div className="pmo-buffer-bar__label">
            Buffer projet — {Math.round(bufferPct * 100)}% du chemin critique
            <InfoTip text="Marge unique placée en bout de chaîne, jamais répartie sur les jalons individuels. Son pourcentage augmente avec le niveau de dépendance externe." />
          </div>
          <div className="pmo-buffer-bar__track">
            <div className="pmo-buffer-bar__fill" />
          </div>
          <div className="pmo-buffer-bar__dates">
            {fmtDate(lastEnd)} → {fmtDate(bufferEnd)} ({fmtDays(bufferDays)})
          </div>
        </div>
      </section>

      <RiskRegistry risks={risks} setRisks={setRisks} />

      <ToolboxPanel open={toolboxOpen} onClose={() => setToolboxOpen(false)} worstRag={worstRag} />
    </div>
  );
}

function typeLabel(type) {
  if (type === "recurrent") return "Récurrent / déjà fait";
  if (type === "nouveau") return "Nouveau / incertain";
  return "Gros chantier multi-lots";
}

/* ------------------------------------------------------------------ */
/* Root                                                                */
/* ------------------------------------------------------------------ */

export default function PMOPlanner() {
  const [project, setProject] = useState(null);
  const [milestones, setMilestones] = useState([]);
  const [risks, setRisks] = useState([]);

  const handleSetup = (data) => {
    const skeleton = generateSkeleton(data.type, data.startISO, data.deadlineISO, data.dependency, data.numLots);
    setMilestones(skeleton);
    setProject(data);
    const seededRisks = data.tensions
      .filter((t) => t.trim())
      .map((t) => ({
        id: genId("risk"),
        description: t.trim(),
        probability: "Moyenne",
        impact: "Moyenne",
        mitigation: "",
        owner: "",
      }));
    setRisks(seededRisks);
  };

  const reset = () => {
    setProject(null);
    setMilestones([]);
    setRisks([]);
  };

  return (
    <div className="pmo-planner">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Manrope:wght@400;600;700;800&display=swap');

        .pmo-planner {
          --bg: #0F1217;
          --surface: #171B22;
          --surface-2: #1C212B;
          --border: #2A3140;
          --text: #F7F8FA;
          --text-dim: #9AA4B2;
          --accent: #1F6FEB;
          --gold: #C9962B;
          --vert: #2EA043;
          --ambre: #D9A02B;
          --rouge: #DA3633;
          background: var(--bg);
          color: var(--text);
          font-family: 'Manrope', -apple-system, sans-serif;
          padding: 32px 20px 80px;
          min-height: 100%;
          box-sizing: border-box;
        }
        .pmo-planner * { box-sizing: border-box; }
        .pmo-eyebrow {
          display: block;
          font-family: 'Bebas Neue', 'Manrope', sans-serif;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--accent);
          font-size: 13px;
          margin-bottom: 6px;
        }
        h1 { font-family: 'Bebas Neue', sans-serif; font-size: 34px; letter-spacing: 0.02em; margin: 0 0 8px; }
        h2 { font-family: 'Bebas Neue', sans-serif; font-size: 24px; letter-spacing: 0.02em; margin: 0; }
        h3 { font-size: 15px; margin: 0 0 6px; color: var(--text); }
        p { color: var(--text-dim); line-height: 1.55; margin: 0; font-size: 14px; }

        .pmo-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 22px;
          margin-bottom: 20px;
        }

        .pmo-setup { max-width: 720px; margin: 40px auto; }
        .pmo-setup__intro { margin-bottom: 24px; }
        .pmo-setup__intro p { max-width: 560px; margin-top: 10px; }
        .pmo-setup__row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

        .pmo-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
        .pmo-field__label {
          font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em;
          color: var(--text-dim); display: flex; align-items: center; gap: 6px;
        }
        .pmo-input {
          background: var(--surface-2);
          border: 1px solid var(--border);
          color: var(--text);
          border-radius: 6px;
          padding: 9px 11px;
          font-size: 14px;
          font-family: inherit;
          width: 100%;
        }
        .pmo-input:focus { outline: 2px solid var(--accent); outline-offset: 1px; }
        .pmo-input--stacked { margin-bottom: 8px; }

        .pmo-infotip {
          width: 15px; height: 15px; border-radius: 50%;
          border: 1px solid var(--text-dim); color: var(--text-dim);
          font-size: 10px; display: inline-flex; align-items: center; justify-content: center;
          cursor: help; font-style: italic; font-family: Georgia, serif;
        }

        .pmo-error { color: var(--rouge); font-size: 13px; margin-bottom: 12px; }

        .pmo-btn {
          border-radius: 6px; padding: 10px 16px; font-size: 14px; font-weight: 700;
          cursor: pointer; border: 1px solid transparent; font-family: 'Manrope', sans-serif;
        }
        .pmo-btn--primary { background: var(--accent); color: white; }
        .pmo-btn--secondary { background: transparent; border-color: var(--accent); color: var(--accent); }
        .pmo-btn--ghost { background: transparent; border-color: var(--border); color: var(--text-dim); }
        .pmo-btn:hover { filter: brightness(1.15); }

        .pmo-dashboard { max-width: 1080px; margin: 0 auto; }

        .pmo-header {
          display: flex; justify-content: space-between; align-items: flex-start;
          gap: 20px; margin-bottom: 20px; flex-wrap: wrap;
        }
        .pmo-header__meta { display: flex; gap: 16px; color: var(--text-dim); font-size: 13px; flex-wrap: wrap; }
        .pmo-header__actions { display: flex; align-items: flex-end; gap: 10px; flex-wrap: wrap; }
        .pmo-header__actions .pmo-field { margin-bottom: 0; }

        .pmo-banner {
          border-radius: 8px; padding: 12px 16px; margin-bottom: 20px; font-size: 14px;
        }
        .pmo-banner--warning { background: rgba(218,54,51,0.12); border: 1px solid var(--rouge); color: #FCA5A3; }

        .pmo-fever__head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; flex-wrap: wrap; gap: 10px; }
        .pmo-fever__zone { font-size: 13px; color: var(--text-dim); }
        .pmo-fever__zone strong { color: var(--text); }
        .pmo-fever__legend { display: flex; gap: 18px; flex-wrap: wrap; font-size: 12px; color: var(--text-dim); margin-top: 10px; }
        .pmo-swatch { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 6px; vertical-align: middle; }
        .pmo-fever__stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 18px; border-top: 1px solid var(--border); padding-top: 16px; }
        .pmo-kpi__label { display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-dim); margin-bottom: 4px; }
        .pmo-kpi__value { font-family: 'Bebas Neue', sans-serif; font-size: 22px; }

        .pmo-timeline__head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; flex-wrap: wrap; gap: 10px; }

        .pmo-ms {
          background: var(--surface); border: 1px solid var(--border); border-left: 4px solid var(--text-dim);
          border-radius: 8px; padding: 16px 18px; margin-bottom: 12px;
        }
        .pmo-ms--vert { border-left-color: var(--vert); }
        .pmo-ms--ambre { border-left-color: var(--ambre); }
        .pmo-ms--rouge { border-left-color: var(--rouge); }

        .pmo-ms__top { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; flex-wrap: wrap; }
        .pmo-ms__index { font-family: 'Bebas Neue', sans-serif; color: var(--text-dim); font-size: 16px; }
        .pmo-ms__name { flex: 1; min-width: 160px; font-weight: 700; }
        .pmo-ms__remove { margin-left: auto; }

        .pmo-rag { font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; padding: 3px 9px; border-radius: 20px; font-weight: 700; }
        .pmo-rag--vert { background: rgba(46,160,67,0.18); color: var(--vert); }
        .pmo-rag--ambre { background: rgba(217,160,43,0.18); color: var(--ambre); }
        .pmo-rag--rouge { background: rgba(218,54,51,0.18); color: var(--rouge); }

        .pmo-freeze { font-size: 11px; color: var(--ambre); font-weight: 700; }
        .pmo-lot-tag { font-size: 11px; color: var(--gold); border: 1px solid var(--gold); border-radius: 20px; padding: 2px 8px; }

        .pmo-ms__dates { display: flex; gap: 16px; flex-wrap: wrap; font-size: 12px; color: var(--text-dim); margin-bottom: 12px; }
        .pmo-ms__feeding { color: var(--gold); }

        .pmo-ms__grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; }
        .pmo-ms__grid .pmo-field { margin-bottom: 0; }

        .pmo-ms__ecart { margin-top: 10px; font-size: 12px; color: var(--text-dim); }
        .pmo-ms__ecart strong { color: var(--text); }

        .pmo-buffer-bar {
          margin-top: 18px; padding: 16px; border: 1px dashed var(--gold); border-radius: 8px;
          background: repeating-linear-gradient(135deg, rgba(201,150,43,0.08) 0 10px, rgba(201,150,43,0.02) 10px 20px);
        }
        .pmo-buffer-bar__label { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 700; color: var(--gold); margin-bottom: 8px; }
        .pmo-buffer-bar__track { height: 8px; background: var(--surface-2); border-radius: 4px; overflow: hidden; }
        .pmo-buffer-bar__fill { height: 100%; width: 100%; background: var(--gold); }
        .pmo-buffer-bar__dates { font-size: 12px; color: var(--text-dim); margin-top: 8px; }

        .pmo-risks__head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; flex-wrap: wrap; gap: 10px; }
        .pmo-empty { font-style: italic; }
        .pmo-risks__table { display: flex; flex-direction: column; gap: 8px; }
        .pmo-risk-row {
          display: grid; grid-template-columns: 2fr 1fr 1fr 0.5fr 2fr 1fr auto; gap: 8px; align-items: center;
          border-left: 3px solid var(--text-dim); padding: 6px 10px; border-radius: 6px; background: var(--surface-2);
        }
        .pmo-risk-row--vert { border-left-color: var(--vert); }
        .pmo-risk-row--ambre { border-left-color: var(--ambre); }
        .pmo-risk-row--rouge { border-left-color: var(--rouge); }
        .pmo-score { text-align: center; font-weight: 800; border-radius: 4px; padding: 4px 0; }
        .pmo-score--vert { background: rgba(46,160,67,0.18); color: var(--vert); }
        .pmo-score--ambre { background: rgba(217,160,43,0.18); color: var(--ambre); }
        .pmo-score--rouge { background: rgba(218,54,51,0.18); color: var(--rouge); }

        .pmo-toolbox {
          position: fixed; top: 0; right: -380px; width: 340px; height: 100%;
          background: var(--surface); border-left: 1px solid var(--border);
          padding: 24px; overflow-y: auto; transition: right 0.25s ease; z-index: 50;
        }
        .pmo-toolbox--open { right: 0; }
        .pmo-toolbox__head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
        .pmo-toolbox__cadence { background: var(--surface-2); border: 1px solid var(--border); border-radius: 6px; padding: 10px 12px; font-size: 13px; margin-bottom: 18px; }
        .pmo-toolbox__item { margin-bottom: 20px; }

        @media (max-width: 720px) {
          .pmo-setup__row { grid-template-columns: 1fr; }
          .pmo-ms__grid { grid-template-columns: repeat(2, 1fr); }
          .pmo-fever__stats { grid-template-columns: repeat(2, 1fr); }
          .pmo-risk-row { grid-template-columns: 1fr; }
          .pmo-toolbox { width: 88%; right: -100%; }
        }
      `}</style>

      {!project ? (
        <SetupForm onSubmit={handleSetup} />
      ) : (
        <Dashboard
          project={project}
          milestones={milestones}
          setMilestones={setMilestones}
          risks={risks}
          setRisks={setRisks}
          onReset={reset}
        />
      )}
    </div>
  );
}
