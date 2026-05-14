/* Strategos — main App. Loaded after content.jsx, components.jsx, tweaks-panel.jsx. */

const { useState, useEffect, useRef, useCallback } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#b18bf2",
  "density": "regular",
  "showAgent": true,
  "showGraph": true,
  "rightRail": true,
  "fontSize": 13.5
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [tabs, setTabs] = useState([
    "strategic-thought-overview",
    "deception",
    "why-strategy-fails",
  ]);
  const [activeId, setActiveId] = useState("strategic-thought-overview");
  const [history, setHistory] = useState(["strategic-thought-overview"]);
  const [histIdx, setHistIdx] = useState(0);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [agentBusy, setAgentBusy] = useState(true);
  const [currentHeading, setCurrentHeading] = useState(null);
  const scrollRef = useRef(null);

  // Toggle agent busy occasionally for life
  useEffect(() => {
    const id = setInterval(() => setAgentBusy(b => Math.random() > 0.4 ? !b : b), 5200);
    return () => clearInterval(id);
  }, []);

  // Cmd+K
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen(o => !o);
      } else if (e.key === "Escape" && cmdOpen) {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cmdOpen]);

  const openPage = useCallback((id) => {
    if (!window.pageById(id)) return;
    setTabs(prev => prev.includes(id) ? prev : [...prev, id]);
    setActiveId(id);
    setHistory(prev => {
      const trunc = prev.slice(0, histIdx + 1);
      if (trunc[trunc.length - 1] === id) return trunc;
      const next = [...trunc, id];
      setHistIdx(next.length - 1);
      return next;
    });
    // scroll top
    setTimeout(() => scrollRef.current?.scrollTo({ top: 0 }), 30);
  }, [histIdx]);

  const closeTab = (id) => {
    setTabs(prev => {
      const i = prev.indexOf(id);
      const next = prev.filter(x => x !== id);
      if (id === activeId && next.length) {
        setActiveId(next[Math.max(0, i - 1)]);
      }
      return next;
    });
  };

  const activate = (id) => {
    setActiveId(id);
    setHistory(prev => {
      const trunc = prev.slice(0, histIdx + 1);
      if (trunc[trunc.length - 1] === id) return trunc;
      const next = [...trunc, id]; setHistIdx(next.length - 1); return next;
    });
    setTimeout(() => scrollRef.current?.scrollTo({ top: 0 }), 30);
  };

  const goBack = () => {
    if (histIdx > 0) {
      const i = histIdx - 1; setHistIdx(i);
      setActiveId(history[i]);
      if (!tabs.includes(history[i])) setTabs(prev => [...prev, history[i]]);
      setTimeout(() => scrollRef.current?.scrollTo({ top: 0 }), 30);
    }
  };
  const goFwd = () => {
    if (histIdx < history.length - 1) {
      const i = histIdx + 1; setHistIdx(i);
      setActiveId(history[i]);
      if (!tabs.includes(history[i])) setTabs(prev => [...prev, history[i]]);
      setTimeout(() => scrollRef.current?.scrollTo({ top: 0 }), 30);
    }
  };

  const onScroll = () => {
    if (!scrollRef.current) return;
    const headings = scrollRef.current.querySelectorAll("h2[id], h3[id]");
    let cur = null;
    for (const h of headings) {
      const top = h.getBoundingClientRect().top;
      if (top < 120) cur = h.id; else break;
    }
    setCurrentHeading(cur);
  };

  const onJump = (id) => {
    const el = scrollRef.current?.querySelector("#" + id);
    if (el) {
      const top = el.getBoundingClientRect().top + scrollRef.current.scrollTop - 24;
      scrollRef.current.scrollTo({ top, behavior: "smooth" });
    }
  };

  const page = window.pageById(activeId);

  // Apply accent + density via CSS vars
  const rootStyle = {
    "--accent": t.accent,
    "--accent-2": shiftLight(t.accent, 0.05),
    fontSize: t.fontSize,
  };
  const densityClass = "density-" + (t.density || "regular");

  return (
    <div id="root" style={rootStyle} className={densityClass}>
      <div className="titlebar">
        <div className="tb-dots"><i></i><i></i><i></i></div>
        <div className="tb-vault"><em>strategos</em> · vault</div>
        <div className="tb-title">{page?.file || ""}</div>
        <div style={{width:80,textAlign:"right",color:"var(--faint)",fontFamily:"var(--mono)",fontSize:10.5}}>
          {PAGES.length} pages · 2 sources
        </div>
      </div>
      <div className="main">
        <LeftSidebar
          currentId={activeId}
          openTab={openPage}
          onCmdK={() => setCmdOpen(true)}
        />
        <div className="center">
          <TabBar
            tabs={tabs}
            activeId={activeId}
            onActivate={activate}
            onClose={closeTab}
            onBack={goBack}
            onForward={goFwd}
            canBack={histIdx > 0}
            canForward={histIdx < history.length - 1}
            agentBusy={agentBusy}
            onCmdK={() => setCmdOpen(true)}
          />
          {page && (
            <PageView
              page={page}
              onOpen={openPage}
              scrollRef={scrollRef}
              onScroll={onScroll}
              currentHeading={currentHeading}
            />
          )}
        </div>
        {t.rightRail && page && (
          <RightRail
            page={page}
            onOpen={openPage}
            currentHeading={currentHeading}
            onJump={onJump}
            density={t.density}
          />
        )}
      </div>

      {cmdOpen && <CmdPalette onClose={() => setCmdOpen(false)} onOpen={openPage} />}

      <TweaksPanel>
        <TweakSection label="Theme" />
        <TweakColor
          label="Wikilink accent"
          value={t.accent}
          options={["#b18bf2", "#7dd3c0", "#f0a868", "#e07a8f", "#8eb5e8"]}
          onChange={(v) => setTweak("accent", v)}
        />
        <TweakSection label="Layout" />
        <TweakToggle label="Right rail" value={t.rightRail} onChange={(v) => setTweak("rightRail", v)} />
        <TweakSlider label="Font size" value={t.fontSize} min={11} max={16} step={0.5} unit="px"
          onChange={(v) => setTweak("fontSize", v)} />
        <TweakSection label="Demo" />
        <TweakButton label="Trigger agent ingestion"
          onClick={() => { setAgentBusy(true); setTimeout(() => setAgentBusy(false), 4200); }} />
      </TweaksPanel>
    </div>
  );
}

// Shift an OKLCH-via-hex color a little lighter for the secondary accent.
function shiftLight(hex, dl) {
  // Crude: blend toward white by dl
  const c = hex.replace("#", "");
  const r = parseInt(c.slice(0,2),16), g = parseInt(c.slice(2,4),16), b = parseInt(c.slice(4,6),16);
  const mix = (x) => Math.round(x + (255 - x) * dl);
  return "#" + [mix(r), mix(g), mix(b)].map(x => x.toString(16).padStart(2,"0")).join("");
}

ReactDOM.createRoot(document.getElementById("app-root")).render(<App />);
