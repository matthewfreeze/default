/* Strategos — UI components.
 * Loaded after content.jsx; reads window.PAGES / window.TREE / window.TAGS / etc.
 */

const { useState, useEffect, useRef, useLayoutEffect, useMemo } = React;

// ───────────────────────── Span renderer ─────────────────────────

function renderSpans(spans, ctx) {
  if (!spans) return null;
  return spans.map((s, i) => {
    if (typeof s === "string") return s;
    if (!s) return null;
    if (s.em) return <em key={i}>{s.em}</em>;
    if (s.code) return <code key={i}>{s.code}</code>;
    if (s.mark) return <mark key={i}>{s.mark}</mark>;
    if (s.wl) return <Wikilink key={i} target={s.wl} label={s.label} onOpen={ctx?.onOpen} onHover={ctx?.onHover} />;
    if (s.cite) return <Citation key={i} src={s.cite} loc={s.loc} quote={s.quote} onHover={ctx?.onCiteHover} />;
    return null;
  });
}

function Wikilink({ target, label, onOpen, onHover }) {
  const page = window.pageById(target);
  const orphan = !page;
  const ttl = label || page?.title || target;
  const ref = useRef(null);
  return (
    <a
      ref={ref}
      className={"wl" + (orphan ? " is-orphan" : "")}
      onClick={(e) => { e.preventDefault(); if (!orphan) onOpen?.(target); }}
      onMouseEnter={(e) => onHover?.({ target, page, orphan, rect: e.currentTarget.getBoundingClientRect() })}
      onMouseLeave={() => onHover?.(null)}
      title={page ? "" : `Orphan link → ${target}`}
    >{ttl}</a>
  );
}

function Citation({ src, loc, quote, onHover }) {
  const ref = useRef(null);
  return (
    <span
      ref={ref}
      className="cite"
      onMouseEnter={(e) => onHover?.({ src, loc, quote, rect: e.currentTarget.getBoundingClientRect() })}
      onMouseLeave={() => onHover?.(null)}
    >{(window.pageById(src)?.aliases?.[0]) || src} · {loc}</span>
  );
}

// ───────────────────────── Block renderer ─────────────────────────

function Block({ block, ctx }) {
  if (block.kind === "p") {
    return <p className={block.className || ""}>{renderSpans(block.spans, ctx)}</p>;
  }
  if (block.kind === "h2") {
    return <h2 id={block.id}>{block.text}</h2>;
  }
  if (block.kind === "h3") {
    return <h3 id={block.id}>{block.text}</h3>;
  }
  if (block.kind === "ul") {
    return (
      <ul>
        {block.items.map((spans, i) => <li key={i}>{renderSpans(spans, ctx)}</li>)}
      </ul>
    );
  }
  if (block.kind === "q") {
    return (
      <blockquote>
        {renderSpans(block.spans, ctx)}
        {block.cite && <cite>— {block.cite}</cite>}
      </blockquote>
    );
  }
  if (block.kind === "callout") {
    return (
      <div className={"callout " + (block.tone || "")}>
        <div className="hd">
          <CalloutIcon tone={block.tone} />
          {block.title}
        </div>
        {block.body.map((b, i) => <Block key={i} block={b} ctx={ctx} />)}
      </div>
    );
  }
  return null;
}

function CalloutIcon({ tone }) {
  if (tone === "contradiction") return <span style={{fontFamily:"var(--mono)"}}>≠</span>;
  if (tone === "source") return <span style={{fontFamily:"var(--mono)"}}>↪</span>;
  if (tone === "lint") return <span style={{fontFamily:"var(--mono)"}}>⌗</span>;
  return null;
}

// ───────────────────────── Page renderer ─────────────────────────

function PageView({ page, onOpen, onScroll, scrollRef, currentHeading }) {
  const [hover, setHover] = useState(null);
  const [citeHover, setCiteHover] = useState(null);
  const ctx = { onOpen, onHover: setHover, onCiteHover: setCiteHover };

  return (
    <div className="pagewrap" ref={scrollRef} onScroll={onScroll}>
      <div className="page">
        <div className="crumbs">
          <span>vault</span> <span style={{color:"var(--faint)"}}>/</span>
          <span>{page.file.startsWith("wiki/") ? "wiki" : "raw"}</span>
          <span style={{color:"var(--faint)"}}>/</span>
          <em>{page.file.split("/").pop()}</em>
        </div>

        <Frontmatter page={page} />

        <h1>
          {page.title}
          {page.aliases?.length > 0 && (
            <span className="alias">aliases: {page.aliases.join(" · ")}</span>
          )}
        </h1>

        {page.body.map((b, i) => <Block key={i} block={b} ctx={ctx} />)}

        <hr className="sep" />
        <div style={{fontFamily:"var(--mono)",fontSize:10.5,color:"var(--faint)",letterSpacing:".04em"}}>
          last updated by agent · {page.updated || "—"} · {countWordsIn(page)} words · {countLinksIn(page)} outbound links · {(window.BACKLINKS[page.id]||[]).length} backlinks
        </div>
      </div>

      {hover && <WikilinkPreview {...hover} />}
      {citeHover && <CitationPopover {...citeHover} />}
    </div>
  );
}

function countWordsIn(page) {
  let n = 0;
  const walk = (spans) => {
    if (!spans) return;
    for (const s of spans) {
      if (typeof s === "string") n += s.trim().split(/\s+/).filter(Boolean).length;
      else if (s.em) n += s.em.split(/\s+/).filter(Boolean).length;
      else if (s.wl) n += 1;
    }
  };
  for (const b of page.body) {
    if (b.kind === "p") walk(b.spans);
    if (b.kind === "ul") b.items.forEach(walk);
    if (b.kind === "callout") b.body.forEach(x => { if (x.kind === "p") walk(x.spans); });
  }
  return n;
}
function countLinksIn(page) {
  let n = 0;
  const walk = (spans) => { if (!spans) return; for (const s of spans) if (s && s.wl) n++; };
  for (const b of page.body) {
    if (b.kind === "p") walk(b.spans);
    if (b.kind === "ul") b.items.forEach(walk);
    if (b.kind === "callout") b.body.forEach(x => { if (x.kind === "p") walk(x.spans); });
  }
  return n;
}

function Frontmatter({ page }) {
  const fields = [];
  fields.push(["type", <span className={"type-chip t-" + page.type}>{page.type}</span>]);
  fields.push(["title", <code style={{color:"var(--text-2)"}}>"{page.title}"</code>]);
  if (page.aliases?.length) {
    fields.push(["aliases", <span>[ {page.aliases.map((a,i) => <span key={i}><code style={{color:"var(--text-2)"}}>"{a}"</code>{i < page.aliases.length-1 ? ", " : ""}</span>)} ]</span>]);
  }
  if (page.source_file) {
    fields.push(["source_file", <code style={{color:"var(--src)"}}>"{page.source_file}"</code>]);
  }
  if (page.date_created) fields.push(["date_created", <span>{page.date_created}</span>]);
  if (page.ingested) fields.push(["date_ingested", <span>{page.ingested}</span>]);
  if (page.tags?.length) {
    fields.push(["tags", <span>{page.tags.map(t => <span key={t} className="tagchip">#{t}</span>)}</span>]);
  }
  return (
    <div className="fm">
      <div className="fm-hd">
        <span style={{color:"var(--faint)"}}>---</span>
        <span className={"type-chip t-" + page.type}>frontmatter · {page.type}</span>
      </div>
      <div className="fm-body">
        {fields.map(([k, v], i) => (
          <React.Fragment key={i}>
            <div className="k">{k}:</div>
            <div className="v">{v}</div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

// ───────────────────────── Hover previews ─────────────────────────

function WikilinkPreview({ target, page, orphan, rect }) {
  const style = {
    left: Math.min(window.innerWidth - 340, rect.left),
    top: rect.bottom + 6,
  };
  if (orphan || !page) {
    return (
      <div className="wl-preview is-orphan" style={style}>
        <div className="hd">
          <span className="typebadge">orphan</span>
          <span className="ttl">{target}</span>
        </div>
        <div className="empty">↪ no page yet — referenced from {(window.BACKLINKS[target]||[]).length} place(s).</div>
        <div className="meta">
          <span>Ctrl-click to create</span>
        </div>
      </div>
    );
  }
  // first paragraph as preview
  const firstP = page.body.find(b => b.kind === "p");
  const previewSpans = firstP?.spans || [];
  const inbound = (window.BACKLINKS[page.id] || []).length;
  const outbound = countLinksIn(page);
  return (
    <div className="wl-preview" style={style}>
      <div className="hd">
        <span className={"typebadge t-" + page.type}>{page.type}</span>
        <span className="ttl">{page.title}</span>
      </div>
      <p>{renderSpansPlain(previewSpans, 180)}</p>
      <div className="meta">
        <span>← {inbound} backlink{inbound===1?"":"s"}</span>
        <span>→ {outbound} link{outbound===1?"":"s"}</span>
        {page.updated && <span>upd {page.updated}</span>}
      </div>
    </div>
  );
}

function renderSpansPlain(spans, max) {
  let out = "";
  for (const s of spans) {
    if (typeof s === "string") out += s;
    else if (s.em) out += s.em;
    else if (s.code) out += s.code;
    else if (s.wl) out += s.label || (window.pageById(s.wl)?.title || s.wl);
    if (out.length > max) break;
  }
  if (out.length > max) out = out.slice(0, max).replace(/\s+\S*$/, "") + "…";
  return out;
}

function CitationPopover({ src, loc, quote, rect }) {
  const srcPage = window.pageById(src);
  const style = {
    left: Math.min(window.innerWidth - 360, rect.left),
    top: rect.bottom + 6,
  };
  return (
    <div className="cite-pop" style={style}>
      <div className="src-line">{srcPage?.aliases?.[0] || srcPage?.title || src} · {loc}</div>
      <div className="quote">"{quote}"</div>
      <div className="loc">→ {srcPage?.source_file || srcPage?.file || src}</div>
    </div>
  );
}

// ───────────────────────── Left sidebar ─────────────────────────

function LeftSidebar({ currentId, openTab, onCmdK }) {
  const [tab, setTab] = useState("files");
  return (
    <div className="lsb">
      <div className="lsb-tabs">
        <button className={"lsb-tab" + (tab==="files"?" is-active":"")} onClick={() => setTab("files")}>
          Files <span className="count">{PAGES.length + 2}</span>
        </button>
        <button className={"lsb-tab" + (tab==="tags"?" is-active":"")} onClick={() => setTab("tags")}>
          Tags <span className="count">{TAGS.length}</span>
        </button>
      </div>

      <button className="lsb-search" onClick={onCmdK} style={{cursor:"text"}}>
        <span style={{color:"var(--faint)"}}>⌕</span>
        <span>Search vault…</span>
        <span className="kbd">⌘K</span>
      </button>

      {tab === "files" ? <FileTree currentId={currentId} openTab={openTab} /> : <TagList />}

      <div className="tagstrip">
        <span className="tag">#strategy<b>4</b></span>
        <span className="tag">#concept<b>7</b></span>
        <span className="tag">#source<b>2</b></span>
      </div>
    </div>
  );
}

function FileTree({ currentId, openTab }) {
  const [open, setOpen] = useState({ raw: true, wiki: true, "raw/assets": false });
  return (
    <div className="tree">
      {TREE.map((node, i) => (
        <TreeNode key={i} node={node} depth={0} open={open} setOpen={setOpen} currentId={currentId} openTab={openTab} />
      ))}
    </div>
  );
}

function TreeNode({ node, depth, open, setOpen, currentId, openTab }) {
  const pad = 8 + depth * 14;
  if (node.kind === "folder") {
    const isOpen = open[node.path];
    return (
      <>
        <div className="tree-row" style={{"--pad-l": pad + "px"}} onClick={() => setOpen({...open, [node.path]: !isOpen})}>
          <span className="chev">{isOpen ? "▾" : "▸"}</span>
          <span className="ico">{isOpen ? "📂" : "📁"}</span>
          <span className="lbl" style={{color:"var(--text-2)",fontFamily:"var(--mono)",fontSize:11.5,letterSpacing:".02em"}}>{node.label}</span>
          <span style={{fontFamily:"var(--mono)",fontSize:9.5,color:"var(--faint)"}}>{node.children?.length || 0}</span>
        </div>
        {isOpen && node.children?.map((c, i) => (
          <TreeNode key={i} node={c} depth={depth+1} open={open} setOpen={setOpen} currentId={currentId} openTab={openTab} />
        ))}
      </>
    );
  }
  if (node.kind === "page") {
    const page = window.pageById(node.id);
    if (!page) return null;
    const cls = "tree-row t-" + page.type + (currentId === page.id ? " is-current" : "");
    return (
      <div className={cls} style={{"--pad-l": pad + "px"}} onClick={() => openTab(page.id)}>
        <span className="chev"></span>
        <span className="ico">▢</span>
        <span className="lbl">{page.title}</span>
        <span className="typebadge">{page.type[0]}</span>
      </div>
    );
  }
  if (node.kind === "file") {
    return (
      <div className="tree-row" style={{"--pad-l": pad + "px"}}>
        <span className="chev"></span>
        <span className="ico" style={{color:"var(--faint)"}}>{node.icon === "pdf" ? "📄" : node.icon === "txt" ? "📜" : "📝"}</span>
        <span className="lbl" style={{color:"var(--faint)"}}>{node.label}</span>
      </div>
    );
  }
  return null;
}

function TagList() {
  return (
    <div className="tree">
      {TAGS.map((t, i) => (
        <div key={i} className="tree-row">
          <span className="chev"></span>
          <span className="ico" style={{color:"var(--tag)"}}>#</span>
          <span className="lbl" style={{color:"var(--text-2)"}}>{t.name}</span>
          <span style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--faint)"}}>{t.count}</span>
        </div>
      ))}
    </div>
  );
}

// ───────────────────────── Right rail ─────────────────────────

function RightRail({ page, onOpen, currentHeading, onJump, density }) {
  const [open, setOpen] = useState({ bl: true, ol: true, gr: true, ag: true });
  const tog = (k) => setOpen({...open, [k]: !open[k]});
  const bls = window.BACKLINKS[page.id] || [];
  const outline = window.outlineOf(page);
  const graph = window.localGraph(page.id);

  return (
    <div className="rsb">
      <Section title="Backlinks" count={bls.length} isOpen={open.bl} onToggle={()=>tog("bl")}>
        {bls.length === 0 && (
          <div style={{padding:"8px 0",fontSize:11.5,color:"var(--faint)",fontFamily:"var(--mono)"}}>
            No backlinks yet. ↪ orphan.
          </div>
        )}
        {bls.map((bl, i) => {
          const from = window.pageById(bl.from);
          return (
            <div className="bl" key={i}>
              <div className="from" onClick={() => onOpen(bl.from)} style={{cursor:"default"}}>
                <span className="typebadge">{from?.type || "?"}</span>
                <span style={{flex:1}}>{from?.title || bl.from}</span>
              </div>
              <div className="ctx">
                "{bl.ctx.map((s, j) => typeof s === "string" ? s : <mark key={j}>{s.mark}</mark>)}"
              </div>
            </div>
          );
        })}
      </Section>

      <Section title="Outline" count={outline.length} isOpen={open.ol} onToggle={()=>tog("ol")}>
        <div className="outline">
          {outline.length === 0 && <div style={{padding:"4px 0",fontSize:11.5,color:"var(--faint)"}}>(no headings)</div>}
          {outline.map((o, i) => (
            <a key={i} className={(o.level===3?"h3 ":"") + (currentHeading === o.id ? "is-current":"")}
              onClick={() => onJump(o.id)}>{o.text}</a>
          ))}
        </div>
      </Section>

      <Section title="Local graph" isOpen={open.gr} onToggle={()=>tog("gr")} noPad>
        <GraphMini centerId={page.id} neighbors={graph.neighbors} onOpen={onOpen} />
      </Section>

      <Section title="Agent activity" isOpen={open.ag} onToggle={()=>tog("ag")}>
        <div className="feed">
          {FEED.map((f, i) => (
            <div key={i} className={"feed-item " + (f.kind === "warn" ? "is-warn" : f.kind === "active" ? "is-active" : "")}>
              <span className="tick"></span>
              <div className="body">
                <span className="op">{f.op}</span>
                {f.body}
                {f.target && (
                  window.pageById(f.target)
                    ? <a className="wl" onClick={() => onOpen(f.target)}>{window.pageById(f.target).title}</a>
                    : <code style={{color:"var(--text-2)"}}>{f.target}</code>
                )}
                {f.suffix}
                <span className="ts">{f.ts}</span>
              </div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

function Section({ title, count, isOpen, onToggle, children, noPad }) {
  return (
    <div className={"rsb-section" + (isOpen ? "" : " is-collapsed")}>
      <div className="rsb-hd" onClick={onToggle}>
        <span style={{display:"flex",alignItems:"center",gap:8}}>
          <span className="chev">{isOpen ? "▾" : "▸"}</span>
          {title}
        </span>
        {count != null && <span className="count">{count}</span>}
      </div>
      <div className="rsb-body" style={noPad ? {padding:0} : {}}>{children}</div>
    </div>
  );
}

function GraphMini({ centerId, neighbors, onOpen }) {
  const W = 312, H = 220;
  const cx = W/2, cy = H/2;
  // Layout: center node, ring of neighbors
  const ring = 75;
  const positions = useMemo(() => {
    const arr = neighbors.map((id, i) => {
      const a = (i / Math.max(1, neighbors.length)) * Math.PI * 2 - Math.PI/2;
      // Add a tiny deterministic jitter per id for organic feel
      const seed = id.length * 7 + id.charCodeAt(0);
      const jr = ring + ((seed % 7) - 3) * 4;
      const ja = a + ((seed % 5) - 2) * 0.06;
      return { id, x: cx + Math.cos(ja) * jr, y: cy + Math.sin(ja) * jr };
    });
    return arr;
  }, [centerId, neighbors.join(",")]);

  const typeColor = (id) => {
    const p = window.pageById(id);
    if (!p) return "var(--faint)";
    return ({
      entity: "var(--accent-2)",
      concept: "var(--tag)",
      source: "var(--src)",
      analysis: "var(--warn)",
      overview: "var(--ok)",
    })[p.type] || "var(--muted)";
  };

  return (
    <div className="graph">
      <svg viewBox={`0 0 ${W} ${H}`}>
        {positions.map((p, i) => (
          <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y}
                stroke="var(--border-2)" strokeWidth="1" strokeOpacity="0.7" />
        ))}
        {positions.map((p, i) => {
          const page = window.pageById(p.id);
          return (
            <g key={i} onClick={() => onOpen(p.id)} style={{cursor:"default"}}>
              <circle cx={p.x} cy={p.y} r="5" fill={typeColor(p.id)} opacity="0.85" />
              <text className="node-lbl" x={p.x} y={p.y + 16}>{(page?.title || p.id).slice(0, 18)}</text>
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r="9" fill="var(--accent)" stroke="var(--bg-2)" strokeWidth="3" />
        <circle cx={cx} cy={cy} r="14" fill="none" stroke="var(--accent)" strokeOpacity="0.35" />
        <text className="node-lbl is-current" x={cx} y={cy + 24}>
          {(window.pageById(centerId)?.title || centerId).slice(0, 22)}
        </text>
      </svg>
      <div className="legend">
        <span><i style={{background:"var(--accent-2)"}}></i>entity</span>
        <span><i style={{background:"var(--tag)"}}></i>concept</span>
        <span><i style={{background:"var(--src)"}}></i>source</span>
        <span><i style={{background:"var(--warn)"}}></i>analysis</span>
        <span><i style={{background:"var(--ok)"}}></i>overview</span>
      </div>
    </div>
  );
}

// ───────────────────────── Tab bar ─────────────────────────

function TabBar({ tabs, activeId, onActivate, onClose, onBack, onForward, canBack, canForward, agentBusy, onCmdK }) {
  return (
    <div className="tabbar">
      <div className="nav">
        <button onClick={onBack} disabled={!canBack} title="Back">‹</button>
        <button onClick={onForward} disabled={!canForward} title="Forward">›</button>
      </div>
      {tabs.map(t => {
        const page = window.pageById(t);
        if (!page) return null;
        return (
          <div key={t} className={"tab" + (activeId === t ? " is-active" : "")} onClick={() => onActivate(t)}>
            <span className="ico">{page.type[0].toUpperCase()}</span>
            <span className="ttl">{page.title}</span>
            <button className="x" onClick={(e) => { e.stopPropagation(); onClose(t); }}>×</button>
          </div>
        );
      })}
      <div className="spacer"></div>
      <div className="ribbon">
        <div className={"agent-pill" + (agentBusy ? " is-thinking" : "")}>
          <span className="dot"></span>
          {agentBusy ? "ingesting" : "idle"}
        </div>
        <button onClick={onCmdK}>⌕ search</button>
      </div>
    </div>
  );
}

// ───────────────────────── Command palette ─────────────────────────

function CmdPalette({ onClose, onOpen }) {
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const inputRef = useRef(null);
  useEffect(() => { inputRef.current?.focus(); }, []);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return PAGES.slice(0, 12).map(p => ({ page: p, score: 0 }));
    return PAGES
      .map(p => {
        const hay = (p.title + " " + (p.aliases||[]).join(" ") + " " + p.type).toLowerCase();
        let score = 0;
        if (hay.startsWith(term)) score = 100;
        else if (hay.includes(" " + term)) score = 70;
        else if (hay.includes(term)) score = 50;
        return { page: p, score };
      })
      .filter(r => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  }, [q]);

  useEffect(() => { setIdx(0); }, [q]);

  const handleKey = (e) => {
    if (e.key === "Escape") { onClose(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); setIdx(i => Math.min(results.length - 1, i + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setIdx(i => Math.max(0, i - 1)); }
    else if (e.key === "Enter") {
      e.preventDefault();
      const r = results[idx]; if (r) { onOpen(r.page.id); onClose(); }
    }
  };

  return (
    <div className="scrim" onClick={onClose}>
      <div className="cp" onClick={e => e.stopPropagation()}>
        <input ref={inputRef} className="cp-input" placeholder="Find page, concept, entity… (try 'fog', 'deception', 'boyd')"
          value={q} onChange={e => setQ(e.target.value)} onKeyDown={handleKey} />
        <div className="cp-list">
          <div className="cp-group">Pages</div>
          {results.length === 0 && (
            <div style={{padding:"10px 18px",color:"var(--faint)",fontFamily:"var(--mono)",fontSize:11}}>
              No match — press Enter to create as orphan
            </div>
          )}
          {results.map((r, i) => (
            <div key={r.page.id} className={"cp-row" + (i === idx ? " is-active" : "")}
                 onMouseEnter={() => setIdx(i)}
                 onClick={() => { onOpen(r.page.id); onClose(); }}>
              <span className={"typebadge t-" + r.page.type}>{r.page.type}</span>
              <span className="ttl">{highlightTerm(r.page.title, q)}</span>
              <span className="path">{r.page.file}</span>
            </div>
          ))}
        </div>
        <div className="cp-foot">
          <span><span className="kbd">↵</span>open</span>
          <span><span className="kbd">↑↓</span>navigate</span>
          <span><span className="kbd">esc</span>dismiss</span>
          <span style={{marginLeft:"auto"}}>{results.length} result{results.length===1?"":"s"}</span>
        </div>
      </div>
    </div>
  );
}

function highlightTerm(text, term) {
  if (!term) return text;
  const i = text.toLowerCase().indexOf(term.toLowerCase());
  if (i < 0) return text;
  return <>{text.slice(0, i)}<em>{text.slice(i, i + term.length)}</em>{text.slice(i + term.length)}</>;
}

Object.assign(window, {
  PageView, LeftSidebar, RightRail, TabBar, CmdPalette,
});
