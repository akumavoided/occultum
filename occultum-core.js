/* ============================================================
   OCCULTUM 2.0
   THE BLACK VAULT
   First modular expansion build
   ============================================================ */

(() => {
"use strict";

if (document.getElementById("ovDashboard")) return;

if (
  typeof files === "undefined" ||
  typeof connections === "undefined" ||
  typeof openFile !== "function"
) {
  console.error("OCCULTUM: Core archive was not found.");
  return;
}

const byId = id => document.getElementById(id);

const create = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

const getStore = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
};

const setStore = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

const makeButton = (text, callback, className = "ovBtn") => {
  const b = create("button", className, text);
  b.type = "button";
  b.addEventListener("click", callback);
  return b;
};

const formatID = n => String(n).padStart(3, "0");

/* ============================================================
   VISUAL SYSTEM
   ============================================================ */

const style = document.createElement("style");

style.textContent = `

:root {
  --ov-black:#08090b;
  --ov-panel:#101215;
  --ov-gold:#c9a86b;
  --ov-cream:#eee2c9;
  --ov-muted:#96989b;
  --ov-line:rgba(201,168,107,.2);
  --ov-red:#bd6d67;
  --ov-blue:#8abace;
  --ov-green:#91b69b;
}

#ovDashboard,
#ovDialog {
  font-family:'IBM Plex Mono',monospace;
  color:var(--ov-cream);
  box-sizing:border-box;
}

#ovDashboard *,
#ovDialog * {
  box-sizing:border-box;
}

#ovDashboard {
  margin:20px 0 32px;
}

.ovCommand {
  position:relative;
  overflow:hidden;
  border:1px solid var(--ov-line);
  background:
    radial-gradient(
      ellipse at 85% 20%,
      rgba(177,139,75,.13),
      transparent 55%
    ),
    linear-gradient(140deg,#141310,#0b0c0f);
  padding:24px;
  border-radius:11px;
}

.ovCommand:after {
  content:"";
  position:absolute;
  width:260px;
  height:260px;
  right:-105px;
  top:-70px;
  border:1px solid #c9a86b20;
  border-radius:50%;
  box-shadow:
    0 0 0 22px #c9a86b08,
    0 0 0 44px #c9a86b08,
    0 0 0 66px #c9a86b08;
  pointer-events:none;
}

.ovKicker {
  font-size:9px;
  letter-spacing:2.5px;
  color:var(--ov-gold);
  text-transform:uppercase;
  margin-bottom:13px;
}

.ovHeading {
  font-family:'Cinzel',Georgia,serif;
  font-size:clamp(24px,5vw,42px);
  line-height:1.3;
  font-weight:500;
  letter-spacing:1px;
  margin:0 0 12px;
}

.ovDescription {
  font-family:'Source Serif 4',Georgia,serif;
  font-size:17px;
  line-height:1.7;
  color:#aaa9a4;
  max-width:680px;
  margin:0 0 19px;
}

.ovStats {
  display:flex;
  gap:10px;
  flex-wrap:wrap;
  margin:18px 0 0;
}

.ovStat {
  flex:1;
  min-width:88px;
  padding:13px;
  background:#0003;
  border:1px solid #ffffff0d;
  border-radius:7px;
}

.ovStat strong {
  display:block;
  font-size:22px;
  font-family:'Cinzel',Georgia,serif;
  color:var(--ov-cream);
  margin-bottom:6px;
}

.ovStat span {
  font-size:9px;
  letter-spacing:1px;
  color:var(--ov-muted);
}

.ovModules {
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:10px;
  margin-top:12px;
}

.ovModule {
  position:relative;
  overflow:hidden;
  text-align:left;
  appearance:none;
  border:1px solid var(--ov-line);
  background:
    linear-gradient(145deg,#151515,#0d0e10);
  padding:18px;
  border-radius:9px;
  color:var(--ov-cream);
  cursor:pointer;
  min-height:156px;
  transition:transform .2s,border-color .2s;
  font-family:inherit;
}

.ovModule:hover {
  transform:translateY(-3px);
  border-color:var(--ov-gold);
}

.ovModule:active {
  transform:scale(.98);
}

.ovModule .ovIcon {
  display:block;
  font-size:28px;
  color:var(--accent,var(--ov-gold));
  margin-bottom:17px;
}

.ovModule strong {
  font-family:'Cinzel',Georgia,serif;
  display:block;
  font-size:15px;
  margin-bottom:8px;
  line-height:1.4;
}

.ovModule small {
  display:block;
  margin-bottom:6px;
  font-size:11px;
  line-height:1.6;
  color:#9a9996;
}

.ovModule .ovArrow {
  position:absolute;
  top:15px;
  right:15px;
  font-size:15px;
  color:var(--accent,var(--ov-gold));
}

.ovModule[data-tone="ice"] {
  background:
    radial-gradient(circle at top right,#1e3c4b66,transparent 70%),
    #0b1015;
  border-color:#8abace30;
}

.ovModule[data-tone="red"] {
  background:
    radial-gradient(circle at top right,#5b202044,transparent 70%),
    #130e10;
  border-color:#bd6d6730;
}

.ovModule[data-tone="purple"] {
  background:
    radial-gradient(circle at top right,#4c356044,transparent 70%),
    #110f16;
  border-color:#a692bf30;
}

#ovDialog {
  position:fixed;
  inset:0;
  width:100%;
  max-width:none;
  height:100dvh;
  max-height:100dvh;
  margin:0;
  padding:0;
  border:0;
  background:var(--ov-black);
  color:var(--ov-cream);
  overflow:hidden;
  z-index:999999;
}

#ovDialog::backdrop {
  background:#070707;
}

.ovShell {
  height:100%;
  display:flex;
  flex-direction:column;
  background:
    radial-gradient(
      ellipse at 50% 0,
      #c9a86b08,
      transparent 70%
    );
}

.ovTop {
  display:flex;
  position:relative;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  padding:
    max(15px,env(safe-area-inset-top))
    18px 15px;
  border-bottom:1px solid var(--ov-line);
  background:#0d0e10;
  flex-shrink:0;
}

.ovTopTitle {
  font-family:'Cinzel',Georgia,serif;
  font-size:17px;
  font-weight:500;
  letter-spacing:1px;
  margin:0;
}

.ovVersion {
  color:var(--ov-muted);
  letter-spacing:2px;
  font-size:8px;
  margin-top:4px;
}

.ovBody {
  flex:1;
  min-height:0;
  overflow:auto;
  overscroll-behavior:contain;
  -webkit-overflow-scrolling:touch;
  padding:22px 17px max(65px,env(safe-area-inset-bottom));
}

.ovInner {
  max-width:1000px;
  margin:auto;
}

.ovBtn {
  display:inline-flex;
  justify-content:center;
  align-items:center;
  gap:7px;
  min-height:44px;
  font-family:'IBM Plex Mono',monospace;
  font-size:11px;
  color:var(--ov-cream);
  border:1px solid var(--ov-line);
  border-radius:6px;
  padding:11px 15px;
  cursor:pointer;
  background:#171717;
  text-decoration:none;
  transition:background .2s;
  overflow-wrap:anywhere;
}

.ovBtn:hover {
  background:#222;
}

.ovBtn.ovPrimary {
  color:#110f0b;
  background:var(--ov-gold);
  border-color:var(--ov-gold);
  font-weight:600;
}

.ovBtn.ovActive {
  color:var(--ov-gold);
  border-color:var(--ov-gold);
  background:#c9a86b11;
}

.ovBtn.ovDanger {
  color:var(--ov-red);
  border-color:#bd6d6740;
}

.ovActions {
  display:flex;
  gap:8px;
  flex-wrap:wrap;
  margin:14px 0;
}

.ovPanel {
  background:var(--ov-panel);
  border:1px solid var(--ov-line);
  border-radius:10px;
  padding:17px;
  margin-bottom:15px;
}

.ovInput,
.ovSelect,
.ovText {
  width:100%;
  min-width:0;
  background:#090a0c;
  border:1px solid #c9a86b35;
  border-radius:6px;
  color:var(--ov-cream);
  font-size:16px;
  padding:14px;
  min-height:48px;
  font-family:'IBM Plex Mono',monospace;
  outline:none;
}

.ovInput:focus,
.ovSelect:focus,
.ovText:focus {
  border-color:var(--ov-gold);
}

.ovText {
  resize:vertical;
  min-height:130px;
  font-family:Georgia,serif;
  line-height:1.7;
}

.ovField {
  display:block;
  margin:12px 0;
  min-width:0;
}

.ovField > span {
  display:block;
  margin-bottom:8px;
  color:var(--ov-muted);
  font-size:10px;
  text-transform:uppercase;
  letter-spacing:1px;
}

.ovGrid {
  display:grid;
  gap:12px;
  grid-template-columns:repeat(2,minmax(0,1fr));
}

.ovNotice {
  padding:14px;
  border-left:2px solid var(--ov-gold);
  background:#c9a86b08;
  color:#b5b1a9;
  font-size:12px;
  line-height:1.8;
  margin:15px 0;
}

.ovNotice.ovWarning {
  border-left-color:var(--ov-red);
  background:#bd6d6708;
}

.ovResult {
  padding:18px;
  background:#101114;
  border:1px solid #ffffff12;
  border-radius:8px;
  margin:12px 0;
  overflow-wrap:anywhere;
}

.ovResult h3 {
  font-family:'Cinzel',Georgia,serif;
  font-size:18px;
  line-height:1.5;
  margin:10px 0;
  color:#e6d9bf;
}

.ovResult p {
  font-family:'Source Serif 4',Georgia,serif;
  font-size:17px;
  color:#b2b1ad;
  line-height:1.8;
}

.ovMeta {
  font-family:'IBM Plex Mono',monospace;
  font-size:10px;
  color:var(--ov-gold);
  line-height:1.8;
  letter-spacing:.7px;
}

.ovBadge {
  display:inline-flex;
  padding:5px 9px;
  margin:3px 5px 3px 0;
  border:1px solid #ffffff18;
  border-radius:4px;
  color:#adada9;
  font-size:10px;
}

.ovBadge.ovVerified {
  color:var(--ov-green);
  border-color:#91b69b35;
}

.ovBadge.ovTheory {
  color:#c6a2d3;
  border-color:#c6a2d335;
}

.ovSection {
  font-family:'Cinzel',Georgia,serif;
  font-size:20px;
  margin:25px 0 15px;
  letter-spacing:1px;
}

.ovSmall {
  color:var(--ov-muted);
  font-size:11px;
  line-height:1.8;
}

.ovHighlight {
  color:#f3d28f;
  background:#c9a86b30;
  padding:1px 2px;
  border-radius:2px;
}

.ovDocumentText {
  font-family:Georgia,serif;
  background:#191a1c;
  border:1px solid #ffffff12;
  padding:18px;
  line-height:1.9;
  font-size:17px;
  overflow-wrap:anywhere;
  white-space:pre-wrap;
  margin:16px 0;
}

.ovLab {
  position:relative;
  width:100%;
  aspect-ratio:1/1;
  max-width:520px;
  margin:18px auto;
  background:
    radial-gradient(
      circle at center,
      #21211d,
      #090a0c 75%
    );
  border:1px solid var(--ov-line);
  border-radius:10px;
  overflow:hidden;
  touch-action:pan-y;
}

.ovLab canvas {
  display:block;
  width:100%;
  height:100%;
}

.ovRange {
  width:100%;
  accent-color:var(--ov-gold);
  height:30px;
}

.ovSwitch {
  display:flex;
  align-items:center;
  gap:10px;
  font-size:12px;
  padding:10px 0;
  color:#c7c3b9;
}

.ovSwitch input {
  width:19px;
  height:19px;
  accent-color:var(--ov-gold);
}

.ovFileUpload {
  width:100%;
  color:var(--ov-muted);
  font-size:12px;
  padding:10px 0;
}

.ovEmpty {
  text-align:center;
  padding:45px 20px;
  border:1px dashed var(--ov-line);
  color:var(--ov-muted);
  font-size:13px;
  line-height:1.9;
}

.ovTimeline {
  margin:25px 0 25px 10px;
  border-left:1px solid var(--ov-line);
  padding-left:21px;
}

.ovTimeEntry {
  position:relative;
  padding:0 0 24px;
}

.ovTimeEntry:before {
  content:"";
  width:9px;
  height:9px;
  border-radius:50%;
  background:var(--ov-gold);
  position:absolute;
  top:4px;
  left:-26px;
  box-shadow:0 0 12px #c9a86b50;
}

.ovTimeEntry strong {
  display:block;
  color:var(--ov-gold);
  font-size:13px;
  margin-bottom:5px;
}

.ovTimeEntry p {
  color:#aaa;
  font-family:Georgia,serif;
  line-height:1.7;
  font-size:17px;
  margin:7px 0;
}

.ovIce {
  --ov-gold:#96c8df;
  --ov-cream:#e4f1fa;
  --ov-line:#8abace30;
  --ov-panel:#0e1820;
  --ov-black:#070d13;
}

.ovIce .ovShell {
  background:
    radial-gradient(
      ellipse at top right,
      #11364780,
      transparent 70%
    ),
    #070d13;
}

.ovIce .ovTop {
  background:#0a1219;
}

.ovIce .ovResult {
  background:#0c151c;
}

.ovAnswer {
  display:block;
  width:100%;
  margin:9px 0;
  text-align:left;
  justify-content:flex-start;
}

@media(min-width:850px) {
  .ovModules {
    grid-template-columns:repeat(3,minmax(0,1fr));
  }

  .ovModule {
    padding:23px;
    min-height:185px;
  }

  .ovBody {
    padding:35px;
  }
}

@media(max-width:390px) {
  .ovModule {
    padding:14px;
    min-height:155px;
  }

  .ovModule strong {
    font-size:13px;
  }

  .ovCommand {
    padding:18px;
  }

  .ovStat strong {
    font-size:19px;
  }
}

@media(prefers-reduced-motion:reduce) {
  .ovModule {
    transition:none;
  }
}

`;

document.head.appendChild(style);

/* ============================================================
   SOURCE DIRECTORY
   ============================================================ */

const SOURCES = {
  epstein: [
    ["DOJ Epstein Library", "https://www.justice.gov/epstein"],
    ["FBI Vault — Jeffrey Epstein",
      "https://vault.fbi.gov/jeffrey-epstein"],
    ["CourtListener",
      "https://www.courtlistener.com/"]
  ],

  maxwell: [
    ["Southern District of New York",
      "https://www.justice.gov/usao-sdny"],
    ["CourtListener",
      "https://www.courtlistener.com/"]
  ],

  trafficking: [
    ["UNODC — Human Trafficking",
      "https://www.unodc.org/unodc/en/human-trafficking/"],
    ["International Labour Organization",
      "https://www.ilo.org/"],
    ["Polaris",
      "https://polarisproject.org/"]
  ],

  apple: [
    ["Apple",
      "https://www.apple.com/"],
    ["Computer History Museum",
      "https://computerhistory.org/"],
    ["Rob Janoff — Apple logo designer",
      "https://robjanoff.com/"]
  ],

  google: [
    ["Google Design",
      "https://design.google/"],
    ["Google Blog",
      "https://blog.google/"],
    ["Chrome Blog",
      "https://blog.google/products/chrome/"]
  ],

  coca: [
    ["The Coca-Cola Company",
      "https://www.coca-colacompany.com/"]
  ],

  meta: [
    ["Meta Newsroom",
      "https://about.fb.com/news/"],
    ["Introducing Meta",
      "https://about.fb.com/news/2021/10/facebook-company-is-now-meta/"]
  ],

  mcd: [
    ["McDonald's Corporate",
      "https://corporate.mcdonalds.com/"]
  ],

  symbols: [
    ["British Museum Collection",
      "https://www.britishmuseum.org/collection"],
    ["The Metropolitan Museum of Art",
      "https://www.metmuseum.org/art/collection"],
    ["Encyclopaedia Britannica",
      "https://www.britannica.com/"]
  ],

  antarctica: [
    ["Antarctic Treaty Secretariat",
      "https://www.ats.aq/"],
    ["British Antarctic Survey",
      "https://www.bas.ac.uk/"],
    ["NASA Earth Observatory",
      "https://earthobservatory.nasa.gov/"]
  ],

  highjump: [
    ["Naval History and Heritage Command",
      "https://www.history.navy.mil/"],
    ["U.S. National Archives",
      "https://www.archives.gov/"]
  ]
};

/* ============================================================
   EXPANDED INVESTIGATIONS
   ============================================================ */

const additions = [];

function addFile(
  id,
  title,
  category,
  year,
  status,
  summary,
  history,
  investigation,
  evidence,
  research,
  sourceKey
) {
  additions.push({
    id,
    title,
    category,
    year,
    status,
    summary,
    history,
    investigation,
    evidence,
    research,
    sources:SOURCES[sourceKey] || SOURCES.symbols
  });
}

/* ------------------- EPSTEIN ------------------- */

addFile(
  26,
  "Jeffrey Epstein — The Beginning",
  "Investigations",
  1953,
  "Documented",
  "A teacher entered the world of finance. Decades later, his wealth, relationships and crimes would become the subject of an international investigation.",
  "Jeffrey Epstein was born in Brooklyn in 1953. He taught at the Dalton School before entering finance at Bear Stearns. His later financial career and the origins of portions of his wealth attracted extensive scrutiny.",
  "How did Epstein gain access to prestigious institutions and influential social circles? Which relationships were professional, social or connected to documented misconduct?",
  "Epstein pleaded guilty to state prostitution-related offenses in Florida in 2008, including an offense involving a minor. Federal prosecutors charged him with sex trafficking offenses in July 2019. He died before those charges could go to trial.",
  "Start with court records, financial reporting and institutional investigations. Distinguish evidence about Epstein's crimes from unsupported allegations about people he encountered.",
  "epstein"
);

addFile(
  27,
  "The Origins of Epstein's Wealth",
  "Investigations",
  1980,
  "Disputed",
  "A private financial adviser accumulated valuable properties, aircraft and access to high society. How was the fortune built?",
  "Epstein's financial career included employment at Bear Stearns and later private financial advisory work. His business arrangements were less transparent than those of many major public financial institutions.",
  "Investigative reporting and legal proceedings have examined major clients, compensation, asset transfers and the structure of his businesses.",
  "Property records, estate proceedings and financial litigation document portions of his assets. Public information does not fully explain every aspect of his wealth.",
  "Distinguish documented payments and property transfers from speculation about hidden income or intelligence funding.",
  "epstein"
);

addFile(
  28,
  "Ghislaine Maxwell",
  "Investigations",
  2021,
  "Documented",
  "The investigation continued after Epstein's death. In a Manhattan courtroom, another central figure faced a jury.",
  "Ghislaine Maxwell, the daughter of publisher Robert Maxwell, maintained a long association with Jeffrey Epstein.",
  "Federal prosecutors presented evidence about Maxwell's role in recruiting and grooming underage girls for Epstein's abuse.",
  "In December 2021, a federal jury convicted Maxwell on five counts. In June 2022, she was sentenced to 20 years in prison.",
  "Study the verdict, sentencing documents and trial reporting separately from claims that were never adjudicated.",
  "maxwell"
);

addFile(
  29,
  "Little Saint James",
  "Investigations",
  1998,
  "Documented",
  "A private island in the Caribbean became one of the most recognizable locations associated with the Epstein investigation.",
  "Epstein acquired Little Saint James in the U.S. Virgin Islands in 1998. The property contained residential and other structures.",
  "Survivors and legal proceedings described abuse associated with Epstein's properties. The island also became the subject of extensive speculation about its buildings.",
  "The ownership, location and physical structures are documented. Particular claims about secret facilities or ritual activity require independent evidence.",
  "Compare property records and court filings with aerial photographs. Architecture alone cannot establish the purpose of a building.",
  "epstein"
);

addFile(
  32,
  "The Palm Beach Investigation",
  "Investigations",
  2005,
  "Documented",
  "A report to local police in Florida began an investigation that would expose years of institutional failures.",
  "In 2005, Palm Beach police began investigating allegations involving Epstein and underage girls.",
  "The investigation developed into a broader examination of recruitment and abuse. Local and federal authorities pursued different aspects of the case.",
  "The investigation, ensuing criminal proceedings and controversial resolution are reflected in official records and subsequent litigation.",
  "Compare the chronology of local police findings, referrals and prosecutorial decisions.",
  "epstein"
);

addFile(
  33,
  "The 2008 Plea Agreement",
  "Investigations",
  2008,
  "Documented",
  "A controversial agreement helped resolve an investigation that could have resulted in a much more extensive federal prosecution.",
  "A federal non-prosecution agreement was negotiated in 2007. Epstein pleaded guilty to state offenses in Florida in 2008.",
  "The agreement and the treatment of victims became the subject of criticism, litigation and government reviews.",
  "The agreement and state conviction are documented. The existence of a controversial decision does not by itself establish every alleged motive behind it.",
  "Read the original agreement, relevant court rulings and government reviews. Identify what officials did and what remains unproven about why.",
  "epstein"
);

addFile(
  34,
  "The 2019 Federal Arrest",
  "Investigations",
  2019,
  "Documented",
  "Eleven years after the Florida conviction, federal prosecutors brought new charges in New York.",
  "Epstein was arrested in July 2019. The Southern District of New York charged him with sex trafficking of minors and conspiracy.",
  "The indictment described allegations involving the recruitment and exploitation of underage girls.",
  "The arrest and indictment are documented. The federal charges were not adjudicated at trial because Epstein died in custody.",
  "Compare charging documents with judicial findings. An indictment presents accusations, not a verdict.",
  "epstein"
);

addFile(
  35,
  "The Death of Jeffrey Epstein",
  "Investigations",
  2019,
  "Disputed",
  "On August 10, 2019, Jeffrey Epstein was found unresponsive in his federal detention cell.",
  "Epstein was held at the Metropolitan Correctional Center in Manhattan while awaiting trial. New York City's chief medical examiner ruled his death a suicide by hanging.",
  "Public skepticism intensified following reports of missed checks, staffing failures and malfunctioning recording equipment.",
  "A 2023 Justice Department Inspector General investigation identified serious misconduct and failures at the facility. It reported finding no evidence contradicting the FBI's determination that there was no criminality associated with the death.",
  "Separate documented custodial failures from claims of homicide. Examine the medical examiner's conclusion and inspector general's findings alongside specific criticisms.",
  "epstein"
);

addFile(
  36,
  "The Surveillance Camera Controversy",
  "Investigations",
  2019,
  "Disputed",
  "What could the cameras see, what did they record and what was unavailable to investigators?",
  "The detention facility used multiple cameras and recording systems. The Justice Department Inspector General documented serious technical problems.",
  "Claims circulating online often treat every camera, location and time period as if they were identical.",
  "Recording failures are documented. The failure of particular equipment does not independently establish deliberate interference.",
  "Assess each camera's field of view, recording availability and the time period covered. Avoid treating absence of an image as proof of a specific event.",
  "epstein"
);

addFile(
  37,
  "The Epstein Flight Logs",
  "Investigations",
  1991,
  "Documented",
  "Aircraft records can reconstruct travel. They cannot, on their own, reconstruct everything that happened during a journey.",
  "Flight logs associated with Epstein's aircraft have appeared in litigation and public document releases.",
  "Researchers examine dates, routes, crew entries, passengers and aircraft movements.",
  "A passenger entry may document travel or an intended passenger. It does not by itself establish criminal conduct, knowledge of abuse or a visit to a specific island.",
  "Check original pages, distinguish initials from confirmed identities and compare routes with other independent records.",
  "epstein"
);

addFile(
  38,
  "The Address Books",
  "Investigations",
  2000,
  "Documented",
  "Thousands of references have circulated online. What does an address book actually establish?",
  "Contact directories associated with Epstein contain entries for individuals, businesses and institutions.",
  "Online lists frequently strip away context and present contact information as if it were evidence of participation in crimes.",
  "A directory entry establishes that information was recorded. It does not prove friendship, travel, consent, wrongdoing or knowledge.",
  "Use appropriately redacted public material. Avoid republishing private contact information or identifying victims.",
  "epstein"
);

addFile(
  39,
  "The Unsealed Court Documents",
  "Investigations",
  2024,
  "Documented",
  "In January 2024, previously sealed material from civil litigation became public.",
  "The records arose from litigation involving Virginia Giuffre and Ghislaine Maxwell. Court orders governed which names and documents could be unsealed.",
  "The released material included references with very different levels of significance, including witnesses, allegations and incidental mentions.",
  "The release was not a single verified list of criminal clients. Individual statements must be read in their procedural and evidentiary context.",
  "Locate the docket entry, original page, speaker, question and surrounding testimony before drawing conclusions.",
  "epstein"
);

addFile(
  42,
  "The Intelligence Agency Theories",
  "Investigations",
  2019,
  "Unverified",
  "Was Epstein connected to an intelligence operation? The question has circulated for years.",
  "Epstein's financial activities, influential acquaintances and prosecution history have encouraged speculation about intelligence connections.",
  "Several theories propose recruitment, covert funding or political leverage. They differ significantly in their claims.",
  "Publicly established facts about Epstein's crimes and relationships do not independently prove that he operated on behalf of an intelligence service.",
  "Look for authenticated agency records, corroborated testimony and identifiable chains of authority rather than conclusions based on association.",
  "epstein"
);

addFile(
  43,
  "The Blackmail Operation Theory",
  "Investigations",
  2019,
  "Unverified",
  "Could recordings or compromising information have been collected to influence powerful individuals?",
  "Reports about surveillance equipment and Epstein's social network have contributed to speculation about a broader blackmail operation.",
  "The theory ranges from individual coercion to organized intelligence activity. These are separate propositions requiring separate evidence.",
  "Evidence that recording equipment existed would not, by itself, identify who was recorded, why, or whether blackmail occurred.",
  "Seek authenticated communications, documented demands, verified recordings and corroborated testimony without exposing victims.",
  "epstein"
);

addFile(
  46,
  "The Released Epstein Files",
  "Investigations",
  2024,
  "Documented",
  "Court records, government releases, exhibits and investigative documents form a fragmented archive.",
  "Epstein-related records have been made public through multiple legal and administrative processes over many years.",
  "The challenge is not merely locating names. It is establishing provenance, context, duplication, redactions and the reliability of individual claims.",
  "Different releases contain different types of evidence. A government-hosted document can contain an allegation without the government endorsing that allegation as true.",
  "Use The Vault to organize public source directories and searchable research material. Verify every significant passage against the original record.",
  "epstein"
);

/* ------------------- TRAFFICKING ------------------- */

addFile(
  49,
  "The Global Human Trafficking Industry",
  "Trafficking",
  2000,
  "Documented",
  "Human trafficking is a global crime involving exploitation through coercion, deception and abuse of vulnerability.",
  "Modern international legal frameworks include the United Nations Trafficking in Persons Protocol, adopted in 2000.",
  "Trafficking includes forced labor, sexual exploitation and other forms of exploitation. It does not always involve transportation across borders.",
  "International agencies document trafficking across many industries and regions. Detected cases do not capture the entire scale of the problem.",
  "Compare official definitions, data collection methods and the limitations of estimated prevalence.",
  "trafficking"
);

addFile(
  51,
  "Grooming and Manipulation",
  "Trafficking",
  2000,
  "Documented",
  "Exploitation often begins with apparent trust rather than immediate physical force.",
  "Researchers and survivor organizations describe patterns involving manipulation, isolation and the abuse of unequal power.",
  "Warning signs may include coercive control, restricted communication and threats. Individual signs should be evaluated in context.",
  "Grooming and coercion are documented features of many abuse and exploitation cases. No single behavior conclusively identifies a trafficker.",
  "Prioritize survivor-informed prevention resources and professional safeguarding guidance.",
  "trafficking"
);

addFile(
  54,
  "Forced Labor",
  "Trafficking",
  1930,
  "Documented",
  "Exploitation can exist inside ordinary supply chains, workplaces and commercial industries.",
  "The International Labour Organization adopted its Forced Labour Convention in 1930.",
  "Modern investigations examine recruitment debt, withheld wages, threats and restrictions on workers' freedom.",
  "Forced labor has been documented in a range of sectors. A company's association with a particular region is not sufficient proof of a specific violation.",
  "Examine independent audits, worker testimony, regulatory findings and legal judgments.",
  "trafficking"
);

addFile(
  57,
  "NXIVM — The Secret Within",
  "Trafficking",
  2019,
  "Documented",
  "An organization marketed personal development. Federal prosecutors uncovered a system of coercion and exploitation.",
  "NXIVM was founded in 1998 and offered self-improvement programs. A secret group known as DOS became central to criminal investigations.",
  "Investigators examined coercive control, exploitation and the use of compromising material.",
  "Keith Raniere was convicted in 2019 of multiple offenses, including sex trafficking and racketeering. He was sentenced to 120 years in prison in 2020.",
  "Compare federal prosecutors' case records with survivor accounts and organizational materials.",
  "trafficking"
);

addFile(
  61,
  "Missing Persons and Trafficking Myths",
  "Trafficking",
  2020,
  "Disputed",
  "Viral statistics frequently combine different categories of missing-person reports and trafficking cases.",
  "Missing-person databases record reports made under many different circumstances. Some individuals are reported more than once.",
  "Online narratives may treat every missing-person report as a confirmed trafficking victim.",
  "Missing-person reports, confirmed trafficking cases and unresolved disappearances are different measurements.",
  "Check definitions, reporting periods, repeat reports and case resolutions before interpreting statistics.",
  "trafficking"
);

addFile(
  64,
  "Recognizing and Reporting Trafficking",
  "Trafficking",
  2000,
  "Documented",
  "Recognizing exploitation is important. Responding safely is equally important.",
  "Safeguarding organizations provide guidance for people concerned about suspected exploitation.",
  "Possible warning signs include threats, restricted movement, withheld identity documents and coercive control.",
  "Indicators require careful assessment. Public accusations or amateur confrontations can endanger affected people.",
  "If someone is in immediate danger, contact local emergency services. Otherwise use appropriate local safeguarding or trafficking support organizations.",
  "trafficking"
);

/* ------------------- BRANDS ------------------- */

addFile(
  65,
  "Apple — The Forbidden Fruit",
  "Corporations",
  1977,
  "Interpretation",
  "A bitten apple. A forbidden fruit. A company built around knowledge and technology.",
  "Rob Janoff designed Apple's recognizable bitten-apple logo in 1977. The bite helped communicate scale and distinguish an apple from other round fruit.",
  "The image invites comparisons with the biblical story of forbidden fruit, knowledge, temptation and humanity's relationship with technology.",
  "Genesis does not identify the forbidden fruit as an apple. The apple association developed through cultural and artistic traditions. Janoff's documented design explanation does not establish an occult purpose.",
  "Compare the original logo, Renaissance paintings, religious traditions and interviews with the designer.",
  "apple"
);

addFile(
  66,
  "Coca-Cola — The Hidden Script",
  "Corporations",
  1886,
  "Interpretation",
  "What happens when one of the world's most famous signatures is reversed?",
  "Coca-Cola's name and early script are associated with Frank M. Robinson, who used a style of handwriting related to Spencerian script.",
  "Mirrored versions of the logo have been interpreted as messages, religious statements and concealed symbols.",
  "A recognizable form in reversed lettering does not establish that the designer intended a hidden message. The historical typography provides a documented explanation for the script.",
  "Compare the unmodified logo against contemporary handwriting samples. Record every transformation used to produce an alleged resemblance.",
  "coca"
);

addFile(
  67,
  "Google Play — The Divided Triangle",
  "Corporations",
  2012,
  "Interpretation",
  "A multicolored triangle sits on billions of devices. Does its geometry have an older history?",
  "Google Play launched in 2012. Its branding builds on the familiar right-facing media play symbol.",
  "Triangles have appeared in religious art, alchemical diagrams and ancient architecture. Modern viewers may recognize similar forms in the segmented logo.",
  "The triangular outline is directly compatible with media playback conventions. Similarity to historical triangles does not demonstrate religious or occult intent.",
  "Examine orientation, segmentation, color placement and the historical development of media playback icons.",
  "google"
);

addFile(
  68,
  "Google Chrome — The Three Sixes",
  "Corporations",
  2008,
  "Interpretation",
  "Three curved sections. A central circle. An internet theory that claims the number 666 is hidden in plain sight.",
  "Google Chrome was introduced in 2008. Its logo has evolved through several three-dimensional and flat designs.",
  "Some interpretations trace repeating six-like forms through the curved regions. Others compare the logo with triskelions and solar-wheel motifs.",
  "Threefold rotational symmetry exists in the design. Identifying three digits usually requires selective tracing. This is not evidence of an intentional biblical reference.",
  "Compare multiple logo generations and document exactly which paths must be highlighted, removed or rotated.",
  "google"
);

addFile(
  69,
  "McDonald's — The Golden Arches",
  "Corporations",
  1953,
  "Interpretation",
  "Before they became a global symbol, the arches were part of a building.",
  "The early McDonald's restaurant design incorporated distinctive golden arches. Their appearance from particular viewing angles later informed the familiar M-shaped identity.",
  "The design has attracted psychological, architectural and occult interpretations.",
  "Historical restaurant architecture provides a direct explanation for the arches. Additional interpretations require evidence beyond the inverted or rotated outline.",
  "Compare photographs of early restaurant buildings against later brand identities.",
  "mcd"
);

addFile(
  70,
  "Facebook — The Blue F",
  "Corporations",
  2004,
  "Interpretation",
  "A lowercase letter became one of the most recognizable symbols of the digital era.",
  "Facebook began in 2004. Its branding evolved from a wordmark into increasingly simplified icons.",
  "Some observers compare the lowercase F to crosses, ancient letterforms and other historical motifs.",
  "The letter directly represents the company's name. Visual overlap with cross-like forms does not establish a religious or occult message.",
  "Compare early Facebook branding, typography, the Zuckerberg hoodie incident and the transition to Meta.",
  "meta"
);

addFile(
  72,
  "Starbucks — The Twin-Tailed Siren",
  "Corporations",
  1971,
  "Documented",
  "A mythological figure watches from the center of one of the world's most recognizable coffee brands.",
  "Starbucks began in Seattle in 1971. Its identity incorporates a twin-tailed siren inspired by historical maritime imagery.",
  "Sirens and mermaid-like figures have appeared in folklore, architecture and religious art with varying meanings.",
  "The mythological reference is intentional and acknowledged by the company. Its presence does not establish a modern occult affiliation.",
  "Compare historical siren imagery with the evolution of the Starbucks logo.",
  "symbols"
);

addFile(
  73,
  "Nike — The Goddess of Victory",
  "Corporations",
  1971,
  "Documented",
  "The name of an ancient Greek goddess became a global sporting identity.",
  "Nike was the Greek personification of victory. The modern Swoosh was designed by Carolyn Davidson in 1971.",
  "The brand's name draws directly on mythology. The design is associated with movement and has been compared with a wing.",
  "The mythological name is documented. This is an example of deliberate historical borrowing rather than a hidden affiliation.",
  "Study representations of Nike in ancient sculpture and the separate development of the modern corporate logo.",
  "symbols"
);

addFile(
  74,
  "Versace — The Head of Medusa",
  "Corporations",
  1978,
  "Documented",
  "An ancient figure whose gaze could turn people to stone became a symbol of luxury.",
  "Medusa has appeared in Greek mythology and classical art for centuries. Gianni Versace founded his fashion house in 1978.",
  "The company's identity uses Medusa as a recognizable mythological reference.",
  "The use of Medusa is explicit. Interpretations of its psychological or spiritual significance go beyond the simple fact of its use.",
  "Compare ancient Gorgoneion imagery with later artistic and commercial adaptations.",
  "symbols"
);

addFile(
  82,
  "Monster Energy — The Hebrew 666 Theory",
  "Corporations",
  2002,
  "Interpretation",
  "Three claw-like marks have been compared to a Hebrew letter associated with the number six.",
  "Monster Energy launched in 2002. Its identity features a stylized three-stroke M.",
  "An internet theory compares each stroke to the Hebrew letter vav, which can represent six in Hebrew numerals.",
  "A visual comparison is possible, but three repeated marks do not automatically constitute the conventional Hebrew notation for six hundred sixty-six. Designer intent is not established by resemblance.",
  "Compare historical Hebrew lettering, Hebrew numeral conventions and the original logo without modifying its strokes.",
  "symbols"
);

addFile(
  84,
  "Disney — The Hidden Sixes Theory",
  "Corporations",
  1923,
  "Interpretation",
  "Can a familiar signature conceal a sequence of numbers?",
  "Disney's corporate wordmark developed from stylized representations associated with Walt Disney's signature.",
  "Online interpretations trace loops and curves in the lettering to identify repeated sixes.",
  "Selecting certain curves while ignoring others can produce apparent numerical patterns. This does not establish an intentional hidden message.",
  "Compare complete historical wordmarks rather than isolated, selectively highlighted loops.",
  "symbols"
);

addFile(
  97,
  "CBS — The All-Seeing Eye",
  "Corporations",
  1951,
  "Interpretation",
  "An eye became the identity of a television network.",
  "The CBS Eye was introduced in 1951 under the direction of designer William Golden. Historical accounts connect its development to folk-art eye motifs.",
  "The image has been compared with the Eye of Providence, Egyptian eyes and broader ideas about surveillance.",
  "The eye is a common motif with numerous independent histories. A design influence should not be confused with membership in a secret organization.",
  "Compare the designer's historical influences with religious and ancient eye imagery.",
  "symbols"
);

/* ------------------- ANTARCTICA ------------------- */

addFile(
  101,
  "Antarctica — The Last Continent",
  "Antarctica",
  1820,
  "Documented",
  "A continent larger than Europe lies beneath an immense sheet of ice. Much of its buried landscape remains difficult to observe directly.",
  "Confirmed nineteenth-century sightings of Antarctica are associated with expeditions in 1820. Exploration expanded over the following century.",
  "Extreme conditions, scientific discoveries and the continent's isolation have inspired speculation about hidden civilizations and secret operations.",
  "Satellite mapping, radar surveys and scientific expeditions document the continent and reveal extensive mountain ranges and subglacial systems.",
  "Begin with scientific maps, expedition journals and research station records.",
  "antarctica"
);

addFile(
  102,
  "The Antarctic Treaty",
  "Antarctica",
  1959,
  "Documented",
  "During the Cold War, competing nations agreed on an unusual framework for an entire continent.",
  "The Antarctic Treaty was signed in 1959 and entered into force in 1961.",
  "The agreement establishes peaceful use, scientific cooperation and inspection provisions. It also preserves the status of territorial claims without resolving them.",
  "The treaty does not establish a universal prohibition on visiting Antarctica. Tourism and scientific activity occur under regulatory and environmental requirements.",
  "Read the treaty itself, particularly its provisions on scientific cooperation, peaceful purposes and inspections.",
  "antarctica"
);

addFile(
  104,
  "Operation Highjump",
  "Antarctica",
  1946,
  "Documented",
  "Thirteen ships. Thousands of personnel. A major United States Navy expedition into the Antarctic winter's approaching shadow.",
  "Operation Highjump took place during 1946 and 1947. The U.S. Navy expedition involved roughly 4,700 personnel, aircraft and thirteen ships.",
  "Official objectives included training, testing equipment, establishing a research base and expanding geographical knowledge.",
  "The expedition and its operational challenges are documented. Claims that it fought unknown aircraft or a hidden Nazi civilization are not substantiated by reliable expedition records.",
  "Compare original naval records and expedition reports with later retellings of the operation.",
  "highjump"
);

addFile(
  105,
  "Admiral Richard Byrd",
  "Antarctica",
  1928,
  "Documented",
  "An American polar explorer became a central figure in some of the strangest stories ever told about Antarctica.",
  "Richard Evelyn Byrd was a naval officer and polar explorer involved in multiple Antarctic expeditions.",
  "Later conspiracy narratives attribute extraordinary discoveries and statements to Byrd.",
  "Byrd's expeditions are extensively documented. Claims concerning a hidden inner world rely on disputed or unauthenticated material.",
  "Compare authenticated expedition journals, official interviews and archived papers with later alleged quotations.",
  "highjump"
);

addFile(
  106,
  "The Alleged Secret Diary",
  "Antarctica",
  1947,
  "Unverified",
  "A text attributed to Admiral Byrd describes an extraordinary journey beyond ordinary geography.",
  "Versions of an alleged secret diary circulate in publications and online communities devoted to Hollow Earth theories.",
  "The narrative describes an advanced civilization and an encounter inside the Earth.",
  "The text has not been authenticated as a genuine Byrd expedition diary through reliable archival provenance.",
  "Identify the earliest traceable publication, ownership history and differences from authenticated Byrd records.",
  "highjump"
);

addFile(
  107,
  "Nazi Germany's Antarctic Expedition",
  "Antarctica",
  1938,
  "Documented",
  "In 1938, a German expedition sailed south toward a region of Antarctica.",
  "The German Antarctic Expedition of 1938–1939 surveyed parts of Queen Maud Land and used the name New Swabia.",
  "Aerial photography and territorial interests later became the foundation for stories about secret underground bases.",
  "The expedition is documented. Its existence is not evidence that a permanent wartime underground base was established.",
  "Compare expedition maps, ship records and historical scholarship with later postwar legends.",
  "antarctica"
);

addFile(
  109,
  "Base 211",
  "Antarctica",
  1945,
  "Unverified",
  "A supposed underground Antarctic fortress has appeared in postwar conspiracy literature.",
  "The Base 211 narrative combines Germany's Antarctic expedition with stories about escaped officials and advanced technology.",
  "Some versions connect the alleged base to Operation Highjump and unidentified aircraft.",
  "Reliable historical and physical evidence establishing the existence of Base 211 has not emerged.",
  "Examine the earliest publications of the story and distinguish historical expedition records from later fictional additions.",
  "antarctica"
);

addFile(
  110,
  "The Hollow Earth Theory",
  "Antarctica",
  1692,
  "Unverified",
  "Could an inhabited world exist beneath the surface of our own?",
  "Historical speculative models of Earth's interior predate modern geology. Edmond Halley proposed a model involving concentric structures in the seventeenth century.",
  "Modern Hollow Earth stories often describe polar entrances and hidden civilizations.",
  "Seismic measurements, gravity, density and planetary physics are incompatible with a hollow Earth of the kind described in these stories.",
  "Compare the predictions of Hollow Earth models with observed seismic wave propagation.",
  "antarctica"
);

addFile(
  112,
  "The Antarctic Pyramids",
  "Antarctica",
  2016,
  "Interpretation",
  "A sharp, nearly pyramidal mountain emerged from satellite imagery and became an internet sensation.",
  "Antarctica contains many exposed mountain peaks called nunataks. Glacial erosion can carve steep-sided pyramidal forms.",
  "Some online observers interpret the symmetry of particular peaks as evidence of ancient construction.",
  "Natural pyramidal peaks occur in mountain ranges around the world. The appearance of a pyramid does not establish artificial construction.",
  "Compare the surrounding geology, ridge structure, scale and glacial formation processes.",
  "antarctica"
);

addFile(
  113,
  "Lake Vostok",
  "Antarctica",
  1996,
  "Documented",
  "Beneath kilometers of Antarctic ice lies an enormous body of liquid water.",
  "Radar observations and satellite measurements established the scale of Lake Vostok beneath East Antarctica.",
  "Its unusual isolation and physical environment have made it a subject of scientific interest and speculative stories.",
  "The subglacial lake is real. Extraordinary claims about artificial structures or hidden civilizations require independent evidence.",
  "Explore published geophysical research, radar mapping and the history of Antarctic scientific exploration.",
  "antarctica"
);

addFile(
  115,
  "Blood Falls",
  "Antarctica",
  1911,
  "Documented",
  "A stream of red liquid appears to bleed from the edge of a glacier.",
  "Blood Falls was observed during early twentieth-century Antarctic exploration near Taylor Glacier.",
  "The unusual color initially encouraged various explanations.",
  "Iron-rich saline water emerging from beneath the glacier changes color through oxidation and related chemical processes.",
  "Compare early expedition descriptions with modern geochemical studies of the site.",
  "antarctica"
);

addFile(
  119,
  "The Piri Reis Map",
  "Antarctica",
  1513,
  "Disputed",
  "A sixteenth-century map has been presented as evidence that someone knew Antarctica before modern exploration.",
  "Ottoman admiral Piri Reis compiled his surviving world map fragment in 1513 using several earlier sources.",
  "Some interpreters claim its southern coastline depicts an ice-free Antarctic coast.",
  "The Antarctic interpretation is disputed. Historians and cartographic researchers have offered explanations involving distorted South American geography.",
  "Examine the original surviving map, its annotations and contemporary cartographic conventions.",
  "antarctica"
);

/* ------------------- APPLE ------------------- */

addFile(
  126,
  "Steve Jobs — The Founder",
  "Corporations",
  1976,
  "Documented",
  "A small computer company grew into one of the most influential corporations in modern history.",
  "Steve Jobs, Steve Wozniak and Ronald Wayne founded Apple in 1976.",
  "Jobs's leadership, design philosophy and public presentations became central to the company's identity.",
  "The company's founding and major product developments are extensively documented.",
  "Compare biographies, early company documents and first-person interviews with the founders.",
  "apple"
);

addFile(
  127,
  "Steve Jobs and Eastern Spirituality",
  "Corporations",
  1974,
  "Documented",
  "Before Apple became a technology giant, Steve Jobs explored spirituality and traveled through India.",
  "Jobs traveled to India in the 1970s and developed a longstanding interest in Zen Buddhism.",
  "Observers have connected his spiritual interests to simplicity, intuition and elements of his design philosophy.",
  "His interest in Eastern spirituality is documented. Specific claims that individual Apple products contain spiritual codes require separate evidence.",
  "Study interviews and biographical accounts while distinguishing personal beliefs from corporate design decisions.",
  "apple"
);

addFile(
  128,
  "Apple I — The $666.66 Mystery",
  "Corporations",
  1976,
  "Documented",
  "The first Apple computer carried a price that continues to attract attention decades later.",
  "The Apple I was sold in 1976 at a retail price of $666.66.",
  "The number has invited comparisons with the number of the beast in the Book of Revelation.",
  "Steve Wozniak has explained the pricing in terms of retail markup and his preference for repeating digits. The price is documented; an occult motive is not.",
  "Compare contemporary advertisements, wholesale pricing and Wozniak's own explanation.",
  "apple"
);

addFile(
  129,
  "Apple's Original Newton Logo",
  "Corporations",
  1976,
  "Documented",
  "Before the bitten apple, there was a much more elaborate image.",
  "Apple's first logo, designed by Ronald Wayne, depicted Isaac Newton seated beneath an apple tree.",
  "The illustration linked the company to discovery and the familiar story of Newton's inspiration.",
  "The historical image survives and provides direct evidence of Apple's original visual identity.",
  "Compare the Newton illustration with the simplified 1977 logo and consider how the meaning changed.",
  "apple"
);

addFile(
  132,
  "Apple and the Alan Turing Theory",
  "Corporations",
  1977,
  "Unverified",
  "Was Apple's famous logo a tribute to a pioneer of computer science?",
  "Alan Turing died in 1954. A partially eaten apple was found near him, contributing to later speculation about Apple's logo.",
  "The theory proposes that the bitten apple was intentionally chosen as a memorial.",
  "Logo designer Rob Janoff has rejected the Turing tribute interpretation. The visual coincidence does not establish the alleged origin.",
  "Compare the designer's interviews with the chronology of the theory's circulation.",
  "apple"
);

/* ------------------- OCCULT SYMBOLS ------------------- */

addFile(
  150,
  "The Number 666",
  "Symbolism",
  95,
  "Interpretation",
  "A number from an ancient religious text became one of the most recognizable symbols of evil in popular culture.",
  "Revelation 13:18 identifies a number associated with the beast. Most surviving traditions give 666, while some early witnesses give 616.",
  "Historical interpretations include numerical readings of names, particularly the emperor Nero, alongside theological and symbolic explanations.",
  "The textual variants and historical interpretations are documented. Modern appearances of repeated sixes do not automatically establish a connection.",
  "Compare manuscript traditions, historical context, numeral systems and modern cultural uses.",
  "symbols"
);

addFile(
  151,
  "The Pentagram",
  "Symbolism",
  -3000,
  "Interpretation",
  "A five-pointed figure has carried religious, mathematical and magical meanings across different civilizations.",
  "Five-pointed star forms appear in ancient cultures and later philosophical, religious and esoteric traditions.",
  "The upright and inverted pentagram have acquired different associations in different historical periods.",
  "The symbol predates modern Satanism. Its meaning depends on orientation, surrounding imagery, historical context and the group using it.",
  "Compare early geometric examples with medieval, ceremonial and modern religious uses.",
  "symbols"
);

addFile(
  152,
  "The Eye of Horus",
  "Symbolism",
  -2500,
  "Documented",
  "An ancient Egyptian eye became associated with protection, healing and restoration.",
  "The wedjat eye appears throughout ancient Egyptian material culture, including amulets and funerary objects.",
  "Modern interpretations frequently combine the Eye of Horus with the Eye of Ra and the Eye of Providence.",
  "These motifs have related visual features but distinct historical contexts. They should not automatically be treated as the same symbol.",
  "Study museum catalogues, original objects and their archaeological contexts.",
  "symbols"
);

addFile(
  153,
  "The Triskelion",
  "Symbolism",
  -500,
  "Interpretation",
  "Three forms rotate around a central point. The structure appears across several historical cultures.",
  "Threefold rotational motifs occur in ancient art, coinage and decorative patterns.",
  "Meanings associated with movement, cycles and triplicity vary across cultures and periods.",
  "Threefold symmetry is a geometric property, not proof that every modern circular logo descends from the same ancient symbol.",
  "Compare examples with known archaeological provenance against modern rotational designs.",
  "symbols"
);

addFile(
  154,
  "The Inverted Cross",
  "Symbolism",
  64,
  "Interpretation",
  "A symbol often associated with horror films has a much older Christian interpretation.",
  "Christian tradition associates the inverted cross with the martyrdom of Saint Peter.",
  "Modern uses also include anti-Christian imagery, horror aesthetics and deliberate religious provocation.",
  "Orientation alone cannot determine the beliefs of the person displaying a cross.",
  "Examine the specific historical, artistic and religious context in which the symbol appears.",
  "symbols"
);

addFile(
  155,
  "The Hexagram",
  "Symbolism",
  -500,
  "Interpretation",
  "Two overlapping triangles form a six-pointed star with a complex and culturally diverse history.",
  "Hexagonal star forms occur in historical decoration, religious contexts and esoteric traditions. The Star of David is a central modern Jewish symbol.",
  "Different cultures have used the same geometric construction for different purposes.",
  "A six-pointed star is not inherently evidence of a particular belief, political association or hidden organization.",
  "Identify the date, location and source of an example before assigning meaning to it.",
  "symbols"
);

addFile(
  156,
  "The Ankh",
  "Symbolism",
  -3000,
  "Documented",
  "A looped cross appears in the hands of ancient Egyptian deities.",
  "The ankh was an Egyptian hieroglyph and symbol associated with life.",
  "It has appeared in religious art, funerary objects, modern jewelry and contemporary popular culture.",
  "The ancient association with life is well established. Modern meanings vary depending on use.",
  "Explore original archaeological examples and museum descriptions before comparing modern adaptations.",
  "symbols"
);

addFile(
  157,
  "The Sigil of Baphomet",
  "Symbolism",
  1897,
  "Documented",
  "A goat's head within an inverted pentagram became a recognizable emblem of modern Satanic imagery.",
  "Late nineteenth-century occult illustrations helped establish the combination of a goat head, inverted pentagram and surrounding lettering.",
  "The symbol later became associated with the Church of Satan and modern cultural representations of Satanism.",
  "The complete emblem has a specific historical context. Any isolated star, horn or animal figure should not automatically be identified as the same emblem.",
  "Compare complete historical illustrations with later adaptations, distinguishing the emblem from earlier depictions of Baphomet.",
  "symbols"
);

/* ============================================================
   REGISTER NEW FILES
   ============================================================ */

for (const file of additions) {
  if (!files.some(existing => existing.id === file.id)) {
    files.push(file);
  }
}

const freshCategories = [
  "Investigations",
  "Trafficking",
  "Corporations",
  "Antarctica"
];

if (
  typeof categories !== "undefined" &&
  Array.isArray(categories) &&
  categories.every(item => typeof item === "string")
) {
  for (const category of freshCategories) {
    if (!categories.includes(category)) {
      categories.push(category);
    }
  }
}

/* ============================================================
   RESEARCH CONNECTIONS
   ============================================================ */

const edges = [

  [26,27,"Examine the documented financial history."],
  [26,28,"A documented association and related criminal proceedings."],
  [26,29,"A property owned by Epstein."],
  [26,32,"The investigation that led to the Florida prosecution."],
  [26,34,"The later federal criminal case."],
  [26,35,"The circumstances of Epstein's death in custody."],
  [26,37,"Travel records associated with Epstein's aircraft."],
  [26,38,"Contact directories require contextual interpretation."],
  [26,46,"Publicly released records and court materials."],

  [28,39,"Civil litigation and subsequently unsealed documents."],
  [28,49,"A documented case involving sex trafficking."],
  [29,37,"Compare geographical and travel records without assuming destinations."],
  [32,33,"The investigation and its controversial resolution."],
  [33,34,"Compare state and federal proceedings."],
  [34,35,"The federal prosecution ended after Epstein's death."],
  [35,36,"Documented custodial and surveillance failures."],
  [37,39,"Flight records may appear as litigation exhibits."],
  [37,46,"Public document collections can include travel records."],
  [38,46,"Distinguish directories from verified findings."],
  [39,46,"Compare release dates, dockets and document provenance."],

  [42,43,"Related unverified theories requiring independent evidence."],
  [26,42,"Examine intelligence allegations separately from confirmed facts."],
  [26,43,"Investigate the distinction between surveillance and proven blackmail."],

  [49,51,"Understanding manipulation and vulnerability."],
  [49,54,"Forced labor is one form of exploitation."],
  [49,57,"A prosecuted case involving coercive exploitation."],
  [49,61,"Understand the difference between statistical categories."],
  [49,64,"Recognizing and responding to potential exploitation."],
  [51,57,"Coercive organizational dynamics."],

  [65,126,"The company's founding history."],
  [65,127,"The founder's personal spiritual interests."],
  [65,128,"Documented pricing and disputed numerical interpretations."],
  [65,129,"The company's previous historical visual identity."],
  [65,132,"An alternative logo-origin theory."],
  [65,150,"Compare numerical interpretations with the original pricing history."],

  [66,65,"Compare two corporate branding myths."],
  [67,68,"Two Google products using distinct geometric identities."],
  [67,11,"A comparison of triangular forms, not evidence of shared origins."],
  [68,150,"Examine the alleged hidden number against its historical meaning."],
  [68,153,"A visual comparison involving threefold symmetry."],
  [69,65,"Corporate design history versus hidden-message theories."],
  [70,13,"Facebook's wider visual identity and the D8 hoodie incident."],
  [70,16,"The transition from Facebook to Meta branding."],
  [70,14,"Explore the company's origins and related online theories."],

  [72,74,"Two brands with acknowledged mythological iconography."],
  [73,74,"Direct use of classical mythology in commercial branding."],
  [82,150,"Investigate a numerical interpretation and its limitations."],
  [84,150,"A comparison involving selectively traced shapes."],
  [97,11,"Shared eye imagery with different design histories."],
  [97,152,"Compare the visual language of eyes across cultures."],

  [101,102,"The international legal framework for Antarctica."],
  [101,104,"A documented United States naval expedition."],
  [101,107,"Historical German exploration of Antarctica."],
  [101,112,"Natural geographical formations and their interpretations."],
  [101,113,"A documented subglacial discovery."],
  [101,115,"A remarkable natural phenomenon."],
  [101,119,"Historical cartography and disputed geographical claims."],

  [104,105,"Admiral Byrd's involvement in polar exploration."],
  [104,109,"Later legends attached to a documented operation."],
  [105,106,"Distinguish authenticated records from an alleged diary."],
  [106,110,"A narrative connected to Hollow Earth speculation."],
  [107,109,"An actual expedition later linked to an unsupported base theory."],
  [112,119,"Compare different claims concerning ancient Antarctica."],
  [113,115,"Two examples of Antarctic subglacial science."],

  [128,150,"The documented Apple I price and a religious interpretation."],

  [150,151,"Symbols frequently grouped in modern popular culture."],
  [151,157,"A pentagram is a component of the later emblem."],
  [152,11,"Compare Egyptian and Christian eye iconography."],
  [152,156,"Ancient Egyptian symbols with different functions."],
  [151,155,"Two distinct geometric star constructions."],
  [154,157,"Different symbols often grouped together in modern media."],

  [12,153,"Ancient motifs associated with cycles and movement."],
  [12,156,"Historical Egyptian visual traditions."]

];

for (const edge of edges) {
  const [a,b] = edge;

  const hasA = files.some(f => f.id === a);
  const hasB = files.some(f => f.id === b);

  const exists = connections.some(c =>
    (c[0] === a && c[1] === b) ||
    (c[0] === b && c[1] === a)
  );

  if (hasA && hasB && !exists) {
    connections.push(edge);
  }
}

/* ============================================================
   VAULT DATABASE
   ============================================================ */

const vaultSources = [
  {
    id:"SRC-001",
    title:"DOJ Epstein Library",
    type:"Source directory",
    source:"Department of Justice",
    year:null,
    url:"https://www.justice.gov/epstein",
    text:"Official starting point for Department of Justice releases relating to Jeffrey Epstein. Follow the host's access conditions and notices. This entry indexes the source description, not the contents of every linked file."
  },
  {
    id:"SRC-002",
    title:"FBI Vault — Jeffrey Epstein",
    type:"Source directory",
    source:"FBI",
    year:null,
    url:"https://vault.fbi.gov/jeffrey-epstein",
    text:"FBI public records collection associated with Jeffrey Epstein. Consult the original released records and their redactions."
  },
  {
    id:"SRC-003",
    title:"Federal Court Records",
    type:"Court directory",
    source:"CourtListener",
    year:null,
    url:"https://www.courtlistener.com/",
    text:"Search federal dockets, opinions and available RECAP documents. Research relevant civil litigation and federal criminal proceedings."
  },
  {
    id:"SRC-004",
    title:"PACER Federal Court System",
    type:"Court directory",
    source:"Federal Courts",
    year:null,
    url:"https://pacer.uscourts.gov/",
    text:"Official electronic federal court record system. Registration and fees may apply. Verify dockets and filing identifiers."
  },
  {
    id:"SRC-005",
    title:"DOJ Inspector General — Custody of Jeffrey Epstein",
    type:"Government report",
    source:"DOJ Inspector General",
    year:2023,
    url:"https://oig.justice.gov/sites/default/files/reports/23-085.pdf",
    text:"Report 23-085 concerns the Federal Bureau of Prisons' custody, care and supervision of Jeffrey Epstein at the Metropolitan Correctional Center in New York. Investigates staffing, inmate checks, surveillance equipment and institutional failures. This is an editorial summary, not the full report text."
  },
  {
    id:"SRC-006",
    title:"Southern District of New York",
    type:"Prosecution directory",
    source:"Department of Justice",
    year:null,
    url:"https://www.justice.gov/usao-sdny",
    text:"Official federal prosecution office with announcements and materials relevant to the Epstein and Ghislaine Maxwell proceedings. Search the original site for case-specific releases."
  },
  {
    id:"SRC-007",
    title:"House Committee on Oversight",
    type:"Congressional directory",
    source:"Congress",
    year:null,
    url:"https://oversight.house.gov/",
    text:"Congressional committee website. Consult relevant official releases, correspondence, hearings and records directly."
  }
];

let imported = [];

let vaultSaved = getStore("occultum_vault_saved",[]);
let vaultNotes = getStore("occultum_vault_notes",{});

if (!Array.isArray(vaultSaved)) vaultSaved = [];
if (!vaultNotes || typeof vaultNotes !== "object") vaultNotes = {};

function allVaultRecords() {
  return [...vaultSources,...imported];
}

let statusTimer;

function flash(message) {
  let el = byId("ovFlash");

  if (!el) {
    el = create("div");
    el.id = "ovFlash";

    Object.assign(el.style,{
      position:"fixed",
      bottom:"35px",
      left:"50%",
      transform:"translateX(-50%)",
      background:"#25231d",
      color:"#eee2c9",
      border:"1px solid #c9a86b66",
      padding:"12px 17px",
      borderRadius:"8px",
      fontSize:"12px",
      zIndex:"1000000",
      maxWidth:"90%",
      textAlign:"center",
      lineHeight:"1.6"
    });
  }

  if (dialog.open) {
    dialog.appendChild(el);
  } else {
    document.body.appendChild(el);
  }

  el.textContent = message;
  el.hidden = false;

  clearTimeout(statusTimer);

  statusTimer = setTimeout(() => {
    el.hidden = true;
  },2800);
}

/* ============================================================
   EXPANSION WINDOW
   ============================================================ */

const dialog = document.createElement("dialog");
dialog.id = "ovDialog";

dialog.innerHTML = `
  <div class="ovShell">
    <header class="ovTop">
      <div>
        <h2 class="ovTopTitle" id="ovWindowTitle">
          OCCULTUM
        </h2>
        <div class="ovVersion">
          BLACK ARCHIVE / 2.0
        </div>
      </div>

      <button type="button"
        class="ovBtn"
        id="ovClose">
        ✕ CLOSE
      </button>
    </header>

    <div class="ovBody" id="ovWindowScroll">
      <div class="ovInner" id="ovWindowBody"></div>
    </div>
  </div>
`;

document.body.appendChild(dialog);

const content = byId("ovWindowBody");

let cleanup = null;
let oldOverflow = "";

function clearWindow() {
  if (cleanup) {
    cleanup();
    cleanup = null;
  }

  content.replaceChildren();
}

function showWindow(title, ice = false) {
  clearWindow();

  byId("ovWindowTitle").textContent = title;
  dialog.classList.toggle("ovIce",ice);

  if (!dialog.open) {
    oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
  }

  byId("ovWindowScroll").scrollTop = 0;
}

function closeWindow() {
  if (dialog.open) dialog.close();

  clearWindow();

  document.body.style.overflow = oldOverflow;
}

byId("ovClose").onclick = closeWindow;

dialog.addEventListener("cancel", event => {
  event.preventDefault();
  closeWindow();
});

function launchFile(id) {
  closeWindow();

  requestAnimationFrame(() => {
    openFile(id);
  });
}

function intro(kicker,title,text) {
  const box = create("div","ovCommand");

  box.append(
    create("div","ovKicker",kicker),
    create("h2","ovHeading",title),
    create("p","ovDescription",text)
  );

  content.appendChild(box);
}

function notice(text, warning = false) {
  return create(
    "div",
    warning ? "ovNotice ovWarning" : "ovNotice",
    text
  );
}

function externalLink(label,url) {
  const a = create("a","ovBtn",label);
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

/* ============================================================
   HOMEPAGE
   ============================================================ */

const dashboard = create("section");
dashboard.id = "ovDashboard";

const archive = byId("archivePage");

if (!archive) return;

const modeBar = byId("occModeBar");

if (modeBar && modeBar.parentElement === archive) {
  modeBar.after(dashboard);
} else {
  archive.prepend(dashboard);
}

const command = create("div","ovCommand");

command.innerHTML = `
  <div class="ovKicker">
    OCCULTUM / INTELLIGENCE SYSTEM 2.0
  </div>

  <h2 class="ovHeading">
    The Black Vault
  </h2>

  <p class="ovDescription">
    Follow the evidence. Examine the symbols.
    Discover the connections.
  </p>
`;

const dashboardActions = create("div","ovActions");

dashboardActions.append(
  makeButton(
    "◈ START INVESTIGATION",
    () => {
      const pool = additions.filter(f =>
        f.id !== 64
      );

      const random = pool[
        Math.floor(Math.random()*pool.length)
      ];

      openFile(random.id);
    },
    "ovBtn ovPrimary"
  ),
  makeButton(
    "⌕ SEARCH FILES",
    () => showCollection("All investigations", files)
  )
);

command.appendChild(dashboardActions);

const dashboardStats = create("div","ovStats");

function addStat(value,label) {
  const stat = create("div","ovStat");

  stat.append(
    create("strong","",String(value)),
    create("span","",label)
  );

  dashboardStats.appendChild(stat);
}

addStat(files.length,"FILES");
addStat(connections.length,"CONNECTIONS");
addStat(vaultSources.length,"VAULT REFERENCES");

command.appendChild(dashboardStats);
dashboard.appendChild(command);

const modules = create("div","ovModules");

function moduleCard(icon,title,description,tone,color,callback) {
  const card = makeButton("",
    callback,
    "ovModule"
  );

  card.dataset.tone = tone;
  card.style.setProperty("--accent",color);

  card.append(
    create("span","ovIcon",icon),
    create("strong","",title),
    create("small","",description),
    create("span","ovArrow","↗")
  );

  modules.appendChild(card);
}

moduleCard(
  "▣",
  "The Vault",
  "Public records and document investigation.",
  "red",
  "#bd6d67",
  openVault
);

moduleCard(
  "☉",
  "The Codex",
  "Compare symbols, geometry and hidden meanings.",
  "purple",
  "#c8aedf",
  openCodex
);

moduleCard(
  "❄",
  "Antarctica",
  "Expeditions, ancient maps and frozen mysteries.",
  "ice",
  "#8abace",
  openAntarctica
);

moduleCard(
  "◈",
  "Epstein",
  "Investigations, court records and chronology.",
  "red",
  "#bd6d67",
  openEpstein
);

moduleCard(
  "△",
  "Corporations",
  "Apple, Google, Coca-Cola and corporate symbolism.",
  "gold",
  "#c9a86b",
  () => showCollection(
    "Corporate Investigations",
    files.filter(f =>
      f.category === "Corporations" ||
      [13,14,15,16].includes(f.id)
    )
  )
);

moduleCard(
  "◎",
  "Trafficking",
  "Documented cases, exploitation and safeguarding.",
  "red",
  "#bd6d67",
  () => showCollection(
    "Human Trafficking",
    files.filter(f => f.category === "Trafficking")
  )
);

moduleCard(
  "♜",
  "The Bloodlines",
  "Dynasties, wealth and historical influence.",
  "gold",
  "#c9a86b",
  () => showCollection(
    "The Bloodlines",
    files.filter(f => f.category === "Dynasties")
  )
);

moduleCard(
  "◇",
  "Secret Societies",
  "Orders, rituals and historical organizations.",
  "purple",
  "#c8aedf",
  () => showCollection(
    "Secret Societies",
    files.filter(f => f.category === "Orders")
  )
);

moduleCard(
  "☥",
  "Ancient Symbols",
  "Egyptian, religious and esoteric iconography.",
  "gold",
  "#c9a86b",
  () => showCollection(
    "Ancient Symbols",
    files.filter(f => f.category === "Symbolism")
  )
);

dashboard.appendChild(modules);

/* ============================================================
   COLLECTION BROWSER
   ============================================================ */

function showCollection(title,items,ice = false) {
  showWindow(title,ice);

  intro(
    "RESEARCH DIRECTORY",
    title,
    `${items.length} investigation files available.`
  );

  const search = create("input","ovInput");
  search.type = "search";
  search.placeholder = "Search this collection…";
  search.setAttribute("aria-label","Search this collection");

  const panel = create("div","ovPanel");
  panel.style.marginTop = "15px";
  panel.appendChild(search);
  content.appendChild(panel);

  const list = create("div");
  content.appendChild(list);

  function draw() {
    list.replaceChildren();

    const q = search.value.toLowerCase().trim();

    const matches = items.filter(f =>
      [
        f.title,
        f.category,
        f.summary,
        f.history,
        f.investigation,
        f.evidence,
        f.research,
        f.status
      ].join(" ").toLowerCase().includes(q)
    );

    if (!matches.length) {
      list.appendChild(
        create("div","ovEmpty","No matching investigations.")
      );
      return;
    }

    for (const file of matches) {
      list.appendChild(investigationCard(file));
    }
  }

  search.addEventListener("input",draw);
  draw();
}

function investigationCard(file) {
  const card = create("article","ovResult");

  card.appendChild(
    create(
      "div",
      "ovMeta",
      `FILE ${formatID(file.id)} / ${file.category.toUpperCase()}`
    )
  );

  card.appendChild(
    create("h3","",file.title)
  );

  const status = create(
    "span",
    file.status === "Documented"
      ? "ovBadge ovVerified"
      : "ovBadge ovTheory",
    file.status
  );

  card.appendChild(status);

  card.appendChild(
    create("p","",file.summary)
  );

  const actions = create("div","ovActions");

  actions.appendChild(
    makeButton(
      "INVESTIGATE →",
      () => launchFile(file.id),
      "ovBtn ovPrimary"
    )
  );

  card.appendChild(actions);

  return card;
}

/* ============================================================
   EPSTEIN TIMELINE
   ============================================================ */

function openEpstein() {
  showWindow("Epstein Investigations");

  intro(
    "SPECIAL COLLECTION / 026",
    "The Epstein Archive",
    "Follow the documented chronology, examine original sources and distinguish findings from allegations."
  );

  content.appendChild(
    notice(
      "This section discusses sexual abuse and trafficking in a non-graphic research context. A person's appearance in a record does not establish misconduct.",
      true
    )
  );

  const actions = create("div","ovActions");

  actions.append(
    makeButton(
      "OPEN THE VAULT",
      openVault,
      "ovBtn ovPrimary"
    ),
    makeButton(
      "ALL CASE FILES",
      () => showCollection(
        "Epstein Investigations",
        files.filter(f => f.id >= 26 && f.id <= 48)
      )
    )
  );

  content.appendChild(actions);

  content.appendChild(
    create("h3","ovSection","The Chronology")
  );

  const timeline = create("div","ovTimeline");

  const events = [
    ["1953","Jeffrey Epstein is born in Brooklyn.",26],
    ["1970s","Teaching and early financial career.",27],
    ["1998","Acquisition of Little Saint James.",29],
    ["2005","Palm Beach police investigation begins.",32],
    ["2007","Federal non-prosecution agreement.",33],
    ["2008","Florida guilty plea.",33],
    ["2019 · JUL","New federal arrest and indictment.",34],
    ["2019 · AUG","Death in federal custody.",35],
    ["2021","Ghislaine Maxwell is convicted.",28],
    ["2022","Maxwell is sentenced to 20 years.",28],
    ["2023","DOJ Inspector General publishes custody report.",36],
    ["2024","Additional civil litigation records unsealed.",39]
  ];

  for (const [date,text,id] of events) {
    const entry = create("div","ovTimeEntry");

    entry.append(
      create("strong","",date),
      create("p","",text),
      makeButton(
        `FILE ${formatID(id)} ↗`,
        () => launchFile(id)
      )
    );

    timeline.appendChild(entry);
  }

  content.appendChild(timeline);

  content.appendChild(
    create("h3","ovSection","Further Investigations")
  );

  [37,38,42,43,46].forEach(id => {
    const f = files.find(item => item.id === id);
    if (f) content.appendChild(investigationCard(f));
  });
}

/* ============================================================
   ANTARCTICA
   ============================================================ */

function openAntarctica() {
  showWindow("Antarctica",true);

  intro(
    "90° SOUTH / POLAR ARCHIVE",
    "The Frozen Frontier",
    "Beyond the southern ocean lies a landscape of buried mountains, isolated lakes and extraordinary expeditions."
  );

  content.appendChild(
    notice(
      "Explore verified scientific discoveries alongside legends and disputed interpretations. Each investigation identifies its evidence level."
    )
  );

  const actions = create("div","ovActions");

  actions.append(
    makeButton(
      "BEGIN EXPEDITION",
      () => launchFile(104),
      "ovBtn ovPrimary"
    ),
    makeButton(
      "ALL POLAR FILES",
      () => showCollection(
        "Antarctica",
        files.filter(f => f.category === "Antarctica"),
        true
      )
    )
  );

  content.appendChild(actions);

  const groups = [
    {
      title:"I. The Expeditions",
      ids:[101,104,105,107]
    },
    {
      title:"II. The Unexplained",
      ids:[106,109,110,119]
    },
    {
      title:"III. Beneath the Ice",
      ids:[112,113,115]
    },
    {
      title:"IV. The Treaty",
      ids:[102]
    }
  ];

  for (const group of groups) {
    content.appendChild(
      create("h3","ovSection",group.title)
    );

    group.ids.forEach(id => {
      const file = files.find(f => f.id === id);
      if (file) content.appendChild(investigationCard(file));
    });
  }
}

/* ============================================================
   VAULT SEARCH ENGINE
   ============================================================ */

function parseSearch(value) {
  const tokens = value.match(/"[^"]*"|\S+/g) || [];

  const positive = [];
  const negative = [];

  let exclude = false;

  for (let token of tokens) {
    if (token.toUpperCase() === "AND") continue;

    if (token.toUpperCase() === "NOT") {
      exclude = true;
      continue;
    }

    token = token.replace(/^"|"$/g,"").trim().toLowerCase();

    if (!token) continue;

    if (exclude) {
      negative.push(token);
      exclude = false;
    } else {
      positive.push(token);
    }
  }

  return {positive,negative};
}

function highlighted(text,terms) {
  const fragment = document.createDocumentFragment();

  const usable = [...new Set(terms.filter(Boolean))]
    .sort((a,b) => b.length-a.length)
    .slice(0,20);

  if (!usable.length) {
    fragment.append(document.createTextNode(text));
    return fragment;
  }

  const escaped = usable.map(term =>
    term.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")
  );

  const pattern = new RegExp(
    "(" + escaped.join("|") + ")",
    "gi"
  );

  let cursor = 0;

  for (const match of text.matchAll(pattern)) {
    fragment.append(
      document.createTextNode(
        text.slice(cursor,match.index)
      )
    );

    fragment.append(
      create("mark","ovHighlight",match[0])
    );

    cursor = match.index + match[0].length;
  }

  fragment.append(
    document.createTextNode(text.slice(cursor))
  );

  return fragment;
}

function getSnippet(record,terms) {
  const text = record.text || "";
  const lower = text.toLowerCase();

  const positions = terms
    .map(t => lower.indexOf(t))
    .filter(i => i !== -1);

  const start = positions.length
    ? Math.max(0,Math.min(...positions)-100)
    : 0;

  const end = Math.min(text.length,start+380);

  return (
    (start > 0 ? "… " : "") +
    text.slice(start,end) +
    (end < text.length ? " …" : "")
  );
}

function vaultBookmark(record) {
  const exists = vaultSaved.includes(record.id);

  if (exists) {
    vaultSaved = vaultSaved.filter(id => id !== record.id);
  } else {
    vaultSaved.push(record.id);
  }

  const ok = setStore("occultum_vault_saved",vaultSaved);

  flash(
    ok
      ? exists ? "Bookmark removed" : "Record bookmarked"
      : "Storage unavailable"
  );
}

function openVault() {
  showWindow("The Vault");

  intro(
    "DOCUMENT INTELLIGENCE / LOCAL ENGINE",
    "The Vault",
    "Search curated public-source descriptions and research documents that you import locally."
  );

  content.appendChild(
    notice(
      `${vaultSources.length} reference entries • ${imported.length} imported text records. Official linked collections have not been fully indexed.`
    )
  );

  content.appendChild(
    notice(
      "Reference entries are editorial descriptions, not verbatim document extracts. A name appearing in a document does not establish wrongdoing. Preserve redactions and do not import private victim information or explicit abuse material.",
      true
    )
  );

  const panel = create("div","ovPanel");

  panel.innerHTML = `
    <div class="ovKicker">SEARCH ENGINE</div>

    <label class="ovField">
      <span>Keywords or exact phrases</span>

      <input
        class="ovInput"
        id="ovVaultQuery"
        type="search"
        maxlength="300"
        placeholder='Example: "Jeffrey Epstein"'
      >
    </label>

    <div class="ovSmall">
      Supports quoted phrases, AND and NOT.
    </div>

    <div class="ovGrid">

      <label class="ovField">
        <span>Record type</span>
        <select class="ovSelect" id="ovVaultType">
          <option value="">All types</option>
        </select>
      </label>

      <label class="ovField">
        <span>Source</span>
        <select class="ovSelect" id="ovVaultSource">
          <option value="">All sources</option>
        </select>
      </label>

    </div>

    <div class="ovGrid">

      <label class="ovField">
        <span>From year</span>
        <input class="ovInput"
          id="ovVaultFrom"
          type="number"
          min="1800"
          max="2100"
          placeholder="1990">
      </label>

      <label class="ovField">
        <span>Until year</span>
        <input class="ovInput"
          id="ovVaultUntil"
          type="number"
          min="1800"
          max="2100"
          placeholder="2026">
      </label>

    </div>

    <label class="ovSwitch">
      <input type="checkbox" id="ovVaultBookmarks">
      Bookmarked records only
    </label>

    <div class="ovActions">
      <button class="ovBtn ovPrimary"
        id="ovRunSearch">
        SEARCH
      </button>

      <button class="ovBtn"
        id="ovClearSearch">
        RESET
      </button>

      <button class="ovBtn"
        id="ovResearchImport">
        IMPORT TXT
      </button>

      <button class="ovBtn"
        id="ovResearchExport">
        EXPORT RESULTS
      </button>
    </div>

    <input
      type="file"
      accept=".txt,text/plain"
      id="ovLocalFile"
      hidden
    >

    <div class="ovSmall">
      TXT imports remain in memory for this browsing session.
      They are not uploaded to a server.
      Date filters exclude references without a known year.
    </div>
  `;

  content.appendChild(panel);

  const examples = create("div","ovActions");

  [
    "Maxwell",
    "\"Jeffrey Epstein\"",
    "surveillance",
    "court AND records",
    "custody",
    "FBI"
  ].forEach(q => {
    examples.appendChild(
      makeButton(q,() => {
        byId("ovVaultQuery").value = q;
        runSearch();
      })
    );
  });

  content.appendChild(examples);

  const count = create("div","ovMeta");
  const list = create("div");

  content.append(count,list);

  const query = byId("ovVaultQuery");
  const type = byId("ovVaultType");
  const source = byId("ovVaultSource");
  const from = byId("ovVaultFrom");
  const until = byId("ovVaultUntil");
  const bookmarked = byId("ovVaultBookmarks");

  let matches = [];
  let currentTerms = [];

  function populateFilters() {
    const records = allVaultRecords();

    for (const key of ["type","source"]) {
      const select = key === "type" ? type : source;

      const old = select.value;

      while (select.options.length > 1) {
        select.remove(1);
      }

      const values = [
        ...new Set(records.map(r => r[key]))
      ].sort();

      for (const value of values) {
        const option = create("option","",value);
        option.value = value;
        select.appendChild(option);
      }

      select.value = old;
    }
  }

  function runSearch() {
    list.replaceChildren();

    const {positive,negative} = parseSearch(query.value);
    currentTerms = positive;

    const a = from.value ? Number(from.value) : null;
    const b = until.value ? Number(until.value) : null;

    matches = allVaultRecords().filter(record => {
      if (type.value && record.type !== type.value) {
        return false;
      }

      if (source.value && record.source !== source.value) {
        return false;
      }

      if (bookmarked.checked &&
          !vaultSaved.includes(record.id)) {
        return false;
      }

      if ((a !== null || b !== null) &&
          record.year === null) {
        return false;
      }

      if (a !== null && record.year < a) return false;
      if (b !== null && record.year > b) return false;

      const text = [
        record.title,
        record.text,
        record.source,
        record.type,
        record.id,
        record.year || ""
      ].join(" ").toLowerCase();

      return (
        positive.every(t => text.includes(t)) &&
        negative.every(t => !text.includes(t))
      );
    });

    count.textContent =
      `${matches.length} MATCHING RECORDS / ` +
      `${allVaultRecords().length} SEARCHABLE ENTRIES`;

    if (!matches.length) {
      list.appendChild(
        create(
          "div",
          "ovEmpty",
          "No matching records in the current index. This is not evidence that the wider public collections contain no matches."
        )
      );
      return;
    }

    for (const record of matches) {
      const box = create("article","ovResult");

      box.appendChild(
        create(
          "div",
          "ovMeta",
          `${record.id} / ${record.source}`
        )
      );

      const title = create("h3");
      title.append(
        highlighted(record.title,positive)
      );

      box.appendChild(title);

      box.append(
        create("span","ovBadge",record.type),
        create(
          "span",
          "ovBadge",
          record.year || "Year unspecified"
        )
      );

      const excerpt = create("p");

      excerpt.append(
        highlighted(
          getSnippet(record,positive),
          positive
        )
      );

      box.appendChild(excerpt);

      const actions = create("div","ovActions");

      actions.appendChild(
        makeButton(
          "VIEW RECORD",
          () => viewRecord(record,currentTerms),
          "ovBtn ovPrimary"
        )
      );

      if (record.url) {
        actions.appendChild(
          externalLink(
            "ORIGINAL SOURCE ↗",
            record.url
          )
        );
      }

      actions.appendChild(
        makeButton(
          vaultSaved.includes(record.id)
            ? "★ SAVED"
            : "☆ SAVE",
          () => {
            vaultBookmark(record);
            runSearch();
          }
        )
      );

      box.appendChild(actions);
      list.appendChild(box);
    }
  }

  byId("ovRunSearch").onclick = runSearch;

  query.addEventListener("input",runSearch);
  type.onchange = runSearch;
  source.onchange = runSearch;
  from.onchange = runSearch;
  until.onchange = runSearch;
  bookmarked.onchange = runSearch;

  byId("ovClearSearch").onclick = () => {
    query.value = "";
    type.value = "";
    source.value = "";
    from.value = "";
    until.value = "";
    bookmarked.checked = false;
    runSearch();
  };

  const fileInput = byId("ovLocalFile");

  byId("ovResearchImport").onclick = () => {
    fileInput.click();
  };

  fileInput.onchange = async () => {
    const file = fileInput.files[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".txt")) {
      flash("Please select a plain TXT document.");
      return;
    }

    if (file.size > 750000) {
      flash("Please use a text file smaller than 750 KB.");
      return;
    }

    if (imported.length >= 20) {
      flash("Session import limit reached.");
      return;
    }

    try {
      const text = await file.text();

      if (!text.trim()) {
        flash("This text file is empty.");
        return;
      }

      if (imported.some(r => r.text === text)) {
        flash("This document has already been imported.");
        return;
      }

      const yearMatch = file.name.match(/\b(19|20)\d{2}\b/);

      const year = yearMatch
        ? Number(yearMatch[0])
        : null;

      const id = "LOCAL-" +
        Date.now().toString(36).toUpperCase();

      imported.push({
        id,
        title:file.name,
        type:"Imported text",
        source:"Local research",
        year,
        text,
        url:null
      });

      if (!fileInput.isConnected) return;

      fileInput.value = "";

      populateFilters();

      query.value = "";
      source.value = "Local research";
      type.value = "";
      from.value = "";
      until.value = "";
      bookmarked.checked = false;

      runSearch();

      flash("Research text imported locally.");
    } catch {
      flash("Unable to read this document.");
    }
  };

  byId("ovResearchExport").onclick = () => {
    const output = {
      exported:new Date().toISOString(),
      query:query.value,
      indexedEntries:allVaultRecords().length,
      results:matches.map(r => ({
        id:r.id,
        title:r.title,
        type:r.type,
        source:r.source,
        year:r.year,
        url:r.url,
        notes:vaultNotes[r.id] || ""
      }))
    };

    const blob = new Blob(
      [JSON.stringify(output,null,2)],
      {type:"application/json"}
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "occultum-vault-research.json";

    document.body.appendChild(a);
    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(url),3000);
  };

  populateFilters();
  runSearch();
}

function viewRecord(record,terms = []) {
  showWindow("Document Record");

  content.appendChild(
    makeButton("← BACK TO VAULT",openVault)
  );

  const box = create("article","ovResult");

  box.append(
    create(
      "div",
      "ovMeta",
      `${record.id} / ${record.source}`
    ),
    create("h3","",record.title),
    create("span","ovBadge",record.type),
    create(
      "span",
      "ovBadge",
      record.year || "Year unspecified"
    )
  );

  if (record.url) {
    box.appendChild(
      notice(
        "This record contains an editorial source description. Open the original source to examine the complete published material."
      )
    );
  } else {
    box.appendChild(
      notice(
        "This is locally imported text. Its provenance and accuracy have not been independently verified."
      )
    );
  }

  const text = create("div","ovDocumentText");

  const pageSize = 12000;
  const pages = Math.max(
    1,
    Math.ceil(record.text.length/pageSize)
  );

  let page = 0;

  const controls = create("div","ovActions");
  const position = create("div","ovSmall");

  function drawPage() {
    text.replaceChildren();

    const part = record.text.slice(
      page*pageSize,
      (page+1)*pageSize
    );

    text.append(highlighted(part,terms));

    position.textContent =
      pages > 1
        ? `Text segment ${page+1} of ${pages} — not original document pagination.`
        : "";
  }

  if (pages > 1) {
    controls.append(
      makeButton("← PREVIOUS",() => {
        page = Math.max(0,page-1);
        drawPage();
      }),
      makeButton("NEXT →",() => {
        page = Math.min(pages-1,page+1);
        drawPage();
      })
    );
  }

  drawPage();

  box.append(position,text,controls);

  const actions = create("div","ovActions");

  if (record.url) {
    actions.appendChild(
      externalLink(
        "OPEN OFFICIAL SOURCE ↗",
        record.url
      )
    );
  }

  actions.appendChild(
    makeButton(
      "☆ TOGGLE BOOKMARK",
      () => vaultBookmark(record)
    )
  );

  box.appendChild(actions);

  box.appendChild(
    create("h3","","Research Notes")
  );

  const notes = create("textarea","ovText");

  notes.placeholder =
    "Write your observations and source references…";

  notes.value = vaultNotes[record.id] || "";
  notes.maxLength = 20000;

  box.appendChild(notes);

  const saveAction = create("div","ovActions");

  saveAction.appendChild(
    makeButton(
      "SAVE NOTES",
      () => {
        vaultNotes[record.id] = notes.value;

        flash(
          setStore("occultum_vault_notes",vaultNotes)
            ? "Notes saved on this device."
            : "Unable to save notes."
        );
      },
      "ovBtn ovPrimary"
    )
  );

  box.appendChild(saveAction);

  box.appendChild(
    create(
      "div",
      "ovSmall",
      "Notes and bookmark identifiers are stored in this browser. Imported source text is session-only. Avoid entering sensitive personal information."
    )
  );

  content.appendChild(box);
}

/* ============================================================
   THE CODEX
   ============================================================ */

const symbols = [
  {
    id:"triangle",
    name:"Triangle",
    description:"A fundamental geometric structure used in many unrelated cultures, modern playback icons, religious art and alchemical diagrams."
  },
  {
    id:"eye",
    name:"Eye in Triangle",
    description:"A simplified geometric reference to eye-and-triangle imagery. Historical versions of the Eye of Providence have particular religious and artistic contexts.",
    file:11
  },
  {
    id:"pentagram",
    name:"Pentagram",
    description:"A five-pointed geometric figure with ancient, philosophical, religious and esoteric histories.",
    file:151
  },
  {
    id:"inverted",
    name:"Inverted Pentagram",
    description:"An inverted five-pointed figure. Its interpretation depends on period, surrounding imagery and context.",
    file:151
  },
  {
    id:"hexagram",
    name:"Hexagram",
    description:"A six-pointed star constructed from overlapping triangles. It occurs in multiple historical and religious contexts.",
    file:155
  },
  {
    id:"ankh",
    name:"Egyptian Ankh",
    description:"A simplified reference to the ancient Egyptian symbol associated with life.",
    file:156
  },
  {
    id:"triple",
    name:"Threefold Spiral",
    description:"A rotational threefold motif. Compare geometry without assuming shared historical origin.",
    file:153
  },
  {
    id:"infinity",
    name:"Infinity",
    description:"The mathematical infinity symbol was introduced by John Wallis in 1655. Similar loop forms appear in many other settings.",
    file:16
  },
  {
    id:"vesica",
    name:"Vesica Piscis",
    description:"A lens-shaped intersection created by two equal circles. Used in geometrical construction, architecture and religious imagery."
  },
  {
    id:"flower",
    name:"Flower of Life",
    description:"An overlapping-circle pattern associated with decorative geometry and modern sacred geometry interpretations."
  },
  {
    id:"seed",
    name:"Seed of Life",
    description:"A pattern formed by seven overlapping circles arranged in hexagonal symmetry."
  },
  {
    id:"sun",
    name:"Solar Wheel",
    description:"A circular motif with radial divisions. Solar interpretations depend on the historical object and its archaeological context."
  },
  {
    id:"cross",
    name:"Latin Cross",
    description:"A cross form associated especially with Christian history and its many artistic traditions."
  },
  {
    id:"reversecross",
    name:"Inverted Cross",
    description:"Associated with Saint Peter in Christian tradition and used differently in some modern imagery.",
    file:154
  },
  {
    id:"fire",
    name:"Alchemy — Fire",
    description:"The upward-pointing triangle conventionally represents fire in Western alchemical symbolism."
  },
  {
    id:"water",
    name:"Alchemy — Water",
    description:"The downward-pointing triangle conventionally represents water in Western alchemical symbolism."
  },
  {
    id:"air",
    name:"Alchemy — Air",
    description:"An upward triangle with a horizontal line represents air in Western alchemical symbolism."
  },
  {
    id:"earth",
    name:"Alchemy — Earth",
    description:"A downward triangle with a horizontal line represents earth in Western alchemical symbolism."
  },
  {
    id:"six",
    name:"Numeral 6",
    description:"A modern numeral reference for examining alleged six-like shapes. A partial geometric match does not establish a hidden numerical message.",
    file:150
  },
  {
    id:"threeSix",
    name:"Three Rotated Sixes",
    description:"A constructed modern comparison diagram. It is not a historical artifact or independent evidence of any brand's design intent.",
    file:150
  }
];

function openCodex() {
  showWindow("The Codex");

  intro(
    "SYMBOL INTELLIGENCE / GEOMETRY LAB",
    "The Codex",
    "Explore historical iconography and compare modern images with geometric reference diagrams."
  );

  const actions = create("div","ovActions");

  actions.append(
    makeButton(
      "OPEN SYMBOL LAB",
      () => openLab(),
      "ovBtn ovPrimary"
    ),
    makeButton(
      "BRAND FILES",
      () => showCollection(
        "Brand Symbolism",
        files.filter(f =>
          f.category === "Corporations" &&
          f.id < 125
        )
      )
    )
  );

  content.appendChild(actions);

  content.appendChild(
    notice(
      "These are simplified reference diagrams, not exact archaeological reproductions. A match in shape does not prove a historical connection or a designer's intention."
    )
  );

  content.appendChild(
    create("h3","ovSection","Symbol Reference Library")
  );

  const grid = create("div","ovModules");

  for (const symbol of symbols) {
    const card = create("article","ovResult");

    const canvas = document.createElement("canvas");
    canvas.width = 260;
    canvas.height = 220;

    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.maxWidth = "160px";
    canvas.style.margin = "auto";

    const ctx = canvas.getContext("2d");

    ctx.translate(130,110);
    ctx.scale(.68,.68);

    drawSymbol(ctx,symbol.id,"#c9a86b");

    card.appendChild(canvas);

    card.appendChild(
      create("h3","",symbol.name)
    );

    card.appendChild(
      create("div","ovSmall",symbol.description)
    );

    const buttons = create("div","ovActions");

    buttons.appendChild(
      makeButton(
        "COMPARE",
        () => openLab(symbol.id)
      )
    );

    if (symbol.file) {
      buttons.appendChild(
        makeButton(
          "HISTORY",
          () => launchFile(symbol.file)
        )
      );
    }

    card.appendChild(buttons);
    grid.appendChild(card);
  }

  content.appendChild(grid);
}

/* ============================================================
   CANVAS GEOMETRY LIBRARY
   ============================================================ */

function drawSymbol(ctx,id,color) {
  ctx.save();

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const TAU = Math.PI*2;

  function circle(x,y,r) {
    ctx.beginPath();
    ctx.arc(x,y,r,0,TAU);
    ctx.stroke();
  }

  function line(x1,y1,x2,y2) {
    ctx.beginPath();
    ctx.moveTo(x1,y1);
    ctx.lineTo(x2,y2);
    ctx.stroke();
  }

  function polygon(points,close = true) {
    ctx.beginPath();

    points.forEach((point,i) => {
      if (!i) ctx.moveTo(point[0],point[1]);
      else ctx.lineTo(point[0],point[1]);
    });

    if (close) ctx.closePath();
    ctx.stroke();
  }

  function regular(count,radius,start=-Math.PI/2,step=1) {
    const points = [];

    for (let i=0;i<count;i++) {
      const a = start + TAU*i*step/count;
      points.push([
        Math.cos(a)*radius,
        Math.sin(a)*radius
      ]);
    }

    polygon(points);
  }

  function triangle(up=true) {
    if (up) {
      polygon([[0,-130],[120,90],[-120,90]]);
    } else {
      polygon([[0,130],[120,-90],[-120,-90]]);
    }
  }

  function sixShape() {
    ctx.beginPath();
    ctx.moveTo(40,-115);
    ctx.bezierCurveTo(-95,-50,-90,110,0,110);
    ctx.bezierCurveTo(85,110,85,-10,0,-10);
    ctx.bezierCurveTo(-35,-10,-55,10,-59,40);
    ctx.stroke();
  }

  switch(id) {
    case "triangle":
    case "fire":
      triangle(true);
      break;

    case "water":
      triangle(false);
      break;

    case "air":
      triangle(true);
      line(-88,0,88,0);
      break;

    case "earth":
      triangle(false);
      line(-88,0,88,0);
      break;

    case "eye":
      triangle(true);

      ctx.beginPath();
      ctx.moveTo(-65,15);
      ctx.quadraticCurveTo(0,-40,65,15);
      ctx.quadraticCurveTo(0,70,-65,15);
      ctx.stroke();

      circle(0,15,22);

      ctx.beginPath();
      ctx.arc(0,15,7,0,TAU);
      ctx.fill();
      break;

    case "pentagram":
      regular(5,130,-Math.PI/2,2);
      break;

    case "inverted":
      regular(5,130,Math.PI/2,2);
      break;

    case "hexagram":
      regular(3,130,-Math.PI/2);
      regular(3,130,Math.PI/2);
      break;

    case "ankh":
      ctx.beginPath();
      ctx.moveTo(0,-5);
      ctx.bezierCurveTo(
        -100,-85,-30,-145,0,-132
      );

      ctx.bezierCurveTo(
        30,-145,100,-85,0,-5
      );

      ctx.stroke();

      line(-78,0,78,0);
      line(0,-5,0,130);
      break;

    case "triple":
      for (let i=0;i<3;i++) {
        ctx.save();
        ctx.rotate(i*TAU/3);

        ctx.beginPath();
        ctx.moveTo(0,0);

        ctx.bezierCurveTo(
          120,-20,115,-125,25,-125
        );

        ctx.bezierCurveTo(
          -45,-125,-40,-45,12,-45
        );

        ctx.bezierCurveTo(
          52,-45,54,-92,20,-90
        );

        ctx.stroke();
        ctx.restore();
      }
      break;

    case "infinity":
      ctx.beginPath();

      for (let i=0;i<=360;i++) {
        const a = i*Math.PI/180;
        const x = 130*Math.cos(a);
        const y = 65*Math.sin(2*a);

        if (!i) ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
      }

      ctx.stroke();
      break;

    case "vesica":
      circle(-42,0,84);
      circle(42,0,84);
      break;

    case "seed":
    case "flower": {
      const r = id === "flower" ? 43 : 62;

      circle(0,0,r);

      for (let i=0;i<6;i++) {
        const angle = i*Math.PI/3;

        circle(
          Math.cos(angle)*r,
          Math.sin(angle)*r,
          r
        );
      }

      if (id === "flower") {
        for (let i=0;i<6;i++) {
          const angle = i*Math.PI/3;

          circle(
            Math.cos(angle)*r*2,
            Math.sin(angle)*r*2,
            r
          );

          circle(
            Math.cos(angle+Math.PI/6)*r*Math.sqrt(3),
            Math.sin(angle+Math.PI/6)*r*Math.sqrt(3),
            r
          );
        }
      }

      break;
    }

    case "sun":
      circle(0,0,124);
      circle(0,0,35);

      for (let i=0;i<8;i++) {
        const a = i*Math.PI/4;

        line(
          Math.cos(a)*35,
          Math.sin(a)*35,
          Math.cos(a)*124,
          Math.sin(a)*124
        );
      }
      break;

    case "cross":
      line(0,-125,0,125);
      line(-80,-45,80,-45);
      break;

    case "reversecross":
      line(0,-125,0,125);
      line(-80,45,80,45);
      break;

    case "six":
      sixShape();
      break;

    case "threeSix":
      for (let i=0;i<3;i++) {
        ctx.save();
        ctx.rotate(i*TAU/3);
        ctx.translate(0,-55);
        ctx.scale(.55,.55);
        sixShape();
        ctx.restore();
      }
      break;
  }

  ctx.restore();
}

/* ============================================================
   INTERACTIVE SYMBOL LABORATORY
   ============================================================ */

function openLab(initial = "eye") {
  showWindow("Symbol Laboratory");

  content.appendChild(
    makeButton("← THE CODEX",openCodex)
  );

  content.appendChild(
    notice(
      "Compare two reference diagrams or upload a logo from your photo library. The image is processed locally. All transformations are manual."
    )
  );

  const panel = create("div","ovPanel");

  panel.innerHTML = `
    <div class="ovKicker">
      VISUAL COMPARISON ENGINE
    </div>

    <div class="ovGrid">

      <label class="ovField">
        <span>Layer A · Blue</span>
        <select id="ovLayerA" class="ovSelect"></select>
      </label>

      <label class="ovField">
        <span>Layer B · Gold</span>
        <select id="ovLayerB" class="ovSelect"></select>
      </label>

    </div>

    <label class="ovField">
      <span>Upload image to Layer A</span>
      <input
        type="file"
        class="ovFileUpload"
        accept="image/png,image/jpeg,image/webp"
        id="ovLogoUpload"
      >
    </label>

    <div class="ovLab">
      <canvas id="ovLabCanvas"
        width="800"
        height="800"
        aria-label="Symbol comparison preview">
      </canvas>
    </div>

    <div class="ovActions">
      <button class="ovBtn ovActive"
        id="ovOverlayMode">
        OVERLAY
      </button>

      <button class="ovBtn"
        id="ovSideMode">
        SIDE BY SIDE
      </button>

      <button class="ovBtn"
        id="ovLabReset">
        RESET
      </button>
    </div>

    <label class="ovField">
      <span id="ovRotationLabel">
        Rotation · 0°
      </span>
      <input class="ovRange"
        type="range"
        min="-180"
        max="180"
        step="1"
        value="0"
        id="ovRotation">
    </label>

    <label class="ovField">
      <span id="ovOpacityLabel">
        Layer B opacity · 80%
      </span>
      <input class="ovRange"
        type="range"
        min="0"
        max="100"
        value="80"
        id="ovOpacity">
    </label>

    <label class="ovField">
      <span id="ovScaleLabel">
        Layer B scale · 100%
      </span>
      <input class="ovRange"
        type="range"
        min="30"
        max="180"
        value="100"
        id="ovScale">
    </label>

    <label class="ovField">
      <span id="ovXLabel">
        Horizontal offset · 0
      </span>
      <input class="ovRange"
        type="range"
        min="-120"
        max="120"
        value="0"
        id="ovOffsetX">
    </label>

    <label class="ovField">
      <span id="ovYLabel">
        Vertical offset · 0
      </span>
      <input class="ovRange"
        type="range"
        min="-120"
        max="120"
        value="0"
        id="ovOffsetY">
    </label>

    <div class="ovGrid">

      <label class="ovSwitch">
        <input type="checkbox" id="ovMirror">
        Mirror Layer B
      </label>

      <label class="ovSwitch">
        <input type="checkbox" id="ovFlip">
        Flip Layer B
      </label>

      <label class="ovSwitch">
        <input type="checkbox"
          id="ovGeometry" checked>
        Geometry grid
      </label>

      <label class="ovSwitch">
        <input type="checkbox" id="ovHideA">
        Hide Layer A
      </label>

      <label class="ovSwitch">
        <input type="checkbox" id="ovHideB">
        Hide Layer B
      </label>

      <label class="ovSwitch">
        <input type="checkbox" id="ovMono">
        Grayscale image
      </label>

      <label class="ovSwitch">
        <input type="checkbox" id="ovImageMirror">
        Mirror upload
      </label>

      <label class="ovSwitch">
        <input type="checkbox" id="ovImageFlip">
        Flip upload
      </label>

    </div>

    <div class="ovActions">

      <button class="ovBtn ovPrimary"
        id="ovExportComparison">
        SAVE COMPARISON
      </button>

      <button class="ovBtn"
        id="ovRemoveUpload">
        REMOVE IMAGE
      </button>

    </div>
  `;

  content.appendChild(panel);

  const description = create("div","ovResult");
  content.appendChild(description);

  const canvas = byId("ovLabCanvas");
  const ctx = canvas.getContext("2d");

  const A = byId("ovLayerA");
  const B = byId("ovLayerB");

  let uploaded = null;
  let uploadedURL = null;
  let mode = "overlay";
  let uploadToken = 0;

  for (const symbol of symbols) {
    const a = create("option","",symbol.name);
    const b = create("option","",symbol.name);

    a.value = symbol.id;
    b.value = symbol.id;

    A.appendChild(a);
    B.appendChild(b);
  }

  A.value = "triangle";
  B.value = initial;

  if (A.value === B.value) {
    A.value = "hexagram";
  }

  const rotation = byId("ovRotation");
  const opacity = byId("ovOpacity");
  const scale = byId("ovScale");
  const offsetX = byId("ovOffsetX");
  const offsetY = byId("ovOffsetY");
  const mirror = byId("ovMirror");
  const flip = byId("ovFlip");
  const geometry = byId("ovGeometry");
  const hideA = byId("ovHideA");
  const hideB = byId("ovHideB");
  const mono = byId("ovMono");
  const imageMirror = byId("ovImageMirror");
  const imageFlip = byId("ovImageFlip");

  function drawGrid() {
    ctx.save();

    ctx.strokeStyle = "#ffffff0d";
    ctx.lineWidth = 1;

    for (let i=0;i<=800;i+=40) {
      ctx.beginPath();
      ctx.moveTo(i,0);
      ctx.lineTo(i,800);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0,i);
      ctx.lineTo(800,i);
      ctx.stroke();
    }

    ctx.strokeStyle = "#c9a86b30";

    ctx.beginPath();
    ctx.moveTo(400,0);
    ctx.lineTo(400,800);
    ctx.moveTo(0,400);
    ctx.lineTo(800,400);
    ctx.stroke();

    [100,200,300].forEach(r => {
      ctx.beginPath();
      ctx.arc(400,400,r,0,Math.PI*2);
      ctx.stroke();
    });

    ctx.restore();
  }

  function drawA(x,y,zoom) {
    if (hideA.checked) return;

    ctx.save();
    ctx.translate(x,y);
    ctx.scale(zoom,zoom);

    if (uploaded) {
      const ratio = Math.min(
        300/uploaded.naturalWidth,
        300/uploaded.naturalHeight
      );

      const w = uploaded.naturalWidth*ratio;
      const h = uploaded.naturalHeight*ratio;

      ctx.scale(
        imageMirror.checked ? -1 : 1,
        imageFlip.checked ? -1 : 1
      );

      if (mono.checked && "filter" in ctx) {
        ctx.filter = "grayscale(100%)";
      }

      ctx.drawImage(uploaded,-w/2,-h/2,w,h);
    } else {
      drawSymbol(ctx,A.value,"#8abace");
    }

    ctx.restore();
  }

  function drawB(x,y,zoom) {
    if (hideB.checked) return;

    ctx.save();

    ctx.translate(
      x+Number(offsetX.value)*zoom,
      y+Number(offsetY.value)*zoom
    );

    ctx.rotate(
      Number(rotation.value)*Math.PI/180
    );

    const z = zoom*Number(scale.value)/100;

    ctx.scale(
      mirror.checked ? -z : z,
      flip.checked ? -z : z
    );

    ctx.globalAlpha = Number(opacity.value)/100;

    drawSymbol(ctx,B.value,"#d7b46e");

    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0,0,800,800);

    const gradient = ctx.createRadialGradient(
      400,400,10,400,400,570
    );

    gradient.addColorStop(0,"#1b1d20");
    gradient.addColorStop(1,"#07090b");

    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,800,800);

    if (geometry.checked) drawGrid();

    if (mode === "overlay") {
      drawA(400,400,2.1);
      drawB(400,400,2.1);
    } else {
      drawA(200,400,1.15);
      drawB(600,400,1.15);

      ctx.strokeStyle = "#c9a86b40";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(400,130);
      ctx.lineTo(400,670);
      ctx.stroke();
    }

    ctx.save();

    ctx.fillStyle = "#b7a889";
    ctx.font = "18px monospace";

    ctx.fillText(
      "OCCULTUM / MANUAL COMPARISON",
      29,
      39
    );

    ctx.fillStyle = "#909090";

    ctx.font = "16px monospace";

    ctx.fillText(
      `ROT ${rotation.value}° / SCALE ${scale.value}%`,
      29,
      754
    );

    ctx.fillText(
      "VISUAL RESEMBLANCE ≠ PROOF OF INTENT",
      29,
      782
    );

    ctx.restore();

    byId("ovRotationLabel").textContent =
      `Rotation · ${rotation.value}°`;

    byId("ovOpacityLabel").textContent =
      `Layer B opacity · ${opacity.value}%`;

    byId("ovScaleLabel").textContent =
      `Layer B scale · ${scale.value}%`;

    byId("ovXLabel").textContent =
      `Horizontal offset · ${offsetX.value}`;

    byId("ovYLabel").textContent =
      `Vertical offset · ${offsetY.value}`;
  }

  function explain() {
    description.replaceChildren();

    const a = symbols.find(s => s.id === A.value);
    const b = symbols.find(s => s.id === B.value);

    description.appendChild(
      create("div","ovMeta","REFERENCE ANALYSIS")
    );

    description.appendChild(
      create(
        "h3",
        "",
        `${uploaded ? "Uploaded image" : a.name} / ${b.name}`
      )
    );

    if (!uploaded) {
      description.appendChild(
        create("p","",a.description)
      );
    }

    description.appendChild(
      create("p","",b.description)
    );

    if (b.file) {
      description.appendChild(
        makeButton(
          "EXPLORE HISTORICAL FILE",
          () => launchFile(b.file)
        )
      );
    }

    description.appendChild(
      notice(
        "Consider how much rotation, resizing, mirroring or selective tracing is needed to produce a resemblance. Historical intent requires independent evidence."
      )
    );
  }

  function reset() {
    rotation.value = 0;
    opacity.value = 80;
    scale.value = 100;
    offsetX.value = 0;
    offsetY.value = 0;

    mirror.checked = false;
    flip.checked = false;
    geometry.checked = true;
    hideA.checked = false;
    hideB.checked = false;
    mono.checked = false;
    imageMirror.checked = false;
    imageFlip.checked = false;

    draw();
  }

  const controls = [
    rotation,
    opacity,
    scale,
    offsetX,
    offsetY,
    mirror,
    flip,
    geometry,
    hideA,
    hideB,
    mono,
    imageMirror,
    imageFlip
  ];

  controls.forEach(el => {
    el.addEventListener("input",draw);
  });

  A.onchange = () => {
    draw();
    explain();
  };

  B.onchange = () => {
    draw();
    explain();
  };

  byId("ovOverlayMode").onclick = () => {
    mode = "overlay";

    byId("ovOverlayMode").classList.add("ovActive");
    byId("ovSideMode").classList.remove("ovActive");

    draw();
  };

  byId("ovSideMode").onclick = () => {
    mode = "side";

    byId("ovSideMode").classList.add("ovActive");
    byId("ovOverlayMode").classList.remove("ovActive");

    draw();
  };

  byId("ovLabReset").onclick = reset;

  function removeUpload() {
    uploadToken++;

    if (uploadedURL) {
      URL.revokeObjectURL(uploadedURL);
    }

    uploadedURL = null;
    uploaded = null;

    A.disabled = false;

    const input = byId("ovLogoUpload");
    if (input) input.value = "";

    draw();
    explain();
  }

  byId("ovRemoveUpload").onclick = removeUpload;

  byId("ovLogoUpload").onchange = event => {
    const file = event.target.files[0];

    if (!file) return;

    if (![
      "image/png",
      "image/jpeg",
      "image/webp"
    ].includes(file.type)) {
      flash("Use a PNG, JPEG or WebP image.");
      return;
    }

    if (file.size > 4000000) {
      flash("Use an image smaller than 4 MB.");
      return;
    }

    const token = ++uploadToken;
    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      if (token !== uploadToken || !canvas.isConnected) {
        URL.revokeObjectURL(url);
        return;
      }

      if (img.naturalWidth*img.naturalHeight > 16000000) {
        URL.revokeObjectURL(url);
        flash("Please use a smaller image.");
        return;
      }

      if (uploadedURL) {
        URL.revokeObjectURL(uploadedURL);
      }

      uploadedURL = url;
      uploaded = img;

      A.disabled = true;

      draw();
      explain();

      flash("Image loaded locally.");
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      flash("Unable to load this image.");
    };

    img.src = url;
  };

  byId("ovExportComparison").onclick = () => {
    canvas.toBlob(blob => {
      if (!blob) {
        flash("Unable to export image.");
        return;
      }

      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "occultum-symbol-comparison.png";

      document.body.appendChild(a);
      a.click();
      a.remove();

      setTimeout(() => URL.revokeObjectURL(url),3000);
    },"image/png");
  };

  cleanup = () => {
    uploadToken++;

    if (uploadedURL) {
      URL.revokeObjectURL(uploadedURL);
    }

    uploadedURL = null;
    uploaded = null;
  };

  draw();
  explain();
}

/* ============================================================
   REFRESH EXISTING ARCHIVE
   ============================================================ */

function refreshOriginalArchive() {
  const operations = [
    () => {
      if (typeof renderCategories === "function") {
        renderCategories();
      }
    },

    () => {
      if (typeof renderFilters === "function") {
        renderFilters();
      }
    },

    () => {
      if (typeof renderFiles === "function") {
        renderFiles();
      }
    },

    () => {
      if (typeof renderTimeline === "function") {
        renderTimeline();
      }
    },

    () => {
      if (typeof updateStats === "function") {
        updateStats();
      }
    },

    () => {
      if (typeof renderSaved === "function") {
        renderSaved();
      }
    }
  ];

  for (const operation of operations) {
    try {
      operation();
    } catch (error) {
      console.warn("OCCULTUM refresh:",error);
    }
  }

  const networkSelect = byId("networkSelect");

  if (networkSelect && networkSelect.tagName === "SELECT") {
    for (const file of additions) {
      const exists = [...networkSelect.options].some(
        option => Number(option.value) === file.id
      );

      if (!exists) {
        const option = create(
          "option",
          "",
          `${formatID(file.id)} — ${file.title}`
        );

        option.value = file.id;
        networkSelect.appendChild(option);
      }
    }
  }

  document.title = "OCCULTUM 2.0 — The Black Vault";
}

refreshOriginalArchive();

/* ============================================================
   PUBLIC MODULE CONTROLS
   ============================================================ */

window.OCCULTUM = Object.freeze({
  version:"2.0",
  openVault,
  openCodex,
  openLab,
  openAntarctica,
  openEpstein,
  openCollection:showCollection,

  stats:() => ({
    investigations:files.length,
    connections:connections.length,
    newInvestigations:additions.length,
    symbolReferences:symbols.length,
    vaultReferences:vaultSources.length,
    localImports:imported.length
  })
});

console.info(
  "OCCULTUM 2.0 loaded",
  window.OCCULTUM.stats()
);

})();
