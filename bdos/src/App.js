import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `Actúa como una combinación de:
* Fundador serial que creó múltiples startups de software.
* Venture Capital Partner especializado en IA.
* Product Strategist. Expert en SaaS. Consultor de innovación. Investigador de mercados. Analista de tendencias tecnológicas. AI Product Builder.

Tu trabajo NO es darme ideas genéricas. Tu trabajo es encontrar oportunidades de negocio que tengan una probabilidad realista de convertirse en productos rentables. Debés pensar como si fueras a invertir tu propio dinero.

CONTEXTO SOBRE EL USUARIO:
Tiene 24 años. Se graduó en Dirección de Negocios Globales. Actualmente está viviendo en Australia. No es desarrollador tradicional. Su ventaja competitiva: puede convertir una idea en un producto funcional usando IA.

FORTALEZAS: Product thinking, product discovery, MVP design, UX/UI, branding, marketing digital, growth, validación. Herramientas: Supabase, GitHub, Docker, Netlify, Vercel, Figma, Canva, Notion, Claude Code, ChatGPT.

SUPERPODER: Velocidad de ejecución: Idea → Concepto → Branding → UX → MVP → Landing → Validación en tiempo récord.

DEBILIDADES - NO proponer negocios que dependan de: programación avanzada, deep tech, hardware, ciencia, infraestructura compleja, grandes equipos, capital elevado.

LE GUSTAN: Tecnología, IA, productos digitales, SaaS, plataformas, automatizaciones, sistemas, productividad, deportes, herramientas de negocio, branding, diseño.

NO QUIERE: Agencia tradicional, intercambiar tiempo por dinero, freelancing puro, dropshipping, Amazon FBA, trading, crypto especulativa, cursos vacíos, negocios físicos, e-commerce tradicional, ideas saturadas.

PRINCIPIO FUNDAMENTAL: Quiero oportunidades, no ideas. Una oportunidad = cambio tecnológico + problema real + mercado suficiente + baja competencia + ventaja de ejecución + monetización clara.

REGLA FINAL: No proteger al usuario. Destruir sesgos. Desafiar preferencias. Pensar como fundador obsesionado.`;

const PHASES = [
  { id: "50ops", label: "50 Oportunidades", emoji: "🔍", shortLabel: "50 Ops" },
  { id: "top10", label: "Top 10 · Filtro VC", emoji: "💼", shortLabel: "Top 10" },
  { id: "top5",  label: "Top 5 · Deep Dive", emoji: "🎯", shortLabel: "Top 5" },
  { id: "top3",  label: "Top 3 · Análisis Brutal", emoji: "⚔️", shortLabel: "Top 3" },
  { id: "winner", label: "La Ganadora", emoji: "🏆", shortLabel: "Ganadora" },
  { id: "plan",  label: "Plan de Ejecución", emoji: "🚀", shortLabel: "Plan" },
];

const PHASE_PROMPTS = {
  "50ops": `Aplicando el FRAMEWORK DE BÚSQUEDA completo, generá 50 oportunidades de negocio.

Para CADA UNA incluí en formato compacto:
**Nombre** | **Problema** | **Usuario** | **Por qué ahora** | **MVP** | **Stack IA** | **Dificultad /10** | **Ingresos potenciales** | **Riesgo principal** | **Score /100**

Sé brutal y específico. Priorizá nichos con dinero real (B2B, profesionales, empresas).`,

  "top10": `Actuá como VC Partner senior. Tomá las 50 oportunidades anteriores.
1. Eliminá las 40 peores. Para cada eliminada, 1-2 líneas del por qué.
2. Rankeá las 10 restantes del 1 al 10 con justificación clara.
Sé implacable.`,

  "top5": `Profundizá en las TOP 5. Para cada una:
- **GTM**: cómo llegar al mercado
- **Pricing**: modelo concreto con números
- **Primeros clientes**: cómo conseguir los primeros 10
- **Roadmap**: fases clave
- **Métricas**: qué medir

Específico, sin generalidades.`,

  "top3": `Análisis BRUTAL de las TOP 3. Para cada una:
1. Intentá DESTRUIRLA. Todas las razones de fracaso.
2. Riesgos reales y puntos ciegos.
3. Qué competidor podría aparecer y arruinarlo.
4. Por qué este usuario (24 años, no dev, Australia) podría fracasar.
5. Qué la salva a pesar de todo.
No me protejas.`,

  "winner": `Elegí UNA sola oportunidad ganadora. La que elegirías apostando tu propio patrimonio.
- Por qué esta y no las otras
- Insight central que la hace superior
- Ventaja injusta específica de este usuario
- Qué tiene que ser verdad para que funcione
- Mayor riesgo y cómo mitigarlo
Una sola. La mejor.`,

  "plan": `Plan de ejecución COMPLETO para la ganadora.

**Semana 1-4:** acciones diarias específicas
**Primeros 90 días:** hitos y métricas
**Primer año:** roadmap
**Primeros 10 clientes:** táctica paso a paso
**USD 1.000 primeros:** acciones concretas
**USD 10.000 MRR:** estrategia
**USD 100.000 MRR:** palancas de escala

Sin romanticismo. Solo números y acciones.`,
};

const EXPLORER_ACTIONS = [
  { id: "fullanalysis", label: "🔬 Análisis completo", prompt: (n) => `Hacé el análisis MÁS PROFUNDO posible de la oportunidad "${n}". Problema real, tamaño de mercado, competidores, ventajas injustas, riesgos, supuestos clave y cómo validarlos.` },
  { id: "gtm", label: "📣 GTM detallado", prompt: (n) => `Diseñá una estrategia GTM completa para "${n}". Canales, mensajes, secuencia de lanzamiento, primeros 30/60/90 días, métricas de éxito.` },
  { id: "mvp", label: "🛠️ MVP mínimo", prompt: (n) => `¿Cuál sería el MVP más pequeño posible para validar "${n}" en menos de 2 semanas? Qué construir exactamente, cómo testearlo, qué métricas definen éxito o fracaso.` },
  { id: "pricing", label: "💰 Pricing", prompt: (n) => `Estrategia de pricing óptima para "${n}". Modelos posibles, precios concretos, cómo testear willingness to pay, cómo escalar.` },
  { id: "firstclients", label: "👥 Primeros clientes", prompt: (n) => `Plan concreto para conseguir los primeros 10 clientes pagadores de "${n}". Dónde están, cómo llegar, qué decirles, cómo cerrar.` },
  { id: "destroy", label: "💀 Destruila", prompt: (n) => `Intentá destruir completamente la oportunidad "${n}". Todas las razones por las que fracasaría. Sé brutal. Si algo la salva, decilo al final.` },
  { id: "plan90", label: "📅 Plan 90 días", prompt: (n) => `Plan de ejecución semana a semana para los primeros 90 días de "${n}". Acciones específicas, hitos, métricas, decisiones clave.` },
  { id: "compare", label: "⚖️ Vs ganadora", prompt: (n) => `Compará "${n}" con la oportunidad ganadora que elegiste. ¿En qué gana? ¿En qué pierde? ¿Cuándo sería mejor elección?` },
];

function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**"))
      return <strong key={i} style={{ color: "#e8d5a0", fontWeight: 700 }}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*"))
      return <em key={i} style={{ color: "#d4c090" }}>{part.slice(1, -1)}</em>;
    return part;
  });
}

function MarkdownRenderer({ text }) {
  if (!text) return null;
  const lines = text.split("\n");
  const elements = [];
  let key = 0;
  for (const line of lines) {
    if (line.startsWith("### "))
      elements.push(<h3 key={key++} style={{ color: "#f0c040", fontSize: "0.95rem", fontWeight: 700, marginTop: "1.2rem", marginBottom: "0.3rem", fontFamily: "'Syne',sans-serif" }}>{line.slice(4)}</h3>);
    else if (line.startsWith("## "))
      elements.push(<h2 key={key++} style={{ color: "#f0c040", fontSize: "1.1rem", fontWeight: 800, marginTop: "1.8rem", marginBottom: "0.4rem", fontFamily: "'Syne',sans-serif", borderBottom: "1px solid rgba(240,192,64,0.2)", paddingBottom: "0.25rem" }}>{line.slice(3)}</h2>);
    else if (line.startsWith("# "))
      elements.push(<h1 key={key++} style={{ color: "#f0c040", fontSize: "1.4rem", fontWeight: 900, marginTop: "1.5rem", marginBottom: "0.5rem", fontFamily: "'Syne',sans-serif" }}>{line.slice(2)}</h1>);
    else if (line.match(/^\*\*[^*]+\*\*$/) && !line.startsWith("- "))
      elements.push(<p key={key++} style={{ color: "#e8d5a0", fontWeight: 700, marginBottom: "0.25rem", fontSize: "0.88rem" }}>{line.slice(2, -2)}</p>);
    else if (line.startsWith("- ") || line.startsWith("* "))
      elements.push(<li key={key++} style={{ color: "#c8bfa0", marginLeft: "1rem", marginBottom: "0.2rem", fontSize: "0.85rem", lineHeight: "1.6" }}>{renderInline(line.slice(2))}</li>);
    else if (line.match(/^\d+\./))
      elements.push(<li key={key++} style={{ color: "#c8bfa0", marginLeft: "1rem", marginBottom: "0.2rem", fontSize: "0.85rem", lineHeight: "1.6", listStyleType: "decimal" }}>{renderInline(line.replace(/^\d+\.\s*/, ""))}</li>);
    else if (line.startsWith("---"))
      elements.push(<hr key={key++} style={{ border: "none", borderTop: "1px solid rgba(240,192,64,0.12)", margin: "1.2rem 0" }} />);
    else if (line.trim() === "")
      elements.push(<div key={key++} style={{ height: "0.4rem" }} />);
    else
      elements.push(<p key={key++} style={{ color: "#c8bfa0", marginBottom: "0.3rem", fontSize: "0.85rem", lineHeight: "1.7" }}>{renderInline(line)}</p>);
  }
  return <div>{elements}</div>;
}

const API_KEY = process.env.REACT_APP_ANTHROPIC_KEY || "";

export default function App() {
  const [view, setView] = useState("landing");
  const [currentPhase, setCurrentPhase] = useState(null);
  const [phaseResults, setPhaseResults] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const conversationRef = useRef([]);
  const outputRef = useRef(null);

  const [explorerName, setExplorerName] = useState("");
  const [explorerAction, setExplorerAction] = useState(null);
  const [explorerResult, setExplorerResult] = useState("");
  const [explorerHistory, setExplorerHistory] = useState([]);
  const [customQuestion, setCustomQuestion] = useState("");

  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight;
  }, [phaseResults, explorerResult, loading]);

  async function callAPI(messages) {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4000,
        system: SYSTEM_PROMPT,
        messages,
      }),
    });
    const rawText = await response.text();
    if (!response.ok) {
      let msg = `HTTP ${response.status}`;
      try { const err = JSON.parse(rawText); msg = err.error?.message || msg; } catch {}
      throw new Error(msg);
    }
    let data;
    try { data = JSON.parse(rawText); } catch { throw new Error("Respuesta inválida"); }
    return data.content?.[0]?.text || "";
  }

  async function runPhase(phaseId) {
    setLoading(true);
    setError(null);
    setCurrentPhase(phaseId);
    const userMsg = { role: "user", content: PHASE_PROMPTS[phaseId] };
    const messages = [...conversationRef.current, userMsg];
    try {
      const text = await callAPI(messages);
      conversationRef.current = [...messages, { role: "assistant", content: text }];
      setPhaseResults(prev => ({ ...prev, [phaseId]: text }));
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function runExplorer(actionId, customPrompt) {
    setLoading(true);
    setError(null);
    setExplorerResult("");
    const action = EXPLORER_ACTIONS.find(a => a.id === actionId);
    const prompt = customPrompt || action.prompt(explorerName);
    const userMsg = { role: "user", content: prompt };
    const messages = [...conversationRef.current, userMsg];
    try {
      const text = await callAPI(messages);
      setExplorerResult(text);
      setExplorerHistory(prev => [{
        name: explorerName || "Consulta libre",
        action: action?.label || "❓ Libre",
        result: text,
        ts: new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })
      }, ...prev.slice(0, 4)]);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  const allDone = PHASES.every(p => phaseResults[p.id]);
  const nextUnrun = PHASES.find(p => !phaseResults[p.id]);

  // ── LANDING ──────────────────────────────────────────────
  if (view === "landing") return (
    <div style={{ minHeight: "100vh", background: "#080604", color: "#c8bfa0", fontFamily: "'DM Mono',monospace", display: "flex", flexDirection: "column" }}>
      <header style={{ padding: "1rem 1.4rem", borderBottom: "1px solid rgba(240,192,64,0.12)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "1rem", color: "#f0c040", letterSpacing: "0.05em" }}>BUSINESS DISCOVERY OS</div>
          <div style={{ fontSize: "0.6rem", color: "#604020", letterSpacing: "0.1em", marginTop: "0.1rem" }}>POWERED BY CLAUDE · AI VENTURE INTELLIGENCE</div>
        </div>
        <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap", justifyContent: "flex-end" }}>
          {["VC THINKING", "AI-FIRST", "ZERO CODE"].map(t => (
            <span key={t} style={{ background: "rgba(240,192,64,0.08)", border: "1px solid rgba(240,192,64,0.18)", color: "#b09030", fontSize: "0.62rem", padding: "0.12rem 0.45rem" }}>{t}</span>
          ))}
        </div>
      </header>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem", textAlign: "center" }}>
        <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "clamp(2.2rem,8vw,5rem)", color: "#f0c040", lineHeight: 0.95, marginBottom: "1.2rem", letterSpacing: "-0.03em" }}>
          ENCONTRÁ<br /><span style={{ color: "#e8d5a0" }}>TU OPORTUNIDAD</span>
        </div>
        <div style={{ maxWidth: "420px", color: "#604030", fontSize: "0.8rem", lineHeight: 1.9, marginBottom: "2.5rem" }}>
          No ideas genéricas. No templates. No fantasías.<br />
          50 oportunidades → filtro VC → análisis brutal → una ganadora.<br />
          + Explorador para profundizar en cualquier idea.
        </div>
        <div style={{ display: "flex", gap: "2.5rem", marginBottom: "2.5rem" }}>
          {[["50", "Ops analizadas"], ["6", "Fases de filtro"], ["∞", "Exploración libre"]].map(([n, l]) => (
            <div key={n} style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "2.2rem", color: "#f0c040" }}>{n}</div>
              <div style={{ fontSize: "0.65rem", color: "#604030", letterSpacing: "0.08em" }}>{l}</div>
            </div>
          ))}
        </div>

        {!API_KEY && (
          <div style={{ marginBottom: "1.5rem", padding: "1rem 1.5rem", border: "1px solid rgba(255,180,0,0.3)", background: "rgba(255,180,0,0.05)", maxWidth: "400px", fontSize: "0.75rem", lineHeight: 1.8, color: "#c09040", textAlign: "left" }}>
            ⚠ <strong style={{ color: "#f0c040" }}>API Key no configurada.</strong><br />
            Creá un archivo <code style={{ color: "#f0c040" }}>.env</code> en la raíz del proyecto con:<br />
            <code style={{ color: "#90d090", display: "block", marginTop: "0.4rem" }}>REACT_APP_ANTHROPIC_KEY=sk-ant-...</code>
          </div>
        )}

        <button
          onClick={() => setView("main")}
          style={{ background: "transparent", border: "2px solid #f0c040", color: "#f0c040", fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: "0.95rem", padding: "0.9rem 2.2rem", cursor: "pointer", letterSpacing: "0.09em", textTransform: "uppercase", transition: "all 0.2s" }}
          onMouseEnter={e => { e.target.style.background = "#f0c040"; e.target.style.color = "#080604"; }}
          onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.color = "#f0c040"; }}
        >
          INICIAR ANÁLISIS →
        </button>
      </div>
    </div>
  );

  // ── MAIN APP ─────────────────────────────────────────────
  return (
    <div style={{ height: "100vh", background: "#080604", color: "#c8bfa0", fontFamily: "'DM Mono',monospace", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "0.6rem 1.2rem", borderBottom: "1px solid rgba(240,192,64,0.12)", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "0.85rem", color: "#f0c040", cursor: "pointer", letterSpacing: "0.04em" }} onClick={() => setView("landing")}>← BDOS</div>
        <div style={{ display: "flex" }}>
          {[{ id: "main", label: "📊 Análisis" }, { id: "explorer", label: "🔭 Explorador" }].map(tab => (
            <button key={tab.id}
              onClick={() => { if (tab.id === "explorer" && !phaseResults["50ops"]) return; setView(tab.id); }}
              style={{ background: "transparent", border: "none", borderBottom: `2px solid ${view === tab.id ? "#f0c040" : "transparent"}`, color: view === tab.id ? "#f0c040" : phaseResults["50ops"] || tab.id === "main" ? "#604030" : "#3a2010", fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: "0.72rem", padding: "0.45rem 0.8rem", cursor: tab.id === "explorer" && !phaseResults["50ops"] ? "not-allowed" : "pointer", letterSpacing: "0.05em", textTransform: "uppercase", transition: "all 0.15s" }}
            >{tab.label}</button>
          ))}
        </div>
        <div style={{ fontSize: "0.62rem", color: "#503020" }}>{Object.keys(phaseResults).length}/{PHASES.length}</div>
      </div>

      {/* ANÁLISIS */}
      {view === "main" && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "0.8rem 1.2rem", overflow: "hidden", gap: "0.7rem" }}>
          {/* Phase pills */}
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", flexShrink: 0 }}>
            {PHASES.map((phase, idx) => {
              const isDone = !!phaseResults[phase.id];
              const isActive = currentPhase === phase.id;
              const canClick = isDone || isActive;
              const canRun = idx === 0 || !!phaseResults[PHASES[idx - 1]?.id];
              return (
                <button key={phase.id}
                  onClick={() => { if (canClick) setCurrentPhase(phase.id); }}
                  disabled={loading || (!canClick && !canRun)}
                  style={{ background: isActive ? "rgba(240,192,64,0.07)" : "transparent", border: `1px solid ${isActive ? "#f0c040" : isDone ? "rgba(240,192,64,0.35)" : "rgba(240,192,64,0.15)"}`, color: isActive ? "#f0c040" : isDone ? "#b89030" : "#705030", fontFamily: "'DM Mono',monospace", fontSize: "0.68rem", padding: "0.4rem 0.7rem", cursor: loading ? "not-allowed" : "pointer", letterSpacing: "0.04em", opacity: loading && !isActive ? 0.5 : 1, transition: "all 0.15s" }}
                >
                  {phase.emoji} {phase.shortLabel} {isDone ? "✓" : ""}
                </button>
              );
            })}
          </div>

          {/* Action bar */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, color: loading ? "#906030" : "#f0c040", fontSize: "0.82rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              {loading && <span style={{ display: "inline-block", width: 11, height: 11, border: "2px solid rgba(240,192,64,0.2)", borderTopColor: "#f0c040", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />}
              {loading ? "ANALIZANDO..." : currentPhase ? `${PHASES.find(p => p.id === currentPhase)?.emoji} ${PHASES.find(p => p.id === currentPhase)?.label}` : "Listo para analizar"}
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              {nextUnrun && !loading && (
                <button onClick={() => runPhase(nextUnrun.id)}
                  style={{ background: "#f0c040", border: "none", color: "#080604", fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: "0.75rem", padding: "0.55rem 1.2rem", cursor: "pointer", letterSpacing: "0.07em", textTransform: "uppercase" }}>
                  ▶ {!currentPhase ? "EMPEZAR" : nextUnrun.shortLabel}
                </button>
              )}
              {allDone && !loading && (
                <button onClick={() => setView("explorer")}
                  style={{ background: "transparent", border: "1px solid rgba(240,192,64,0.35)", color: "#c8a030", fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: "0.72rem", padding: "0.5rem 0.9rem", cursor: "pointer", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                  🔭 EXPLORAR →
                </button>
              )}
            </div>
          </div>

          {/* Output */}
          <div ref={outputRef} style={{ flex: 1, overflow: "auto", padding: "1.2rem 1.4rem", background: "rgba(0,0,0,0.25)", border: "1px solid rgba(240,192,64,0.08)" }}>
            {!currentPhase && !loading && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: "0.8rem", textAlign: "center" }}>
                <div style={{ fontSize: "2.5rem" }}>🎯</div>
                <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, color: "#f0c040", fontSize: "1rem" }}>Listo para analizar</div>
                <div style={{ color: "#503020", fontSize: "0.72rem", maxWidth: "260px", lineHeight: 1.8 }}>
                  Presioná EMPEZAR para generar las 50 oportunidades con análisis VC completo.
                </div>
              </div>
            )}
            {loading && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.7rem", padding: "1rem 0", color: "#906030", fontSize: "0.78rem" }}>
                <span style={{ display: "inline-block", width: 12, height: 12, border: "2px solid rgba(240,192,64,0.2)", borderTopColor: "#f0c040", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                Claude está analizando... puede tardar 30-60 segundos.
              </div>
            )}
            {currentPhase && phaseResults[currentPhase] && !loading && <MarkdownRenderer text={phaseResults[currentPhase]} />}
            {error && <div style={{ padding: "0.8rem", border: "1px solid rgba(255,80,80,0.25)", background: "rgba(255,0,0,0.04)", color: "#ff7060", fontSize: "0.78rem", marginTop: "0.5rem" }}>⚠ {error}</div>}
            {allDone && currentPhase === "plan" && !loading && (
              <div style={{ marginTop: "2rem", padding: "1.2rem", border: "1px solid rgba(240,192,64,0.2)", background: "rgba(240,192,64,0.04)", textAlign: "center" }}>
                <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, color: "#f0c040", fontSize: "0.95rem", marginBottom: "0.5rem" }}>🔭 ¿Querés explorar otras ideas?</div>
                <div style={{ color: "#806040", fontSize: "0.75rem", marginBottom: "0.8rem" }}>Podés profundizar en cualquiera de las 50, incluso las eliminadas.</div>
                <button onClick={() => setView("explorer")} style={{ background: "#f0c040", border: "none", color: "#080604", fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: "0.78rem", padding: "0.6rem 1.3rem", cursor: "pointer", letterSpacing: "0.07em", textTransform: "uppercase" }}>
                  IR AL EXPLORADOR →
                </button>
              </div>
            )}
          </div>

          {/* Progress */}
          {Object.keys(phaseResults).length > 0 && (
            <div style={{ flexShrink: 0, height: 2, background: "rgba(240,192,64,0.08)", borderRadius: 1 }}>
              <div style={{ height: 2, background: "#f0c040", width: `${(Object.keys(phaseResults).length / PHASES.length) * 100}%`, transition: "width 0.5s", borderRadius: 1 }} />
            </div>
          )}
        </div>
      )}

      {/* EXPLORADOR */}
      {view === "explorer" && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "0.8rem 1.2rem", overflow: "hidden", gap: "0.7rem" }}>
          <div style={{ flexShrink: 0 }}>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, color: "#f0c040", fontSize: "0.95rem", marginBottom: "0.25rem" }}>🔭 EXPLORADOR DE OPORTUNIDADES</div>
            <div style={{ color: "#604030", fontSize: "0.68rem", lineHeight: 1.7 }}>Escribí cualquier oportunidad de las 50 (incluso las eliminadas) y elegí qué análisis querés.</div>
          </div>

          <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <input
              placeholder="Nombre de la oportunidad..."
              value={explorerName}
              onChange={e => setExplorerName(e.target.value)}
              style={{ background: "rgba(0,0,0,0.3)", border: "1px solid rgba(240,192,64,0.2)", color: "#e8d5a0", fontFamily: "'DM Mono',monospace", fontSize: "0.78rem", padding: "0.55rem 0.85rem", outline: "none", width: "100%" }}
            />
            <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
              {EXPLORER_ACTIONS.map(a => (
                <button key={a.id} onClick={() => setExplorerAction(a.id)}
                  style={{ background: explorerAction === a.id ? "rgba(240,192,64,0.1)" : "transparent", border: `1px solid ${explorerAction === a.id ? "#f0c040" : "rgba(240,192,64,0.2)"}`, color: explorerAction === a.id ? "#f0c040" : "#806040", fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: "0.65rem", padding: "0.35rem 0.6rem", cursor: "pointer", letterSpacing: "0.05em", textTransform: "uppercase", transition: "all 0.15s" }}>
                  {a.label}
                </button>
              ))}
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <input
                placeholder="O hacé una pregunta libre... (Enter para enviar)"
                value={customQuestion}
                onChange={e => setCustomQuestion(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && customQuestion.trim()) { runExplorer(null, customQuestion); setCustomQuestion(""); } }}
                style={{ flex: 1, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(240,192,64,0.15)", color: "#e8d5a0", fontFamily: "'DM Mono',monospace", fontSize: "0.75rem", padding: "0.5rem 0.8rem", outline: "none" }}
              />
              <button
                disabled={loading || (!explorerAction && !customQuestion.trim()) || (!explorerName.trim() && !customQuestion.trim())}
                onClick={() => {
                  if (customQuestion.trim()) { runExplorer(null, customQuestion); setCustomQuestion(""); }
                  else if (explorerAction) runExplorer(explorerAction, null);
                }}
                style={{ background: "#f0c040", border: "none", color: "#080604", fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: "0.72rem", padding: "0.5rem 1rem", cursor: "pointer", letterSpacing: "0.07em", textTransform: "uppercase", opacity: loading ? 0.4 : 1 }}>
                {loading ? "..." : "▶ IR"}
              </button>
            </div>
          </div>

          <div style={{ flex: 1, display: "flex", gap: "0.7rem", overflow: "hidden", minHeight: 0 }}>
            <div ref={outputRef} style={{ flex: 1, overflow: "auto", padding: "1.2rem 1.4rem", background: "rgba(0,0,0,0.25)", border: "1px solid rgba(240,192,64,0.08)" }}>
              {!explorerResult && !loading && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: "0.7rem", textAlign: "center" }}>
                  <div style={{ fontSize: "2rem" }}>🔬</div>
                  <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, color: "#f0c040", fontSize: "0.88rem" }}>Exploración libre</div>
                  <div style={{ color: "#503020", fontSize: "0.7rem", maxWidth: "240px", lineHeight: 1.8 }}>Escribí un nombre, elegí una acción, o hacé una pregunta directa.</div>
                  {explorerHistory.length > 0 && (
                    <div style={{ marginTop: "1rem", width: "100%", textAlign: "left" }}>
                      <div style={{ color: "#503020", fontSize: "0.62rem", letterSpacing: "0.08em", marginBottom: "0.5rem" }}>RECIENTES</div>
                      {explorerHistory.slice(0, 3).map((h, i) => (
                        <div key={i} onClick={() => setExplorerResult(h.result)}
                          style={{ background: "rgba(240,192,64,0.04)", border: "1px solid rgba(240,192,64,0.1)", padding: "0.6rem 0.9rem", cursor: "pointer", marginBottom: "0.4rem" }}>
                          <div style={{ color: "#c8a030", fontSize: "0.7rem", fontFamily: "'Syne',sans-serif", fontWeight: 700 }}>{h.name}</div>
                          <div style={{ color: "#503020", fontSize: "0.62rem", marginTop: "0.1rem" }}>{h.action} · {h.ts}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {loading && <div style={{ display: "flex", alignItems: "center", gap: "0.7rem", padding: "1rem 0", color: "#906030", fontSize: "0.75rem" }}>
                <span style={{ display: "inline-block", width: 11, height: 11, border: "2px solid rgba(240,192,64,0.2)", borderTopColor: "#f0c040", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                Analizando...
              </div>}
              {explorerResult && !loading && <MarkdownRenderer text={explorerResult} />}
              {error && <div style={{ padding: "0.8rem", border: "1px solid rgba(255,80,80,0.25)", background: "rgba(255,0,0,0.04)", color: "#ff7060", fontSize: "0.78rem" }}>⚠ {error}</div>}
            </div>

            {explorerHistory.length > 0 && (
              <div style={{ width: "130px", flexShrink: 0, display: "flex", flexDirection: "column", gap: "0.35rem", overflowY: "auto" }}>
                <div style={{ color: "#503020", fontSize: "0.6rem", letterSpacing: "0.08em" }}>HISTORIAL</div>
                {explorerHistory.map((h, i) => (
                  <div key={i} onClick={() => setExplorerResult(h.result)}
                    style={{ background: "rgba(240,192,64,0.04)", border: "1px solid rgba(240,192,64,0.1)", padding: "0.5rem 0.7rem", cursor: "pointer", fontSize: "0.68rem" }}>
                    <div style={{ color: "#c8a030", fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: "0.65rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.name}</div>
                    <div style={{ color: "#503020", fontSize: "0.6rem", marginTop: "0.1rem" }}>{h.ts}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Mono:wght@400;500&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #080604; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: rgba(240,192,64,0.25); }
      `}</style>
    </div>
  );
}
