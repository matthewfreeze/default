/* Strategos sample corpus.
 * Public-domain figures + open concepts of classical & modern strategic thought.
 * Page body = array of blocks; each block is { kind, ... }.
 *   text:        { kind:'p', spans:[...] }
 *   h2 / h3:     { kind:'h2'|'h3', text, id }
 *   list:        { kind:'ul', items: [[span,span,...], ...] }
 *   blockquote:  { kind:'q', spans:[...], cite:'…' }
 *   callout:     { kind:'callout', tone:'contradiction'|'source'|'lint', title, body:[blocks] }
 *
 * spans is an array of strings and tokens:
 *   plain string                   → text
 *   { wl:'page-id', label? }       → wikilink
 *   { cite:'src-id', loc, quote }  → footnote-style citation chip
 *   { em:'…' } or { code:'…' }     → inline styling
 */

const PAGES = [
  // ───────────────────────── OVERVIEW ─────────────────────────
  {
    id: "strategic-thought-overview",
    file: "wiki/strategic-thought-overview.md",
    type: "overview",
    title: "Strategic Thought — Overview",
    aliases: [],
    tags: ["strategy", "core"],
    updated: "2026-05-09",
    ingested: null,
    body: [
      { kind: "p", className: "lede", spans: [
        "Strategic thought is the long argument about how force, will, and information interact under uncertainty. The wiki currently tracks three traditions — the classical Chinese (",
        { wl: "sun-tzu" }, "), the Prussian/continental (", { wl: "carl-von-clausewitz" },
        "), and the 20th-century American maneuverist school (", { wl: "john-boyd" }, ")."
      ]},
      { kind: "h2", text: "Where the traditions agree", id: "agree" },
      { kind: "ul", items: [
        [ "All three treat war as a ", { wl: "human-activity" }, " — not a deterministic system. Friction, fog, and morale dominate over force ratios." ],
        [ "All three privilege ", { wl: "tempo" }, " over mass: arriving first, acting first, deciding first." ],
        [ "All three are skeptical of bright-line doctrine. Sun Tzu warns against rigid form; Clausewitz against the geometric school; Boyd against templated planning." ],
      ]},
      { kind: "h2", text: "Where they disagree", id: "disagree" },
      { kind: "callout", tone: "contradiction", title: "Open contradiction — role of deception", body: [
        { kind: "p", spans: [
          "Sun Tzu treats deception as the substance of warfare itself", { cite: "art-of-war", loc: "I.18", quote: "All warfare is based on deception." },
          ". Clausewitz, by contrast, dismisses cunning as a weak instrument — costly to prepare and easily exposed by ", { wl: "friction" },
          { cite: "on-war", loc: "Bk. III, Ch. 10", quote: "Cunning implies secret purpose, and yet stratagem is by no means a frequently occurring element of military activity." },
          ". Both pages currently assert their own position without naming the other; ", { wl: "deception" }, " consolidates the disagreement."
        ]}
      ]},
      { kind: "h2", text: "Concept clusters", id: "clusters" },
      { kind: "ul", items: [
        [ "Uncertainty: ", { wl: "fog-of-war" }, ", ", { wl: "friction" }, ", ", { wl: "ooda-loop" } ],
        [ "Pressure points: ", { wl: "center-of-gravity" }, ", ", { wl: "decisive-point" }, ", ", { wl: "schwerpunkt" } ],
        [ "Posture: ", { wl: "maneuver-warfare" }, ", ", { wl: "attrition-warfare" }, ", ", { wl: "defense-vs-offense" } ],
      ]},
      { kind: "h2", text: "Open questions", id: "open" },
      { kind: "ul", items: [
        [ "Does ", { wl: "ooda-loop" }, " reduce to a restatement of Sun Tzu, or does Boyd add genuinely new structure? See ", { wl: "why-strategy-fails" }, "." ],
        [ "What is the equivalent of ", { wl: "center-of-gravity" }, " for non-state, non-kinetic competition (markets, platforms, narratives)? Currently unanswered in the wiki." ],
      ]},
    ],
  },

  // ───────────────────────── ENTITIES ─────────────────────────
  {
    id: "sun-tzu",
    file: "wiki/sun-tzu.md",
    type: "entity",
    title: "Sun Tzu",
    aliases: ["Sun Wu", "Sunzi"],
    tags: ["person", "china", "ancient"],
    updated: "2026-05-10",
    body: [
      { kind: "p", className: "lede", spans: [
        "Sun Tzu (孫子, ", { em: "c. 544 – 496 BCE" }, ") is the traditional author of ", { wl: "art-of-war", label: "The Art of War" },
        ". Whether a single historical individual or a composite attributed to a tradition of Warring-States military thinkers remains contested."
      ]},
      { kind: "h2", text: "What's known", id: "known" },
      { kind: "p", spans: [
        "The earliest references place him as a general in the southern state of Wu under King Helü. The treatise itself reads as a compilation of doctrine more than a single author's voice — terse, aphoristic, and at points internally contradictory.",
        { cite: "art-of-war", loc: "preface (Giles tr.)", quote: "The work has come down to us in thirteen chapters, the genuineness of which has been questioned by Chinese commentators of every age." }
      ]},
      { kind: "h2", text: "Core moves", id: "moves" },
      { kind: "ul", items: [
        [ "Win without fighting. The ideal campaign collapses the opponent's will before contact — see ", { wl: "deception" }, " and ", { wl: "tempo" }, "." ],
        [ "Knowledge before force. Five-factor assessment (Dao, Heaven, Earth, command, doctrine) precedes any movement.",
          { cite: "art-of-war", loc: "I.3", quote: "The art of war is governed by five constant factors, to be taken into account in one's deliberations." } ],
        [ "Form without form. Adopt the shape the situation invites; never let the opponent predict you." ],
      ]},
      { kind: "h3", text: "Connections", id: "connections" },
      { kind: "p", spans: [
        "Most directly read forward by ", { wl: "john-boyd" }, ", who folded Sun Tzu's emphasis on tempo into the ", { wl: "ooda-loop" }, ". Read in opposition to ",
        { wl: "carl-von-clausewitz" }, " — see the contradiction surfaced in ", { wl: "deception" }, "."
      ]},
      { kind: "callout", tone: "source", title: "Sourced from", body: [
        { kind: "p", spans: [
          { wl: "art-of-war" }, " (Giles 1910 translation, public domain). Page coverage: Chapters I, III, VI, XI. Chapters II, IV, V, VII–X, XII–XIII not yet ingested."
        ]}
      ]},
    ],
  },
  {
    id: "carl-von-clausewitz",
    file: "wiki/carl-von-clausewitz.md",
    type: "entity",
    title: "Carl von Clausewitz",
    aliases: ["Clausewitz"],
    tags: ["person", "prussia", "modern"],
    updated: "2026-05-10",
    body: [
      { kind: "p", className: "lede", spans: [
        "Carl von Clausewitz (1780–1831), Prussian general and military theorist. Author of the posthumously published ", { wl: "on-war", label: "On War" },
        ", the foundational text of continental strategic theory."
      ]},
      { kind: "h2", text: "Biography in two lines", id: "bio" },
      { kind: "p", spans: [
        "Entered Prussian service at twelve. Defeated and captured at Jena-Auerstedt (1806); spent the next four years working through what defeat at the hands of a faster, more energetic opponent meant. The trauma is legible across ", { wl: "on-war" }, " — friction, fog, and the primacy of moral forces are not abstractions for him."
      ]},
      { kind: "h2", text: "Core moves", id: "moves" },
      { kind: "ul", items: [
        [ { wl: "war-is-politics-by-other-means", label: "War is the continuation of policy by other means" }, ". Force is subordinate to political object." ],
        [ "The trinity: passion (people), chance (military), reason (government). Strategy must hold all three.",
          { cite: "on-war", loc: "Bk. I, Ch. 1", quote: "War is more than a true chameleon… it is a paradoxical trinity composed of primordial violence, hatred, and enmity; the play of chance and probability; and the element of subordination to political purpose." } ],
        [ "Concentrate against the ", { wl: "center-of-gravity" }, " — the hub on which everything else depends." ],
      ]},
      { kind: "h2", text: "Disagreements within the wiki", id: "disagree" },
      { kind: "callout", tone: "contradiction", title: "vs. Sun Tzu — on deception", body: [
        { kind: "p", spans: [
          "Clausewitz judges cunning a minor instrument; Sun Tzu calls it the substance of warfare. See ", { wl: "deception" }, " for the synthesis."
        ]}
      ]},
    ],
  },
  {
    id: "john-boyd",
    file: "wiki/john-boyd.md",
    type: "entity",
    title: "John Boyd",
    aliases: ["Col. John Boyd"],
    tags: ["person", "usa", "20c"],
    updated: "2026-05-08",
    body: [
      { kind: "p", className: "lede", spans: [
        "Col. John Boyd (1927–1997), US Air Force fighter pilot turned strategist. Best known for the ", { wl: "ooda-loop" },
        " and for ", { em: "Patterns of Conflict" }, ", a 196-slide briefing that became the unofficial doctrine of American maneuverist reformers in the 1980s."
      ]},
      { kind: "h2", text: "What he carried forward", id: "carry" },
      { kind: "p", spans: [
        "Boyd is the bridge between ", { wl: "sun-tzu" }, " and the modern maneuverist school. From Sun Tzu: tempo, deception, formlessness. From ",
        { wl: "carl-von-clausewitz" }, ": friction, the moral dimension. From Liddell Hart and the German operational tradition: ", { wl: "schwerpunkt" },
        " and indirect approach."
      ]},
      { kind: "h2", text: "Where the wiki diverges", id: "diverge" },
      { kind: "callout", tone: "lint", title: "Lint — possibly overclaimed", body: [
        { kind: "p", spans: [
          "This page currently asserts Boyd ", { em: "originated" }, " the link between cognition speed and victory. ",
          { wl: "ooda-loop" }, " hedges this — the underlying observation is in Sun Tzu and Forrest. Reconcile or qualify."
        ]}
      ]},
    ],
  },

  // ───────────────────────── SOURCES ─────────────────────────
  {
    id: "art-of-war",
    file: "wiki/art-of-war.md",
    type: "source",
    title: "The Art of War — source summary",
    aliases: ["Sūnzǐ Bīngfǎ", "Sun Tzu Bing Fa"],
    tags: ["source", "china", "ancient"],
    source_file: "raw/art-of-war-giles-1910.txt",
    ingested: "2026-05-04",
    updated: "2026-05-04",
    body: [
      { kind: "p", className: "lede", spans: [
        "Compiled c. 5th c. BCE; attributed to ", { wl: "sun-tzu" },
        ". Thirteen chapters of aphoristic doctrine, ingested via the 1910 Lionel Giles English translation (public domain)."
      ]},
      { kind: "h2", text: "Key claims, by chapter", id: "claims" },
      { kind: "ul", items: [
        [ { em: "I — Laying Plans." }, " War is decided before it begins, by the assessment of five factors." ],
        [ { em: "III — Attack by Stratagem." }, " The highest form of generalship is to break the enemy's resistance without fighting.",
          { cite: "art-of-war", loc: "III.2", quote: "To fight and conquer in all your battles is not supreme excellence; supreme excellence consists in breaking the enemy's resistance without fighting." } ],
        [ { em: "VI — Weak Points and Strong." }, " The first to occupy the field of battle waits fresh and rested." ],
        [ { em: "XI — The Nine Situations." }, " Match disposition to terrain; treat soldiers' psychology as terrain itself." ],
      ]},
      { kind: "h2", text: "Surprising / non-obvious", id: "surprises" },
      { kind: "p", spans: [
        "The text is unusually concrete on logistics and unusually severe on the cost of protracted war — the romantic reading as a guide to clever stratagems undersells its economic argument."
      ]},
      { kind: "h2", text: "Contradicts existing wiki", id: "contra" },
      { kind: "p", spans: [
        "Directly contradicts ", { wl: "on-war" }, " on the role of ", { wl: "deception" }, ". Surfaced in ", { wl: "strategic-thought-overview" }, "."
      ]},
    ],
  },
  {
    id: "on-war",
    file: "wiki/on-war.md",
    type: "source",
    title: "On War — source summary",
    aliases: ["Vom Kriege"],
    tags: ["source", "prussia", "modern"],
    source_file: "raw/on-war-graham-tr.pdf",
    ingested: "2026-05-06",
    updated: "2026-05-09",
    body: [
      { kind: "p", className: "lede", spans: [
        "Unfinished treatise by ", { wl: "carl-von-clausewitz" }, ", published posthumously by his widow Marie in 1832. Ingested via the J.J. Graham 1873 translation (public domain). Eight books; coverage is currently uneven — Book I is well-covered, Books II–III lightly, IV onward not yet read."
      ]},
      { kind: "h2", text: "Key claims", id: "claims" },
      { kind: "ul", items: [
        [ "War is an act of force to compel the enemy to do our will, but it is also — and primarily — an instrument of policy." ],
        [ { wl: "friction" }, " is the gap between paper plans and what an army can actually do under fatigue, cold, mud, and fear." ],
        [ "The defense is, paradoxically, the stronger form of war; the offense, the more decisive." ],
      ]},
      { kind: "callout", tone: "lint", title: "Coverage gap", body: [
        { kind: "p", spans: [
          "Book VIII (War Plans) is the politically richest section and is not yet ingested. Wiki claims sourced to ", { em: "On War" }, " currently lean heavily on Book I. Consider ingesting Books VI–VIII next."
        ]}
      ]},
    ],
  },

  // ───────────────────────── CONCEPTS ─────────────────────────
  {
    id: "ooda-loop",
    file: "wiki/ooda-loop.md",
    type: "concept",
    title: "OODA Loop",
    tags: ["concept", "cognition", "tempo"],
    updated: "2026-05-12",
    body: [
      { kind: "p", className: "lede", spans: [
        "Observe — Orient — Decide — Act. A model of competitive decision-making developed by ", { wl: "john-boyd" }, ", first as a fighter-pilot heuristic, later generalized to operations and strategy."
      ]},
      { kind: "h2", text: "The actual loop", id: "loop" },
      { kind: "p", spans: [
        "The common four-stage diagram is a simplification Boyd resisted. In his fuller sketch, Orient is not one stage but the hub: it ingests heritage, prior experience, new information, and previous analyses, and reshapes every subsequent observation. Decisions and actions feed back into orientation, not just into the next loop."
      ]},
      { kind: "h2", text: "Why it wins", id: "win" },
      { kind: "ul", items: [
        [ "Operating inside an opponent's loop — completing your cycle while they are still mid-cycle — induces a self-amplifying mismatch between their model and reality. This is the cognitive analog of ", { wl: "friction" }, "." ],
        [ "Tempo here is not raw speed; it is relevant adaptation rate. A perfectly fast loop pointed at the wrong picture is worse than a slower one correctly oriented." ],
      ]},
      { kind: "h2", text: "Lineage", id: "lineage" },
      { kind: "p", spans: [
        "Boyd traces it back through ", { wl: "sun-tzu" }, " (formlessness, tempo) and the German operational tradition. Whether anything in the loop is genuinely new beyond a vocabulary upgrade is the question of ", { wl: "why-strategy-fails" }, "."
      ]},
    ],
  },
  {
    id: "fog-of-war",
    file: "wiki/fog-of-war.md",
    type: "concept",
    title: "Fog of war",
    tags: ["concept", "uncertainty"],
    updated: "2026-05-07",
    body: [
      { kind: "p", className: "lede", spans: [
        "The structural unreliability of information available to a commander. Coined by ", { wl: "carl-von-clausewitz" }, " — though, characteristically, never quite as a tidy slogan."
      ]},
      { kind: "p", spans: [
        "Distinct from ", { wl: "friction" }, ", which is about the gap between plan and execution. Fog is upstream — it's why the plan was wrong to begin with.",
        { cite: "on-war", loc: "Bk. II, Ch. 2", quote: "All action takes place, so to speak, in a kind of twilight, which, like a fog or moonlight, often tends to make things seem grotesque and larger than they really are." }
      ]},
      { kind: "h2", text: "Modern echoes", id: "modern" },
      { kind: "ul", items: [
        [ "In ", { wl: "ooda-loop" }, ": fog is what makes Orient the hard stage, not Observe." ],
        [ "Sun Tzu's response is different — not to reduce fog but to ", { em: "induce" }, " it in the opponent. See ", { wl: "deception" }, "." ],
      ]},
    ],
  },
  {
    id: "friction",
    file: "wiki/friction.md",
    type: "concept",
    title: "Friction",
    tags: ["concept", "uncertainty"],
    updated: "2026-05-09",
    body: [
      { kind: "p", className: "lede", spans: [
        "The accumulated drag of small frustrations — bad maps, bad weather, exhausted couriers, misunderstood orders — that makes the simplest action in war difficult. Clausewitz's most durable contribution."
      ]},
      { kind: "p", spans: [
        { cite: "on-war", loc: "Bk. I, Ch. 7", quote: "Everything in war is very simple, but the simplest thing is difficult. The difficulties accumulate and end by producing a kind of friction that is inconceivable unless one has experienced war." }
      ]},
      { kind: "h2", text: "Generalizations", id: "general" },
      { kind: "ul", items: [
        [ "Organizations. Any plan handed to a sufficiently large group will dissipate before execution; ", { wl: "schwerpunkt" }, " exists to concentrate force against this dissipation." ],
        [ "Software and product. The principle survives translation — releases slip, integrations fail, the demo crashes at the worst time." ],
      ]},
    ],
  },
  {
    id: "deception",
    file: "wiki/deception.md",
    type: "concept",
    title: "Deception",
    tags: ["concept", "information"],
    updated: "2026-05-11",
    body: [
      { kind: "p", className: "lede", spans: [
        "The deliberate manipulation of an opponent's picture of the situation, so that their next move is wrong before it is made."
      ]},
      { kind: "callout", tone: "contradiction", title: "Sources disagree", body: [
        { kind: "p", spans: [
          "This is the wiki's clearest live contradiction. The two source texts make incompatible claims about whether deception is central or peripheral to war."
        ]},
        { kind: "p", spans: [
          { em: "Sun Tzu" }, " — central:",
          { cite: "art-of-war", loc: "I.18", quote: "All warfare is based on deception." }
        ]},
        { kind: "p", spans: [
          { em: "Clausewitz" }, " — peripheral:",
          { cite: "on-war", loc: "Bk. III, Ch. 10", quote: "Cunning implies secret purpose, and yet stratagem is by no means a frequently occurring element of military activity." }
        ]},
        { kind: "p", spans: [
          "Plausible reconciliation: both are right at different scales. At the strategic level, posture and intention can be hidden for years (Sun Tzu). At the tactical level, sustained deception under fire is expensive and brittle (Clausewitz). The wiki has not committed to this reading; ", { wl: "strategic-thought-overview" }, " also flags it as open."
        ]}
      ]},
      { kind: "h2", text: "Modern instances", id: "modern" },
      { kind: "ul", items: [
        [ "Operation Bodyguard / Fortitude (1944) — the canonical large-scale strategic deception. Not yet ingested as a source.", { wl: "operation-bodyguard" } ],
        [ "Maskirovka in Soviet doctrine — institutionalized deception across all echelons. ", { wl: "maskirovka" } ],
      ]},
    ],
  },
  {
    id: "center-of-gravity",
    file: "wiki/center-of-gravity.md",
    type: "concept",
    title: "Center of gravity",
    aliases: ["Schwerpunkt (as Clausewitz uses it)"],
    tags: ["concept", "force"],
    updated: "2026-05-09",
    body: [
      { kind: "p", className: "lede", spans: [
        "The point at which an opponent's strength is concentrated — destroy it and the rest of the system loses coherence. ",
        { wl: "carl-von-clausewitz" }, "'s contribution; later folded into NATO doctrine as ", { code: "COG" }, "."
      ]},
      { kind: "p", spans: [
        { cite: "on-war", loc: "Bk. VIII (excerpt)", quote: "One must keep the dominant characteristics of both belligerents in mind. Out of these characteristics a certain center of gravity develops, the hub of all power and movement, on which everything depends." }
      ]},
      { kind: "h2", text: "Not the same as Schwerpunkt", id: "not-schwerpunkt" },
      { kind: "p", spans: [
        "German operational doctrine's ", { wl: "schwerpunkt" }, " is ", { em: "your" }, " main effort — where you concentrate. Clausewitz's center of gravity is ", { em: "theirs" }, " — where you aim. The two have been confused since at least 1945."
      ]},
    ],
  },
  {
    id: "tempo",
    file: "wiki/tempo.md",
    type: "concept",
    title: "Tempo",
    tags: ["concept", "time"],
    updated: "2026-05-12",
    body: [
      { kind: "p", className: "lede", spans: [
        "The rate at which a competitor generates and executes decisions relative to the opponent. The unit shared across ", { wl: "sun-tzu" }, ", ",
        { wl: "carl-von-clausewitz" }, ", and ", { wl: "john-boyd" }, " — even when they disagree about everything else."
      ]},
      { kind: "h2", text: "Not the same as speed", id: "speed" },
      { kind: "p", spans: [
        "Tempo is relative and contextual. A campaign that ", { em: "appears" }, " slow can hold a higher tempo if the opponent is unable to respond. See ",
        { wl: "ooda-loop" }, "."
      ]},
    ],
  },
  {
    id: "maneuver-warfare",
    file: "wiki/maneuver-warfare.md",
    type: "concept",
    title: "Maneuver warfare",
    tags: ["concept", "doctrine"],
    updated: "2026-05-08",
    body: [
      { kind: "p", className: "lede", spans: [
        "A doctrinal posture that pursues the dislocation of an opponent's system rather than its physical destruction. Contrasted with ", { wl: "attrition-warfare" }, "."
      ]},
      { kind: "p", spans: [
        "American maneuverist reformers in the 1980s — heavily influenced by ", { wl: "john-boyd" }, " — argued that the US military had drifted toward attrition by default and needed an explicit doctrinal correction. ", { wl: "fmfm-1" }, " (USMC, 1989) was the formal statement."
      ]},
    ],
  },

  // ───────────────────────── ANALYSIS ─────────────────────────
  {
    id: "why-strategy-fails",
    file: "wiki/why-strategy-fails.md",
    type: "analysis",
    title: "Why strategy fails — even when the plan is good",
    tags: ["analysis", "synthesis"],
    date_created: "2026-05-12",
    updated: "2026-05-12",
    body: [
      { kind: "p", className: "lede", spans: [
        "User query, 2026-05-12: ", { em: "\"If we have Sun Tzu, Clausewitz, and Boyd all on the same shelf, why does anyone still lose a war they planned carefully?\"" }
      ]},
      { kind: "h2", text: "Three answers from the wiki", id: "three" },
      { kind: "h3", text: "1. The plan was for a different war", id: "different-war" },
      { kind: "p", spans: [
        "Clausewitz's prior warning: the political object can shift mid-campaign, leaving the military instrument pointed at the wrong target.",
        { cite: "on-war", loc: "Bk. I, Ch. 1", quote: "The political object — the original motive for the war — will thus determine both the military objective to be reached and the amount of effort it requires." },
        " This is the failure mode where the ", { wl: "center-of-gravity" }, " has moved and no one has updated."
      ]},
      { kind: "h3", text: "2. Friction ate the plan", id: "friction-ate" },
      { kind: "p", spans: [
        "The plan was good at the level of intent; ", { wl: "friction" }, " stripped it during execution. The maneuverist response is to delegate authority deep enough that subordinates can re-plan locally — ", { em: "Auftragstaktik" }, ". The wiki has no page for this yet: ", { wl: "auftragstaktik" }, "."
      ]},
      { kind: "h3", text: "3. The opponent was inside your loop", id: "inside-loop" },
      { kind: "p", spans: [
        "Boyd's answer: the plan was correct as of T=0, but at T=1 it was being judged against a world the opponent had already moved. ", { wl: "ooda-loop" }, "."
      ]},
      { kind: "h2", text: "Synthesis", id: "synth" },
      { kind: "p", spans: [
        "The three traditions are pointing at the same problem from different sides: ",
        { em: "the gap between the model that produced the plan and the world the plan meets." },
        " Sun Tzu attacks the opponent's model directly (", { wl: "deception" },
        "). Clausewitz minimizes your own model's distance from reality (", { wl: "friction" }, ", ", { wl: "fog-of-war" },
        "). Boyd makes your model update faster than the opponent can invalidate it. None of the three is sufficient; the failure mode is treating any one as a complete theory."
      ]},
      { kind: "callout", tone: "lint", title: "This page wants a follow-up", body: [
        { kind: "p", spans: [
          "If the user has 20 minutes, the next ingestion that would most improve this analysis is something on adaptive opponents in non-military contexts — markets, platforms, narrative warfare. Currently the wiki has none."
        ]}
      ]},
    ],
  },

  // ───────────────────────── INDEX ─────────────────────────
  {
    id: "index",
    file: "wiki/index.md",
    type: "overview",
    title: "Index",
    tags: ["meta"],
    updated: "2026-05-12",
    body: [
      { kind: "p", spans: [ "Master catalog. Auto-maintained — do not hand-edit." ]},
      { kind: "h2", text: "Overviews", id: "ov" },
      { kind: "ul", items: [
        [ { wl: "strategic-thought-overview" } ],
      ]},
      { kind: "h2", text: "Sources", id: "src" },
      { kind: "ul", items: [
        [ { wl: "art-of-war" }, " — Sun Tzu, ", { code: "raw/art-of-war-giles-1910.txt" } ],
        [ { wl: "on-war" }, " — Clausewitz, ", { code: "raw/on-war-graham-tr.pdf" } ],
      ]},
      { kind: "h2", text: "Entities", id: "ent" },
      { kind: "ul", items: [
        [ { wl: "sun-tzu" } ], [ { wl: "carl-von-clausewitz" } ], [ { wl: "john-boyd" } ],
      ]},
      { kind: "h2", text: "Concepts", id: "con" },
      { kind: "ul", items: [
        [ { wl: "fog-of-war" } ], [ { wl: "friction" } ], [ { wl: "deception" } ],
        [ { wl: "center-of-gravity" } ], [ { wl: "tempo" } ], [ { wl: "ooda-loop" } ],
        [ { wl: "maneuver-warfare" } ],
      ]},
      { kind: "h2", text: "Analysis", id: "an" },
      { kind: "ul", items: [
        [ { wl: "why-strategy-fails" } ],
      ]},
    ],
  },
];

// File tree representation
const TREE = [
  { kind: "folder", path: "raw", label: "raw", children: [
    { kind: "file", path: "raw/art-of-war-giles-1910.txt", label: "art-of-war-giles-1910.txt", icon: "txt" },
    { kind: "file", path: "raw/on-war-graham-tr.pdf", label: "on-war-graham-tr.pdf", icon: "pdf" },
    { kind: "folder", path: "raw/assets", label: "assets", children: [] },
  ]},
  { kind: "folder", path: "wiki", label: "wiki", open: true, children: [
    { kind: "page", id: "index" },
    { kind: "page", id: "strategic-thought-overview" },
    { kind: "page", id: "art-of-war" },
    { kind: "page", id: "on-war" },
    { kind: "page", id: "sun-tzu" },
    { kind: "page", id: "carl-von-clausewitz" },
    { kind: "page", id: "john-boyd" },
    { kind: "page", id: "fog-of-war" },
    { kind: "page", id: "friction" },
    { kind: "page", id: "deception" },
    { kind: "page", id: "center-of-gravity" },
    { kind: "page", id: "tempo" },
    { kind: "page", id: "ooda-loop" },
    { kind: "page", id: "maneuver-warfare" },
    { kind: "page", id: "why-strategy-fails" },
    { kind: "file", path: "wiki/log.md", label: "log.md", icon: "md" },
  ]},
];

const TAGS = [
  { name: "strategy", count: 4 },
  { name: "concept", count: 7 },
  { name: "source", count: 2 },
  { name: "person", count: 3 },
  { name: "uncertainty", count: 2 },
  { name: "information", count: 1 },
  { name: "tempo", count: 1 },
  { name: "time", count: 1 },
  { name: "force", count: 1 },
  { name: "doctrine", count: 1 },
  { name: "cognition", count: 1 },
  { name: "analysis", count: 1 },
];

// Agent activity feed
const FEED = [
  { kind: "active", op: "INGEST", body: "Reading ", target: "raw/on-war-graham-tr.pdf", suffix: " — Book II of VIII", ts: "now" },
  { kind: "ok", op: "UPDATE", body: "Added 2 claims to ", target: "fog-of-war", ts: "2 min ago" },
  { kind: "warn", op: "LINT", body: "Possibly overclaimed: ", target: "john-boyd", suffix: " §1", ts: "4 min ago" },
  { kind: "ok", op: "CREATE", body: "New analysis page ", target: "why-strategy-fails", suffix: " in response to user query", ts: "8 min ago" },
  { kind: "warn", op: "ORPHAN", body: "Linked but missing: ", target: "auftragstaktik", ts: "8 min ago" },
  { kind: "ok", op: "CROSS", body: "Linked ", target: "deception", suffix: " ↔ strategic-thought-overview (contradiction surfaced)", ts: "12 min ago" },
  { kind: "ok", op: "UPDATE", body: "Reconciled aliases on ", target: "center-of-gravity", suffix: " vs. schwerpunkt", ts: "31 min ago" },
  { kind: "ok", op: "INDEX", body: "Rebuilt ", target: "index", ts: "47 min ago" },
];

// Backlinks index — derived from PAGES wikilinks, but precomputed for speed.
// Each entry: { from: pageId, ctx: spans } where ctx is the surrounding sentence with the
// link replaced by <mark>.
function buildBacklinks() {
  const out = {};
  for (const p of PAGES) {
    for (const block of p.body) {
      const collect = (spans, blockTitle) => {
        if (!spans) return;
        for (let i = 0; i < spans.length; i++) {
          const s = spans[i];
          if (s && typeof s === "object" && s.wl) {
            // Build context: take ±2 spans around it
            const before = spans.slice(Math.max(0, i - 4), i)
              .map(x => typeof x === "string" ? x : (x.em || x.code || x.label || (x.wl ? (PAGES.find(q=>q.id===x.wl)?.title || x.wl) : ""))).join("");
            const after = spans.slice(i + 1, i + 5)
              .map(x => typeof x === "string" ? x : (x.em || x.code || x.label || (x.wl ? (PAGES.find(q=>q.id===x.wl)?.title || x.wl) : ""))).join("");
            const label = s.label || (PAGES.find(q=>q.id===s.wl)?.title || s.wl);
            (out[s.wl] = out[s.wl] || []).push({
              from: p.id,
              ctx: [before, { mark: label }, after]
            });
          }
        }
      };
      if (block.kind === "p") collect(block.spans);
      if (block.kind === "ul") block.items.forEach(it => collect(it));
      if (block.kind === "callout") {
        for (const b of block.body) {
          if (b.kind === "p") collect(b.spans);
        }
      }
    }
  }
  return out;
}

const BACKLINKS = buildBacklinks();

// Page lookup helper
function pageById(id) {
  return PAGES.find(p => p.id === id);
}

// Outline derivation
function outlineOf(page) {
  const out = [];
  for (const b of page.body) {
    if (b.kind === "h2") out.push({ level: 2, text: b.text, id: b.id });
    if (b.kind === "h3") out.push({ level: 3, text: b.text, id: b.id });
  }
  return out;
}

// Graph data — neighbors of a page (one hop)
function localGraph(pageId) {
  const center = pageById(pageId);
  if (!center) return { nodes: [], edges: [] };
  const out = new Set();
  for (const b of center.body) {
    const collect = (spans) => {
      if (!spans) return;
      for (const s of spans) {
        if (s && typeof s === "object" && s.wl) out.add(s.wl);
      }
    };
    if (b.kind === "p") collect(b.spans);
    if (b.kind === "ul") b.items.forEach(it => collect(it));
    if (b.kind === "callout") b.body.forEach(x => { if (x.kind === "p") collect(x.spans); });
  }
  // also backlinks (incoming)
  (BACKLINKS[pageId] || []).forEach(bl => out.add(bl.from));
  return { center: pageId, neighbors: [...out] };
}

Object.assign(window, { PAGES, TREE, TAGS, FEED, BACKLINKS, pageById, outlineOf, localGraph });
