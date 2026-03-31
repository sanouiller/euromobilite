import { useState, useEffect, useRef, useCallback } from "react";

// ── Helpers ────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 9);
const SK = "euromobilite-v2";
const fmtDate = (d) => d ? new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) : "";
const fmtShort = (d) => d ? new Date(d + "T12:00:00").toLocaleDateString("fr-FR") : "";

// ── i18n ───────────────────────────────────────────────────────
const T = {
  fr: {
    app:"EuroMobilité", tagline:"Gestion de mobilités scolaires",
    nav:["Vue d'ensemble","Planning","Rétroplanning","Budget","Carte","Tâches","Formulaire","Partenaires","Journal","Documents","Notes"],
    navIcons:["🏠","📅","⏱️","💶","🗺️","📋","📝","🤝","📓","📎","💬"],
    save:"Enregistrer", del:"Supprimer", print:"Imprimer", add:"Ajouter", cancel:"Annuler", edit:"Modifier",
    // Home
    hName:"Nom du projet", hDest:"Destination", hStart:"Départ", hEnd:"Retour",
    hType:"Type", hSchool:"Établissement", hCoord:"Coordinateur", hCountry:"Pays",
    hErasmus:"Erasmus+", hVoyage:"Voyage scolaire",
    hStudents:"Élèves participants", hDaysUntil:"jours avant le départ", hDuration:"jours de séjour",
    // Planning
    pAddDay:"Ajouter un jour", pAddAct:"Ajouter une activité", pTime:"Heure",
    pAct:"Activité", pLoc:"Lieu", pDesc:"Description", pDayTitle:"Titre du jour",
    pGenerate:"✨ Générer le journal de bord",
    // Retro
    rAddTask:"Ajouter une tâche", rTask:"Tâche", rDue:"Échéance", rResp:"Responsable",
    rCat:"Catégorie", rCats:["Administratif","Pédagogique","Logistique","Communication","Financier"],
    // Budget
    bCat:"Catégorie", bDesc:"Description", bAmount:"Montant (€)", bType:"Type",
    bIncome:"Recette", bExpense:"Dépense", bPaid:"Réglé",
    bCats:["Transport","Hébergement","Repas","Visites","Assurance","Matériel","Divers"],
    // Map
    mAddStop:"Ajouter étape", mName:"Nom", mLat:"Latitude", mLng:"Longitude",
    mDate:"Date", mDesc:"Description", mSearch:"Rechercher un lieu...", mSearchBtn:"Rechercher",
    mStart:"Départ", mStop:"Étape", mEnd:"Arrivée",
    // Tasks
    tGroupName:"Nom du groupe", tTask:"Tâche", tAssign:"Groupe",
    tDue:"Échéance", tDeliv:"Livrable attendu", tAddGroup:"Créer un groupe", tAddTask:"Ajouter une tâche",
    tProgress:"Avancement du groupe",
    // Family
    fTrip:"Description du voyage", fObj:"Objectifs pédagogiques", fAcco:"Hébergement",
    fTransp:"Transport", fMeals:"Repas", fCost:"Coût/élève (€)", fDead:"Date limite", fContact:"Contact", fDocs:"Documents à fournir",
    // Partners
    ptAddPartner:"Ajouter un partenaire", ptName:"Nom de l'établissement", ptCountry:"Pays",
    ptCity:"Ville", ptContact:"Référent", ptEmail:"Email", ptPhone:"Téléphone",
    ptLang:"Langue de travail", ptNotes:"Notes", ptType:"Type de partenariat",
    ptTypes:["École hôte","École partenaire","Organisme Erasmus","Prestataire local","Institution"],
    // Journal
    jTitle:"Journal de bord", jAddEntry:"Nouvelle entrée", jDate:"Date",
    jEntryTitle:"Titre de la journée", jContent:"Contenu", jMood:"Humeur",
    jMoods:["😄","🤩","😊","😌","🤔","😴","🥹"],
    jGenerateAI:"✨ Générer avec l'IA", jGenerating:"Génération en cours...",
    jAIResult:"Journal généré par l'IA", jNoPlanning:"Ajoutez d'abord des activités dans le Planning.",
    jAIHint:"L'IA génère un journal rédigé du point de vue d'un élève, à partir du planning complété.",
    // Documents
    dAddDoc:"Ajouter un document", dName:"Nom du document", dCat:"Catégorie",
    dStatus:"Statut", dDate:"Date limite", dNote:"Note",
    dCats:["Administratif","Pédagogique","Santé","Transport","Hébergement","Financier","Autre"],
    dStatuses:["À fournir","Reçu","Validé","Archivé"],
    // Notes
    nAddNote:"Nouvelle note", nAuthor:"Auteur", nContent:"Message",
    nTeamNotes:"Notes d'équipe",
  },
  en: {
    app:"EuroMobility", tagline:"International school mobility management",
    nav:["Overview","Schedule","Pre-plan","Budget","Map","Tasks","Form","Partners","Journal","Documents","Notes"],
    navIcons:["🏠","📅","⏱️","💶","🗺️","📋","📝","🤝","📓","📎","💬"],
    save:"Save", del:"Delete", print:"Print", add:"Add", cancel:"Cancel", edit:"Edit",
    hName:"Project name", hDest:"Destination", hStart:"Departure", hEnd:"Return",
    hType:"Type", hSchool:"School", hCoord:"Coordinator", hCountry:"Country",
    hErasmus:"Erasmus+", hVoyage:"School trip",
    hStudents:"Participating students", hDaysUntil:"days until departure", hDuration:"day trip",
    pAddDay:"Add a day", pAddAct:"Add activity", pTime:"Time",
    pAct:"Activity", pLoc:"Location", pDesc:"Description", pDayTitle:"Day title",
    pGenerate:"✨ Generate journal",
    rAddTask:"Add task", rTask:"Task", rDue:"Due date", rResp:"Responsible",
    rCat:"Category", rCats:["Administrative","Pedagogical","Logistics","Communication","Financial"],
    bCat:"Category", bDesc:"Description", bAmount:"Amount (€)", bType:"Type",
    bIncome:"Income", bExpense:"Expense", bPaid:"Paid",
    bCats:["Transport","Accommodation","Meals","Visits","Insurance","Materials","Other"],
    mAddStop:"Add stop", mName:"Name", mLat:"Latitude", mLng:"Longitude",
    mDate:"Date", mDesc:"Description", mSearch:"Search a location...", mSearchBtn:"Search",
    mStart:"Start", mStop:"Stop", mEnd:"End",
    tGroupName:"Group name", tTask:"Task", tAssign:"Group",
    tDue:"Due date", tDeliv:"Expected deliverable", tAddGroup:"Create group", tAddTask:"Add task",
    tProgress:"Group progress",
    fTrip:"Trip description", fObj:"Educational objectives", fAcco:"Accommodation",
    fTransp:"Transport", fMeals:"Meals", fCost:"Cost/student (€)", fDead:"Deadline", fContact:"Contact", fDocs:"Documents required",
    ptAddPartner:"Add partner", ptName:"School name", ptCountry:"Country",
    ptCity:"City", ptContact:"Contact person", ptEmail:"Email", ptPhone:"Phone",
    ptLang:"Working language", ptNotes:"Notes", ptType:"Partnership type",
    ptTypes:["Host school","Partner school","Erasmus agency","Local provider","Institution"],
    jTitle:"Travel journal", jAddEntry:"New entry", jDate:"Date",
    jEntryTitle:"Day title", jContent:"Content", jMood:"Mood",
    jMoods:["😄","🤩","😊","😌","🤔","😴","🥹"],
    jGenerateAI:"✨ Generate with AI", jGenerating:"Generating...",
    jAIResult:"AI-generated journal", jNoPlanning:"Add activities in the Schedule first.",
    jAIHint:"The AI generates a journal written from a student's perspective, based on the completed schedule.",
    dAddDoc:"Add document", dName:"Document name", dCat:"Category",
    dStatus:"Status", dDate:"Due date", dNote:"Note",
    dCats:["Administrative","Pedagogical","Health","Transport","Accommodation","Financial","Other"],
    dStatuses:["Required","Received","Validated","Archived"],
    nAddNote:"New note", nAuthor:"Author", nContent:"Message",
    nTeamNotes:"Team notes",
  }
};

// ── Initial state ──────────────────────────────────────────────
const INIT = {
  mobility:{ name:"", destination:"", country:"", startDate:"", endDate:"", type:"erasmus", school:"", coordinator:"" },
  students:[], groups:[], budget:[], planning:[], retro:[], tasks:[],
  route:[], partners:[], journal:[], documents:[], notes:[],
  family:{ trip:"", objectives:"", accommodation:"", transport:"", meals:"", cost:"", deadline:"", contact:"", documents:[] },
};

// ── Global CSS ─────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,800;1,700&family=DM+Sans:wght@300;400;500;600;700&display=swap');
*,*::before,*::after{box-sizing:border-box;}
body{margin:0;font-family:'DM Sans',sans-serif;background:#f2ede4;}

@keyframes fadeUp{from{opacity:0;transform:translateY(20px);}to{opacity:1;transform:translateY(0);}}
@keyframes fadeIn{from{opacity:0;}to{opacity:1;}}
@keyframes slideRight{from{opacity:0;transform:translateX(-14px);}to{opacity:1;transform:translateX(0);}}
@keyframes scaleIn{from{opacity:0;transform:scale(0.95);}to{opacity:1;transform:scale(1);}}
@keyframes shimmer{0%{background-position:-400px 0;}100%{background-position:400px 0;}}
@keyframes spin{to{transform:rotate(360deg);}}
@keyframes barGrow{from{width:0;}to{width:var(--w);}}
@keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.4;}}

.module{animation:fadeIn 0.28s ease both;}
.fadeUp{animation:fadeUp 0.35s ease both;}
.card{background:white;border-radius:16px;box-shadow:0 2px 20px rgba(26,39,68,0.07);transition:box-shadow 0.2s,transform 0.2s;}
.card:hover{box-shadow:0 6px 32px rgba(26,39,68,0.12);}
.card-pop{animation:scaleIn 0.25s cubic-bezier(0.34,1.56,0.64,1) both;}

.nav-item{padding:10px 18px;cursor:pointer;display:flex;align-items:center;gap:10px;color:rgba(255,255,255,0.5);font-size:13px;font-weight:500;transition:all 0.18s;border-left:3px solid transparent;position:relative;}
.nav-item:hover{background:rgba(255,255,255,0.07);color:rgba(255,255,255,0.9);border-left-color:rgba(232,137,43,0.4);}
.nav-item.active{background:rgba(232,137,43,0.15);color:#e8892b;font-weight:700;border-left-color:#e8892b;}
.nav-item .icon{font-size:15px;width:20px;text-align:center;flex-shrink:0;}

input,select,textarea{font-family:'DM Sans';font-size:13.5px;border:1.5px solid #e4ddd2;border-radius:10px;padding:9px 13px;width:100%;background:white;transition:border-color 0.2s,box-shadow 0.2s;color:#1a2744;resize:vertical;outline:none;}
input:focus,select:focus,textarea:focus{border-color:#e8892b;box-shadow:0 0 0 3px rgba(232,137,43,0.12);}
label{font-size:11px;font-weight:700;color:#a09280;text-transform:uppercase;letter-spacing:0.7px;display:block;margin-bottom:5px;}
input[type=checkbox]{width:auto;}
.cb{width:17px;height:17px;cursor:pointer;accent-color:#e8892b;flex-shrink:0;}

.tag{display:inline-block;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:700;letter-spacing:0.3px;}
.stat-num{font-family:'Playfair Display';font-size:38px;font-weight:800;line-height:1;}
.module-title{font-family:'Playfair Display';font-size:34px;color:#1a2744;margin:0 0 6px;font-weight:800;letter-spacing:-0.5px;}
.section-title{font-family:'Playfair Display';font-size:21px;color:#1a2744;margin:0 0 16px;font-weight:700;}

.btn{border:none;border-radius:10px;padding:9px 18px;cursor:pointer;font-family:'DM Sans';font-weight:700;font-size:13.5px;display:inline-flex;align-items:center;gap:7px;transition:all 0.18s;white-space:nowrap;position:relative;overflow:hidden;}
.btn:active{transform:scale(0.97);}
.btn-primary{background:linear-gradient(135deg,#e8892b,#d4741f);color:white;box-shadow:0 4px 14px rgba(232,137,43,0.35);}
.btn-primary:hover{box-shadow:0 6px 20px rgba(232,137,43,0.5);transform:translateY(-1px);}
.btn-secondary{background:#1a2744;color:white;box-shadow:0 4px 14px rgba(26,39,68,0.25);}
.btn-secondary:hover{background:#243560;transform:translateY(-1px);}
.btn-outline{background:transparent;color:#e8892b;border:2px solid #e8892b;}
.btn-outline:hover{background:rgba(232,137,43,0.08);}
.btn-ghost{background:rgba(26,39,68,0.06);color:#555;border:1.5px solid #e4ddd2;}
.btn-ghost:hover{background:rgba(26,39,68,0.1);}
.btn-danger{background:#ef4444;color:white;}
.btn-danger:hover{background:#dc2626;}
.btn-success{background:#16a34a;color:white;}
.btn:disabled{opacity:0.45;cursor:not-allowed;transform:none!important;box-shadow:none!important;}

.progress-bar{height:8px;background:#ede8df;border-radius:10px;overflow:hidden;}
.progress-fill{height:100%;border-radius:10px;background:linear-gradient(90deg,#e8892b,#f4a855);transition:width 0.6s cubic-bezier(0.4,0,0.2,1);}

.spinner{width:18px;height:18px;border:2.5px solid rgba(255,255,255,0.3);border-top-color:white;border-radius:50%;animation:spin 0.8s linear infinite;display:inline-block;}

.shimmer{background:linear-gradient(90deg,#f0ebe2 25%,#e8e0d4 50%,#f0ebe2 75%);background-size:400px 100%;animation:shimmer 1.5s infinite;border-radius:8px;}

@media print{
  .no-print{display:none!important;}
  body{background:white!important;}
  .card{box-shadow:none!important;border:1px solid #eee!important;}
  .module-title{font-size:26px!important;}
}
::-webkit-scrollbar{width:5px;}
::-webkit-scrollbar-thumb{background:#cec3b4;border-radius:3px;}
::-webkit-scrollbar-track{background:transparent;}
`;

// ── Shared components ──────────────────────────────────────────
function Btn({ children, onClick, v="primary", disabled=false, style={}, cls="" }) {
  return <button className={`btn btn-${v} ${cls}`} onClick={onClick} disabled={disabled} style={style}>{children}</button>;
}

function ModuleHeader({ icon, title, subtitle, actions }) {
  return (
    <div className="no-print" style={{ marginBottom:28, display:"flex", justifyContent:"space-between", alignItems:"flex-end", flexWrap:"wrap", gap:12 }}>
      <div className="fadeUp">
        <div style={{ fontSize:11, fontWeight:700, color:"#e8892b", textTransform:"uppercase", letterSpacing:"1.5px", marginBottom:4 }}>{icon} Module</div>
        <h1 className="module-title">{title}</h1>
        {subtitle && <p style={{ margin:0, color:"#998978", fontSize:14 }}>{subtitle}</p>}
      </div>
      {actions && <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>{actions}</div>}
    </div>
  );
}

function Empty({ icon, text }) {
  return (
    <div className="card fadeUp" style={{ padding:"56px 32px", textAlign:"center", color:"#c5b9a8" }}>
      <div style={{ fontSize:48, marginBottom:12 }}>{icon}</div>
      <div style={{ fontSize:14, lineHeight:1.6 }}>{text}</div>
    </div>
  );
}

function StatCard({ value, label, color="#e8892b", icon }) {
  return (
    <div className="card fadeUp" style={{ padding:"20px 24px" }}>
      <div style={{ fontSize:13, marginBottom:2 }}>{icon}</div>
      <div className="stat-num" style={{ color }}>{value}</div>
      <div style={{ fontSize:12, color:"#a09280", marginTop:4, fontWeight:500 }}>{label}</div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// HOME
// ════════════════════════════════════════════════════════════════
function HomeModule({ data, update, t }) {
  const [mob, setMob] = useState(data.mobility);
  const [students, setStudents] = useState(data.students);
  const [newSt, setNewSt] = useState("");

  const save = () => update({ ...data, mobility:mob, students });
  const addSt = () => { if (!newSt.trim()) return; setStudents(s=>[...s,{id:uid(),name:newSt}]); setNewSt(""); };
  const removeSt = id => setStudents(s=>s.filter(x=>x.id!==id));

  const daysUntil = mob.startDate ? Math.max(0,Math.ceil((new Date(mob.startDate)-new Date())/86400000)) : null;
  const tripDays = mob.startDate&&mob.endDate ? Math.ceil((new Date(mob.endDate)-new Date(mob.startDate))/86400000)+1 : null;

  return (
    <div className="module">
      <ModuleHeader icon="🏠" title={mob.name || t.hName} subtitle={mob.destination ? `📍 ${mob.destination}${mob.country?`, ${mob.country}`:""}` : t.tagline}
        actions={<Btn onClick={save}>💾 {t.save}</Btn>} />

      {mob.name && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, marginBottom:28 }}>
          <StatCard value={daysUntil??"-"} label={t.hDaysUntil} color="#e8892b" icon="✈️" />
          <StatCard value={tripDays??"-"} label={t.hDuration} color="#1a2744" icon="🗓️" />
          <StatCard value={students.length} label={t.hStudents} color="#16a34a" icon="👥" />
        </div>
      )}

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:24 }}>
        <div className="card" style={{ padding:28 }}>
          <h2 className="section-title">📋 Informations générales</h2>
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <div><label>{t.hName}</label><input value={mob.name} onChange={e=>setMob({...mob,name:e.target.value})} placeholder="Erasmus+ Lisbonne 2025" /></div>
            <div><label>{t.hType}</label>
              <select value={mob.type} onChange={e=>setMob({...mob,type:e.target.value})}>
                <option value="erasmus">{t.hErasmus}</option>
                <option value="voyage">{t.hVoyage}</option>
              </select>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <div><label>{t.hDest}</label><input value={mob.destination} onChange={e=>setMob({...mob,destination:e.target.value})} placeholder="Lisbonne" /></div>
              <div><label>{t.hCountry}</label><input value={mob.country} onChange={e=>setMob({...mob,country:e.target.value})} placeholder="Portugal" /></div>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <div><label>{t.hStart}</label><input type="date" value={mob.startDate} onChange={e=>setMob({...mob,startDate:e.target.value})} /></div>
              <div><label>{t.hEnd}</label><input type="date" value={mob.endDate} onChange={e=>setMob({...mob,endDate:e.target.value})} /></div>
            </div>
            <div><label>{t.hSchool}</label><input value={mob.school} onChange={e=>setMob({...mob,school:e.target.value})} placeholder="Lycée Victor Hugo" /></div>
            <div><label>{t.hCoord}</label><input value={mob.coordinator} onChange={e=>setMob({...mob,coordinator:e.target.value})} placeholder="Mme Dupont" /></div>
          </div>
        </div>

        <div className="card" style={{ padding:28 }}>
          <h2 className="section-title">👥 {t.hStudents} ({students.length})</h2>
          <div style={{ display:"flex", gap:8, marginBottom:14 }}>
            <input value={newSt} onChange={e=>setNewSt(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addSt()} placeholder="Prénom Nom" />
            <Btn onClick={addSt} style={{ flexShrink:0 }}>+ {t.add}</Btn>
          </div>
          <div style={{ maxHeight:320, overflowY:"auto", display:"flex", flexDirection:"column", gap:6 }}>
            {students.map((s,i)=>(
              <div key={s.id} className="card-pop" style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 13px", background:"#f9f6f0", borderRadius:10 }}>
                <span style={{ width:24, height:24, background:"#1a2744", color:"white", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, flexShrink:0 }}>{i+1}</span>
                <span style={{ flex:1, fontSize:13.5 }}>{s.name}</span>
                <Btn v="danger" onClick={()=>removeSt(s.id)} style={{ padding:"4px 10px", fontSize:11 }}>✕</Btn>
              </div>
            ))}
            {students.length===0 && <div style={{ textAlign:"center", color:"#ccc", padding:32, fontSize:13 }}>Aucun élève ajouté</div>}
          </div>
          {students.length>0 && <Btn v="secondary" onClick={save} style={{ marginTop:14, width:"100%", justifyContent:"center" }}>💾 {t.save}</Btn>}
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// PLANNING (improved)
// ════════════════════════════════════════════════════════════════
function PlanningModule({ data, update, t, goJournal }) {
  const [days, setDays] = useState(data.planning||[]);
  const [actForms, setActForms] = useState({});
  const [openForm, setOpenForm] = useState(null);
  const [collapsed, setCollapsed] = useState({});

  const persist = d => { setDays(d); update({...data,planning:d}); };
  const addDay = () => persist([...days,{id:uid(),date:"",title:"",activities:[]}]);
  const upDay = (id,f,v) => persist(days.map(d=>d.id===id?{...d,[f]:v}:d));
  const remDay = id => persist(days.filter(d=>d.id!==id));
  const toggleCollapse = id => setCollapsed(c=>({...c,[id]:!c[id]}));

  const addAct = dayId => {
    const f = actForms[dayId]||{};
    if (!f.title) return;
    persist(days.map(d=>d.id===dayId?{...d,activities:[...d.activities,{id:uid(),time:f.time||"",title:f.title,location:f.location||"",description:f.description||"",type:f.type||"visit"}]}:d));
    setActForms(a=>({...a,[dayId]:{}})); setOpenForm(null);
  };
  const remAct = (dayId,actId) => persist(days.map(d=>d.id===dayId?{...d,activities:d.activities.filter(a=>a.id!==actId)}:d));

  const actTypeColor = { visit:"#8b5cf6", meal:"#f59e0b", transport:"#3b82f6", culture:"#e8892b", free:"#10b981", admin:"#ef4444" };
  const actTypeLabel = { visit:"Visite", meal:"Repas", transport:"Transport", culture:"Culture", free:"Temps libre", admin:"Admin" };

  const totalActs = days.reduce((s,d)=>s+d.activities.length,0);

  return (
    <div className="module">
      <ModuleHeader icon="📅" title={t.nav[1]}
        subtitle={`${days.length} jour(s) · ${totalActs} activité(s)`}
        actions={<>
          <Btn v="outline" onClick={()=>window.print()}>🖨️ {t.print}</Btn>
          {totalActs>0 && <Btn v="success" onClick={goJournal}>{t.pGenerate}</Btn>}
          <Btn onClick={addDay}>+ {t.pAddDay}</Btn>
          <Btn v="secondary" onClick={()=>update({...data,planning:days})}>💾 {t.save}</Btn>
        </>}
      />

      <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
        {days.map((day,di)=>{
          const sorted = [...day.activities].sort((a,b)=>(a.time||"").localeCompare(b.time||""));
          const isCollapsed = collapsed[day.id];
          return (
            <div key={day.id} className="card fadeUp" style={{ overflow:"hidden", animationDelay:`${di*0.05}s` }}>
              {/* Day color stripe */}
              <div style={{ height:4, background:`hsl(${(di*47)%360},55%,55%)` }} />
              <div style={{ padding:24 }}>
                {/* Editable header */}
                <div className="no-print" style={{ display:"flex", gap:10, marginBottom:16, alignItems:"center" }}>
                  <div style={{ width:36,height:36, background:"#1a2744", color:"white", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Playfair Display'", fontSize:16, fontWeight:800, flexShrink:0 }}>{di+1}</div>
                  <input type="date" value={day.date} onChange={e=>upDay(day.id,"date",e.target.value)} style={{ width:165 }} />
                  <input value={day.title} onChange={e=>upDay(day.id,"title",e.target.value)} placeholder={t.pDayTitle} style={{ flex:1 }} />
                  <button onClick={()=>toggleCollapse(day.id)} style={{ border:"none",background:"rgba(26,39,68,0.06)",borderRadius:8,width:34,height:34,cursor:"pointer",fontSize:14 }}>{isCollapsed?"▶":"▼"}</button>
                  <Btn v="danger" onClick={()=>remDay(day.id)} style={{ padding:"7px 11px" }}>✕</Btn>
                </div>

                {/* Print header */}
                <div style={{ fontFamily:"'Playfair Display'", fontSize:20, fontWeight:700, color:"#1a2744", marginBottom:isCollapsed?0:14 }}>
                  Jour {di+1}{day.title?` — ${day.title}`:""}
                  {day.date && <span style={{ fontFamily:"'DM Sans'", fontSize:13, fontWeight:400, color:"#a09280", marginLeft:12 }}>{fmtDate(day.date)}</span>}
                </div>

                {!isCollapsed && (
                  <>
                    {/* Timeline */}
                    <div style={{ position:"relative", paddingLeft:20 }}>
                      {sorted.length>0 && <div style={{ position:"absolute", left:7, top:10, bottom:10, width:2, background:"linear-gradient(to bottom,#e8892b,#f4c2a1)", borderRadius:2 }} />}
                      {sorted.map((act,ai)=>{
                        const col = actTypeColor[act.type]||"#e8892b";
                        return (
                          <div key={act.id} style={{ display:"flex", gap:14, marginBottom:12, position:"relative", animation:`fadeUp 0.25s ease ${ai*0.04}s both` }}>
                            <div style={{ width:10, height:10, borderRadius:"50%", background:col, border:"2px solid white", outline:`2px solid ${col}`, position:"absolute", left:-17, top:5, flexShrink:0 }} />
                            <div style={{ flex:1, background:`${col}10`, borderRadius:12, padding:"10px 14px", borderLeft:`3px solid ${col}` }}>
                              <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                                {act.time && <span style={{ fontWeight:800, color:col, fontSize:12, minWidth:38 }}>{act.time}</span>}
                                <span style={{ fontWeight:700, fontSize:14, color:"#1a2744" }}>{act.title}</span>
                                {act.location && <span style={{ fontSize:12, color:"#888" }}>📍 {act.location}</span>}
                                <span className="tag no-print" style={{ background:`${col}20`, color:col, marginLeft:"auto" }}>{actTypeLabel[act.type]||act.type}</span>
                              </div>
                              {act.description && <p style={{ margin:"5px 0 0", fontSize:13, color:"#666", lineHeight:1.55 }}>{act.description}</p>}
                            </div>
                            <Btn v="danger" cls="no-print" onClick={()=>remAct(day.id,act.id)} style={{ padding:"4px 9px", fontSize:11, alignSelf:"flex-start", flexShrink:0 }}>✕</Btn>
                          </div>
                        );
                      })}
                    </div>

                    {/* Add activity form */}
                    <div className="no-print">
                      {openForm===day.id ? (
                        <div style={{ background:"#f9f5ef", borderRadius:12, padding:18, marginTop:10, border:"2px solid #e8892b" }}>
                          <div style={{ display:"grid", gridTemplateColumns:"80px 1fr 1fr 120px", gap:10, marginBottom:10 }}>
                            <div><label>{t.pTime}</label><input type="time" value={actForms[day.id]?.time||""} onChange={e=>setActForms(a=>({...a,[day.id]:{...a[day.id],time:e.target.value}}))} /></div>
                            <div><label>{t.pAct} *</label><input value={actForms[day.id]?.title||""} onChange={e=>setActForms(a=>({...a,[day.id]:{...a[day.id],title:e.target.value}}))} placeholder="Visite du musée..." /></div>
                            <div><label>{t.pLoc}</label><input value={actForms[day.id]?.location||""} onChange={e=>setActForms(a=>({...a,[day.id]:{...a[day.id],location:e.target.value}}))} placeholder="Alfama" /></div>
                            <div><label>Type</label>
                              <select value={actForms[day.id]?.type||"visit"} onChange={e=>setActForms(a=>({...a,[day.id]:{...a[day.id],type:e.target.value}}))}>
                                {Object.entries(actTypeLabel).map(([k,v])=><option key={k} value={k}>{v}</option>)}
                              </select>
                            </div>
                          </div>
                          <div style={{ marginBottom:10 }}><label>{t.pDesc}</label><textarea rows={2} value={actForms[day.id]?.description||""} onChange={e=>setActForms(a=>({...a,[day.id]:{...a[day.id],description:e.target.value}}))} placeholder="Détails..." /></div>
                          <div style={{ display:"flex", gap:8 }}><Btn onClick={()=>addAct(day.id)}>✓ Ajouter</Btn><Btn v="ghost" onClick={()=>setOpenForm(null)}>{t.cancel}</Btn></div>
                        </div>
                      ) : (
                        <Btn v="outline" onClick={()=>setOpenForm(day.id)} style={{ marginTop:10, fontSize:13 }}>+ {t.pAddAct}</Btn>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}
        {days.length===0 && <Empty icon="📅" text={`Cliquez sur "+ ${t.pAddDay}" pour commencer la planification.`} />}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// RETROPLANNING
// ════════════════════════════════════════════════════════════════
function RetroModule({ data, update, t }) {
  const [tasks, setTasks] = useState(data.retro||[]);
  const [form, setForm] = useState({ title:"", dueDate:"", responsible:"", category:t.rCats[0] });
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("all");

  const persist = tt => { setTasks(tt); update({...data,retro:tt}); };
  const addTask = () => { if (!form.title) return; persist([...tasks,{id:uid(),...form,done:false}]); setForm({title:"",dueDate:"",responsible:"",category:t.rCats[0]}); setShowForm(false); };
  const toggle = id => persist(tasks.map(x=>x.id===id?{...x,done:!x.done}:x));
  const remove = id => persist(tasks.filter(x=>x.id!==id));

  const catColors = ["#3b82f6","#8b5cf6","#f59e0b","#10b981","#ef4444"];
  const progress = tasks.length ? Math.round(tasks.filter(x=>x.done).length/tasks.length*100) : 0;
  const visible = (filter==="all"?tasks:filter==="done"?tasks.filter(x=>x.done):tasks.filter(x=>!x.done)).slice().sort((a,b)=>(a.dueDate||"9999")<(b.dueDate||"9999")?-1:1);

  return (
    <div className="module">
      <ModuleHeader icon="⏱️" title={t.nav[2]} subtitle={`${tasks.filter(x=>x.done).length}/${tasks.length} tâches terminées`}
        actions={<><Btn v="outline" onClick={()=>window.print()}>🖨️ {t.print}</Btn><Btn onClick={()=>setShowForm(true)}>+ {t.rAddTask}</Btn><Btn v="secondary" onClick={()=>update({...data,retro:tasks})}>💾 {t.save}</Btn></>}
      />
      {tasks.length>0 && (
        <div className="card fadeUp" style={{ padding:"18px 24px", marginBottom:24 }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10, alignItems:"center" }}>
            <span style={{ fontWeight:700, color:"#1a2744", fontSize:14 }}>Avancement global</span>
            <span style={{ fontWeight:800, fontSize:18, color:"#16a34a", fontFamily:"'Playfair Display'" }}>{progress}%</span>
          </div>
          <div className="progress-bar"><div className="progress-fill" style={{ width:`${progress}%` }} /></div>
          <div style={{ display:"flex", gap:20, marginTop:10, fontSize:12, color:"#a09280" }}>
            <span>✅ {tasks.filter(x=>x.done).length} terminée(s)</span>
            <span>🔄 {tasks.filter(x=>!x.done).length} en cours</span>
            <span>⚠️ {tasks.filter(x=>!x.done&&x.dueDate&&new Date(x.dueDate)<new Date()).length} en retard</span>
          </div>
        </div>
      )}

      <div className="no-print" style={{ display:"flex", gap:8, marginBottom:16 }}>
        {[["all","Toutes"],["todo","À faire"],["done","Terminées"]].map(([f,l])=>(
          <button key={f} onClick={()=>setFilter(f)} style={{ padding:"7px 18px", border:"none", borderRadius:20, cursor:"pointer", fontFamily:"'DM Sans'", fontWeight:700, fontSize:12, background:filter===f?"#1a2744":"white", color:filter===f?"white":"#888", transition:"all 0.15s", boxShadow:filter===f?"0 3px 10px rgba(26,39,68,0.2)":"0 1px 4px rgba(0,0,0,0.08)" }}>{l}</button>
        ))}
      </div>

      {showForm && (
        <div className="card no-print card-pop" style={{ padding:20, marginBottom:16, border:"2px solid #e8892b" }}>
          <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr 1fr", gap:12, marginBottom:12 }}>
            <div><label>{t.rTask} *</label><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Soumettre les autorisations..." /></div>
            <div><label>{t.rDue}</label><input type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})} /></div>
            <div><label>{t.rResp}</label><input value={form.responsible} onChange={e=>setForm({...form,responsible:e.target.value})} placeholder="Nom" /></div>
            <div><label>{t.rCat}</label><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{t.rCats.map(c=><option key={c}>{c}</option>)}</select></div>
          </div>
          <div style={{ display:"flex", gap:8 }}><Btn onClick={addTask}>✓ Ajouter</Btn><Btn v="ghost" onClick={()=>setShowForm(false)}>{t.cancel}</Btn></div>
        </div>
      )}

      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        {visible.map((task,i)=>{
          const ci=t.rCats.indexOf(task.category); const col=catColors[ci]||"#888";
          const overdue=task.dueDate&&!task.done&&new Date(task.dueDate)<new Date();
          return (
            <div key={task.id} className="card fadeUp" style={{ padding:"13px 18px", display:"flex", alignItems:"center", gap:14, opacity:task.done?0.55:1, animationDelay:`${i*0.03}s` }}>
              <input type="checkbox" className="cb" checked={task.done} onChange={()=>toggle(task.id)} />
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                  <span style={{ fontWeight:700, fontSize:14, textDecoration:task.done?"line-through":"none", color:"#1a2744" }}>{task.title}</span>
                  <span className="tag" style={{ background:`${col}20`, color:col }}>{task.category}</span>
                  {overdue && <span className="tag" style={{ background:"#fee2e2", color:"#ef4444" }}>⚠️ En retard</span>}
                </div>
                <div style={{ display:"flex", gap:16, marginTop:3, fontSize:12, color:"#a09280" }}>
                  {task.dueDate && <span>📅 {fmtShort(task.dueDate)}</span>}
                  {task.responsible && <span>👤 {task.responsible}</span>}
                </div>
              </div>
              <Btn v="danger" cls="no-print" onClick={()=>remove(task.id)} style={{ padding:"4px 10px", fontSize:11 }}>✕</Btn>
            </div>
          );
        })}
        {visible.length===0 && <Empty icon="⏱️" text={`Aucune tâche. Cliquez sur "+ ${t.rAddTask}".`} />}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// BUDGET (improved)
// ════════════════════════════════════════════════════════════════
function BudgetModule({ data, update, t }) {
  const [items, setItems] = useState(data.budget||[]);
  const [form, setForm] = useState({ category:t.bCats[0], description:"", amount:"", type:"expense", paid:false });
  const [showForm, setShowForm] = useState(false);
  const [view, setView] = useState("all"); // all | income | expense

  const persist = ii => { setItems(ii); update({...data,budget:ii}); };
  const add = () => { if (!form.amount||!form.description) return; persist([...items,{id:uid(),...form,amount:parseFloat(form.amount)}]); setForm({category:t.bCats[0],description:"",amount:"",type:"expense",paid:false}); setShowForm(false); };
  const remove = id => persist(items.filter(x=>x.id!==id));
  const togglePaid = id => persist(items.map(x=>x.id===id?{...x,paid:!x.paid}:x));

  const totalIn = items.filter(x=>x.type==="income").reduce((s,x)=>s+x.amount,0);
  const totalEx = items.filter(x=>x.type==="expense").reduce((s,x)=>s+x.amount,0);
  const balance = totalIn-totalEx;
  const fmt = n=>`${n.toFixed(2)} €`;

  const byCat = t.bCats.map(cat=>({ cat, v:items.filter(x=>x.category===cat&&x.type==="expense").reduce((s,x)=>s+x.amount,0) })).filter(x=>x.v>0).sort((a,b)=>b.v-a.v);
  const visible = view==="all"?items:items.filter(x=>x.type===view);

  return (
    <div className="module">
      <ModuleHeader icon="💶" title="Budget"
        subtitle={`Solde : ${fmt(balance)}`}
        actions={<><Btn onClick={()=>setShowForm(s=>!s)}>+ {t.add}</Btn><Btn v="secondary" onClick={()=>update({...data,budget:items})}>💾 {t.save}</Btn></>}
      />

      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, marginBottom:24 }}>
        <StatCard value={fmt(totalIn)} label="Recettes totales" color="#16a34a" icon="💚" />
        <StatCard value={fmt(totalEx)} label="Dépenses totales" color="#ef4444" icon="💸" />
        <StatCard value={fmt(balance)} label="Solde" color={balance>=0?"#16a34a":"#ef4444"} icon={balance>=0?"✅":"⚠️"} />
      </div>

      {showForm && (
        <div className="card no-print card-pop" style={{ padding:20, marginBottom:20, border:"2px solid #e8892b" }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 2fr 110px 130px", gap:10, marginBottom:12 }}>
            <div><label>{t.bCat}</label><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{t.bCats.map(c=><option key={c}>{c}</option>)}</select></div>
            <div><label>{t.bDesc} *</label><input value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Description..." /></div>
            <div><label>{t.bAmount} *</label><input type="number" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} placeholder="0.00" /></div>
            <div><label>{t.bType}</label><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="expense">{t.bExpense}</option><option value="income">{t.bIncome}</option></select></div>
          </div>
          <div style={{ display:"flex", gap:10, alignItems:"center" }}>
            <Btn onClick={add}>✓ Ajouter</Btn>
            <Btn v="ghost" onClick={()=>setShowForm(false)}>{t.cancel}</Btn>
            <label style={{ display:"flex", alignItems:"center", gap:6, fontSize:13, color:"#555", margin:0, cursor:"pointer", fontWeight:500, textTransform:"none", letterSpacing:0 }}>
              <input type="checkbox" className="cb" checked={form.paid} onChange={e=>setForm({...form,paid:e.target.checked})} /> {t.bPaid}
            </label>
          </div>
        </div>
      )}

      <div style={{ display:"grid", gridTemplateColumns:"1fr 260px", gap:24 }}>
        <div>
          <div className="no-print" style={{ display:"flex", gap:8, marginBottom:14 }}>
            {[["all","Tout"],["expense",t.bExpense+"s"],["income",t.bIncome+"s"]].map(([v,l])=>(
              <button key={v} onClick={()=>setView(v)} style={{ padding:"6px 14px", border:"none", borderRadius:20, cursor:"pointer", fontFamily:"'DM Sans'", fontWeight:700, fontSize:12, background:view===v?"#1a2744":"white", color:view===v?"white":"#888", transition:"all 0.15s" }}>{l}</button>
            ))}
          </div>
          <div className="card" style={{ overflow:"hidden" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13.5 }}>
              <thead>
                <tr style={{ background:"#1a2744", color:"white" }}>
                  {["Catégorie","Description","Montant","Réglé",""].map((h,i)=>(
                    <th key={i} style={{ padding:"12px 16px", textAlign:i===2?"right":i===3?"center":"left", fontWeight:700, fontSize:11, textTransform:"uppercase", letterSpacing:"0.5px", width:i===4?48:"auto" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.length===0 && <tr><td colSpan={5} style={{ padding:48, textAlign:"center", color:"#ccc" }}>Aucun élément</td></tr>}
                {visible.map((item,i)=>(
                  <tr key={item.id} style={{ background:i%2===0?"#fafaf7":"white", borderBottom:"1px solid #f5f0e8" }}>
                    <td style={{ padding:"10px 16px" }}><span className="tag" style={{ background:item.type==="income"?"#dcfce7":"#fef3c7", color:item.type==="income"?"#15803d":"#d97706" }}>{item.category}</span></td>
                    <td style={{ padding:"10px 16px", color:"#444" }}>{item.description}</td>
                    <td style={{ padding:"10px 16px", textAlign:"right", fontWeight:800, color:item.type==="income"?"#16a34a":"#ef4444", fontFamily:"'Playfair Display'" }}>{item.type==="income"?"+":"−"}{fmt(item.amount)}</td>
                    <td style={{ padding:"10px 16px", textAlign:"center" }}><input type="checkbox" className="cb" checked={item.paid} onChange={()=>togglePaid(item.id)} /></td>
                    <td style={{ padding:"10px 16px" }} className="no-print"><Btn v="danger" onClick={()=>remove(item.id)} style={{ padding:"3px 8px", fontSize:11 }}>✕</Btn></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {items.some(x=>!x.paid&&x.type==="expense") && (
            <div style={{ marginTop:10, padding:"10px 16px", background:"#fef3c7", borderRadius:10, fontSize:13, color:"#d97706", fontWeight:500 }}>
              ⏳ {items.filter(x=>!x.paid&&x.type==="expense").length} dépense(s) non réglée(s) — {fmt(items.filter(x=>!x.paid&&x.type==="expense").reduce((s,x)=>s+x.amount,0))}
            </div>
          )}
        </div>

        {byCat.length>0 && (
          <div className="card" style={{ padding:22, alignSelf:"start" }}>
            <h3 className="section-title" style={{ fontSize:17 }}>Répartition des dépenses</h3>
            {byCat.map(({cat,v})=>(
              <div key={cat} style={{ marginBottom:14 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:5 }}>
                  <span style={{ color:"#555", fontWeight:500 }}>{cat}</span>
                  <span style={{ fontWeight:700, color:"#1a2744", fontFamily:"'Playfair Display'" }}>{fmt(v)}</span>
                </div>
                <div className="progress-bar" style={{ height:7 }}>
                  <div className="progress-fill" style={{ width:`${Math.min((v/totalEx)*100,100)}%` }} />
                </div>
                <div style={{ fontSize:11, color:"#a09280", marginTop:2 }}>{Math.round((v/totalEx)*100)}% du total</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// MAP
// ════════════════════════════════════════════════════════════════
function MapModule({ data, update, t }) {
  const mapRef=useRef(null); const leafletMap=useRef(null); const markersRef=useRef([]); const polyRef=useRef(null);
  const [stops,setStops]=useState(data.route||[]);
  const [form,setForm]=useState({name:"",lat:"",lng:"",date:"",description:"",type:"stop"});
  const [showForm,setShowForm]=useState(false);
  const [search,setSearch]=useState(""); const [busy,setBusy]=useState(false);

  useEffect(()=>{
    const link=document.createElement("link"); link.rel="stylesheet"; link.href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css"; document.head.appendChild(link);
    if (window.L){init();return;}
    const s=document.createElement("script"); s.src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"; s.onload=()=>setTimeout(init,100); document.head.appendChild(s);
  },[]);

  const init=()=>{
    if (!mapRef.current||leafletMap.current) return;
    const L=window.L;
    leafletMap.current=L.map(mapRef.current).setView([46.5,2.5],5);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"© OpenStreetMap"}).addTo(leafletMap.current);
  };

  useEffect(()=>{
    const L=window.L; if (!leafletMap.current||!L) return;
    markersRef.current.forEach(m=>m.remove()); markersRef.current=[];
    if (polyRef.current){polyRef.current.remove();polyRef.current=null;}
    const sorted=[...stops].sort((a,b)=>(a.date||"")<(b.date||"")?-1:1);
    const coords=[]; const colMap={start:"#16a34a",stop:"#e8892b",end:"#ef4444"};
    sorted.forEach(stop=>{
      const lat=parseFloat(stop.lat),lng=parseFloat(stop.lng); if (isNaN(lat)||isNaN(lng)) return;
      coords.push([lat,lng]);
      const m=L.circleMarker([lat,lng],{radius:11,fillColor:colMap[stop.type]||"#e8892b",color:"white",weight:3,fillOpacity:1}).addTo(leafletMap.current).bindPopup(`<b>${stop.name}</b>${stop.description?`<br>${stop.description}`:""}${stop.date?`<br>📅 ${fmtShort(stop.date)}`:""}`);
      markersRef.current.push(m);
    });
    if (coords.length>=2) polyRef.current=L.polyline(coords,{color:"#e8892b",weight:3.5,opacity:0.7,dashArray:"12 6"}).addTo(leafletMap.current);
    if (coords.length>0) leafletMap.current.fitBounds(coords.length===1?L.latLng(coords[0]).toBounds(20000):L.latLngBounds(coords),{padding:[40,40]});
  },[stops]);

  const geocode=async()=>{ if (!search.trim()) return; setBusy(true); try { const res=await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(search)}&limit=1`); const json=await res.json(); if (json.length>0) setForm(f=>({...f,name:json[0].display_name.split(",")[0],lat:parseFloat(json[0].lat).toFixed(5),lng:parseFloat(json[0].lon).toFixed(5)})); } catch {} setBusy(false); };
  const addStop=()=>{ if (!form.name||!form.lat||!form.lng) return; const s=[...stops,{id:uid(),...form}]; setStops(s); update({...data,route:s}); setForm({name:"",lat:"",lng:"",date:"",description:"",type:"stop"}); setShowForm(false); };
  const removeStop=id=>{ const s=stops.filter(x=>x.id!==id); setStops(s); update({...data,route:s}); };
  const tCol={start:"#16a34a",stop:"#e8892b",end:"#ef4444"};
  const tLab={start:t.mStart,stop:t.mStop,end:t.mEnd};

  return (
    <div className="module">
      <ModuleHeader icon="🗺️" title={t.nav[4]} subtitle={`${stops.length} étape(s) tracée(s)`}
        actions={<Btn onClick={()=>setShowForm(s=>!s)}>+ {t.mAddStop}</Btn>}
      />
      <div style={{ display:"grid", gridTemplateColumns:"1fr 280px", gap:24 }}>
        <div>
          <div ref={mapRef} style={{ height:440, borderRadius:16, overflow:"hidden", border:"2px solid #e4ddd2", boxShadow:"0 4px 20px rgba(26,39,68,0.1)" }} />
          {showForm && (
            <div className="card card-pop" style={{ padding:20, marginTop:16, border:"2px solid #e8892b" }}>
              <div style={{ display:"flex", gap:8, marginBottom:14 }}>
                <input value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key==="Enter"&&geocode()} placeholder={t.mSearch} />
                <Btn onClick={geocode} disabled={busy}>{busy?"…":"🔍 "+t.mSearchBtn}</Btn>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr 1fr", gap:10, marginBottom:10 }}>
                <div><label>{t.mName} *</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Rome" /></div>
                <div><label>{t.mLat} *</label><input value={form.lat} onChange={e=>setForm({...form,lat:e.target.value})} /></div>
                <div><label>{t.mLng} *</label><input value={form.lng} onChange={e=>setForm({...form,lng:e.target.value})} /></div>
                <div><label>Type</label><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="start">{t.mStart}</option><option value="stop">{t.mStop}</option><option value="end">{t.mEnd}</option></select></div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 2fr", gap:10, marginBottom:12 }}>
                <div><label>{t.mDate}</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} /></div>
                <div><label>{t.mDesc}</label><input value={form.description} onChange={e=>setForm({...form,description:e.target.value})} /></div>
              </div>
              <div style={{ display:"flex", gap:8 }}><Btn onClick={addStop}>✓ Ajouter</Btn><Btn v="ghost" onClick={()=>setShowForm(false)}>{t.cancel}</Btn></div>
            </div>
          )}
        </div>
        <div>
          <h3 className="section-title" style={{ fontSize:17 }}>Étapes ({stops.length})</h3>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {[...stops].sort((a,b)=>(a.date||"")<(b.date||"")?-1:1).map(stop=>(
              <div key={stop.id} className="card" style={{ padding:"12px 14px" }}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <div style={{ width:11, height:11, borderRadius:"50%", background:tCol[stop.type], outline:`3px solid ${tCol[stop.type]}40`, flexShrink:0 }} />
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:700, fontSize:13.5, color:"#1a2744" }}>{stop.name}</div>
                    <div style={{ fontSize:11, color:"#a09280" }}>{tLab[stop.type]}{stop.date?` · ${fmtShort(stop.date)}`:""}</div>
                  </div>
                  <Btn v="danger" onClick={()=>removeStop(stop.id)} style={{ padding:"3px 8px", fontSize:11 }}>✕</Btn>
                </div>
              </div>
            ))}
            {stops.length===0 && <div style={{ textAlign:"center", color:"#ccc", padding:28, fontSize:13 }}>Aucune étape</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// TASKS (improved)
// ════════════════════════════════════════════════════════════════
function TasksModule({ data, update, t }) {
  const [groups, setGroups] = useState(data.groups||[]);
  const [tasks, setTasks] = useState(data.tasks||[]);
  const [newGroup, setNewGroup] = useState("");
  const [taskForm, setTaskForm] = useState({ title:"", groupId:"", dueDate:"", deliverable:"" });
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [activeGroup, setActiveGroup] = useState(null);

  const save = () => update({...data,groups,tasks});
  const addGroup = () => { if (!newGroup.trim()) return; setGroups(g=>[...g,{id:uid(),name:newGroup,memberIds:[]}]); setNewGroup(""); };
  const removeGroup = id => setGroups(g=>g.filter(x=>x.id!==id));
  const toggleMember = (groupId,studentId) => setGroups(g=>g.map(x=>x.id===groupId?{...x,memberIds:x.memberIds.includes(studentId)?x.memberIds.filter(m=>m!==studentId):[...x.memberIds,studentId]}:x));
  const addTask = () => { if (!taskForm.title) return; setTasks(tt=>[...tt,{id:uid(),...taskForm,done:false}]); setTaskForm({title:"",groupId:"",dueDate:"",deliverable:""}); setShowTaskForm(false); };
  const toggleTask = id => setTasks(tt=>tt.map(x=>x.id===id?{...x,done:!x.done}:x));
  const removeTask = id => setTasks(tt=>tt.filter(x=>x.id!==id));
  const students = data.students||[];

  const groupProgress = gid => {
    const gt = tasks.filter(x=>x.groupId===gid);
    return gt.length ? Math.round(gt.filter(x=>x.done).length/gt.length*100) : 0;
  };

  const visibleTasks = activeGroup ? tasks.filter(x=>x.groupId===activeGroup) : tasks;

  return (
    <div className="module">
      <ModuleHeader icon="📋" title={t.nav[5]} subtitle={`${groups.length} groupe(s) · ${tasks.filter(x=>x.done).length}/${tasks.length} tâches terminées`}
        actions={<><Btn onClick={()=>setShowTaskForm(true)}>+ {t.tAddTask}</Btn><Btn v="secondary" onClick={save}>💾 {t.save}</Btn></>}
      />
      <div style={{ display:"grid", gridTemplateColumns:"320px 1fr", gap:24 }}>
        {/* Groups panel */}
        <div>
          <div style={{ display:"flex", gap:8, marginBottom:14 }}>
            <input value={newGroup} onChange={e=>setNewGroup(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addGroup()} placeholder={t.tGroupName} />
            <Btn onClick={addGroup} style={{ flexShrink:0 }}>+</Btn>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            <div onClick={()=>setActiveGroup(null)} className="card" style={{ padding:"12px 16px", cursor:"pointer", border:activeGroup===null?"2px solid #e8892b":"2px solid transparent" }}>
              <div style={{ fontWeight:700, color:"#1a2744", fontSize:13 }}>📋 Toutes les tâches ({tasks.length})</div>
            </div>
            {groups.map(g=>{
              const prog=groupProgress(g.id);
              const members=g.memberIds.map(id=>students.find(s=>s.id===id)?.name).filter(Boolean);
              return (
                <div key={g.id} className="card" onClick={()=>setActiveGroup(g.id)} style={{ padding:16, cursor:"pointer", border:activeGroup===g.id?"2px solid #e8892b":"2px solid transparent" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                    <span style={{ fontWeight:700, color:"#1a2744", fontSize:13 }}>📁 {g.name}</span>
                    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                      <span style={{ fontSize:12, fontWeight:700, color:"#16a34a" }}>{prog}%</span>
                      <Btn v="danger" cls="no-print" onClick={e=>{e.stopPropagation();removeGroup(g.id);}} style={{ padding:"3px 8px", fontSize:11 }}>✕</Btn>
                    </div>
                  </div>
                  <div className="progress-bar" style={{ height:5, marginBottom:8 }}>
                    <div className="progress-fill" style={{ width:`${prog}%` }} />
                  </div>
                  {/* Member chips */}
                  <div className="no-print" style={{ display:"flex", flexWrap:"wrap", gap:5, marginBottom:members.length?6:0 }}>
                    {students.map(s=>(
                      <button key={s.id} onClick={e=>{e.stopPropagation();toggleMember(g.id,s.id);}} style={{ padding:"3px 9px", border:"none", borderRadius:20, cursor:"pointer", fontFamily:"'DM Sans'", fontSize:11, fontWeight:700, transition:"all 0.15s", background:g.memberIds.includes(s.id)?"#1a2744":"#f0ebe2", color:g.memberIds.includes(s.id)?"white":"#777" }}>{s.name}</button>
                    ))}
                    {students.length===0 && <span style={{ fontSize:12, color:"#bbb" }}>Ajoutez des élèves</span>}
                  </div>
                  {members.length>0 && <div style={{ fontSize:11, color:"#a09280" }}>👥 {members.join(", ")}</div>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Tasks panel */}
        <div>
          {showTaskForm && (
            <div className="card no-print card-pop" style={{ padding:18, marginBottom:16, border:"2px solid #e8892b" }}>
              <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:12 }}>
                <div><label>{t.tTask} *</label><input value={taskForm.title} onChange={e=>setTaskForm({...taskForm,title:e.target.value})} placeholder="Préparer la présentation du pays..." /></div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                  <div><label>{t.tAssign}</label><select value={taskForm.groupId} onChange={e=>setTaskForm({...taskForm,groupId:e.target.value})}><option value="">— Tous —</option>{groups.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></div>
                  <div><label>{t.tDue}</label><input type="date" value={taskForm.dueDate} onChange={e=>setTaskForm({...taskForm,dueDate:e.target.value})} /></div>
                </div>
                <div><label>{t.tDeliv}</label><input value={taskForm.deliverable} onChange={e=>setTaskForm({...taskForm,deliverable:e.target.value})} placeholder="Ex: Diaporama 10 slides" /></div>
              </div>
              <div style={{ display:"flex", gap:8 }}><Btn onClick={addTask}>✓ Ajouter</Btn><Btn v="ghost" onClick={()=>setShowTaskForm(false)}>{t.cancel}</Btn></div>
            </div>
          )}

          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {visibleTasks.map((task,i)=>{
              const group=groups.find(g=>g.id===task.groupId);
              const members=group?group.memberIds.map(id=>students.find(s=>s.id===id)?.name).filter(Boolean):[];
              const overdue=task.dueDate&&!task.done&&new Date(task.dueDate)<new Date();
              return (
                <div key={task.id} className="card fadeUp" style={{ padding:"14px 16px", opacity:task.done?0.55:1, borderLeft:overdue?"3px solid #ef4444":task.done?"3px solid #16a34a":"3px solid transparent", animationDelay:`${i*0.03}s` }}>
                  <div style={{ display:"flex", alignItems:"flex-start", gap:10 }}>
                    <input type="checkbox" className="cb" style={{ marginTop:3 }} checked={task.done} onChange={()=>toggleTask(task.id)} />
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:700, fontSize:14, color:"#1a2744", textDecoration:task.done?"line-through":"none" }}>{task.title}</div>
                      <div style={{ display:"flex", gap:12, marginTop:4, flexWrap:"wrap" }}>
                        {group && <span style={{ fontSize:12, color:"#888" }}>📁 {group.name}{members.length>0?` · ${members.join(", ")}`:""}</span>}
                        {task.deliverable && <span style={{ fontSize:12, color:"#e8892b", fontWeight:600 }}>📦 {task.deliverable}</span>}
                        {task.dueDate && <span style={{ fontSize:12, color:overdue?"#ef4444":"#a09280" }}>📅 {fmtShort(task.dueDate)}{overdue?" ⚠️":""}</span>}
                      </div>
                    </div>
                    <Btn v="danger" cls="no-print" onClick={()=>removeTask(task.id)} style={{ padding:"4px 9px", fontSize:11 }}>✕</Btn>
                  </div>
                </div>
              );
            })}
            {visibleTasks.length===0 && <Empty icon="📋" text="Aucune tâche dans ce groupe." />}
          </div>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// FAMILY FORM
// ════════════════════════════════════════════════════════════════
function FamilyModule({ data, update, t }) {
  const [form,setForm]=useState(data.family||{});
  const [newDoc,setNewDoc]=useState("");
  const mob=data.mobility;
  const save=()=>update({...data,family:form});
  const addDoc=()=>{ if (!newDoc.trim()) return; setForm(f=>({...f,documents:[...(f.documents||[]),newDoc]})); setNewDoc(""); };
  const removeDoc=i=>setForm(f=>({...f,documents:f.documents.filter((_,idx)=>idx!==i)}));
  const fmtD=d=>d?fmtShort(d):"_______________";
  const Line=()=><div style={{ borderBottom:"1.5px solid #1a2744", height:28, marginBottom:6 }} />;
  const DotLine=()=><div style={{ borderBottom:"1.5px dashed #c9b99a", height:28, marginBottom:6 }} />;

  return (
    <div className="module">
      <ModuleHeader icon="📝" title={t.nav[6]}
        actions={<><Btn v="secondary" onClick={save}>💾 {t.save}</Btn><Btn v="outline" onClick={()=>window.print()}>🖨️ {t.print}</Btn></>}
      />
      <div className="card no-print" style={{ padding:26, marginBottom:24 }}>
        <h3 className="section-title" style={{ fontSize:17 }}>Contenu (côté école)</h3>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
          <div style={{ gridColumn:"1/-1" }}><label>{t.fTrip}</label><textarea rows={3} value={form.trip||""} onChange={e=>setForm({...form,trip:e.target.value})} /></div>
          <div style={{ gridColumn:"1/-1" }}><label>{t.fObj}</label><textarea rows={2} value={form.objectives||""} onChange={e=>setForm({...form,objectives:e.target.value})} /></div>
          <div><label>{t.fAcco}</label><input value={form.accommodation||""} onChange={e=>setForm({...form,accommodation:e.target.value})} /></div>
          <div><label>{t.fTransp}</label><input value={form.transport||""} onChange={e=>setForm({...form,transport:e.target.value})} /></div>
          <div><label>{t.fMeals}</label><input value={form.meals||""} onChange={e=>setForm({...form,meals:e.target.value})} /></div>
          <div><label>{t.fCost}</label><input type="number" value={form.cost||""} onChange={e=>setForm({...form,cost:e.target.value})} /></div>
          <div><label>{t.fDead}</label><input type="date" value={form.deadline||""} onChange={e=>setForm({...form,deadline:e.target.value})} /></div>
          <div><label>{t.fContact}</label><input value={form.contact||""} onChange={e=>setForm({...form,contact:e.target.value})} /></div>
        </div>
        <div style={{ marginTop:14 }}>
          <label>{t.fDocs}</label>
          <div style={{ display:"flex", gap:8, marginBottom:8 }}><input value={newDoc} onChange={e=>setNewDoc(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addDoc()} placeholder="Ex: Carte d'identité..." /><Btn onClick={addDoc}>+</Btn></div>
          {(form.documents||[]).map((doc,i)=>(<div key={i} style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 0", borderBottom:"1px solid #f0ece4" }}><span style={{ flex:1, fontSize:13 }}>▸ {doc}</span><Btn v="danger" onClick={()=>removeDoc(i)} style={{ padding:"3px 8px", fontSize:11 }}>✕</Btn></div>))}
        </div>
      </div>

      {/* Printable */}
      <div className="card" style={{ padding:40 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", borderBottom:"3px solid #1a2744", paddingBottom:16, marginBottom:24 }}>
          <div><div style={{ fontFamily:"'Playfair Display'", fontSize:28, fontWeight:800, color:"#1a2744" }}>✈ {mob.school||"Mon École"}</div><div style={{ fontSize:13, color:"#888", marginTop:2 }}>{mob.type==="erasmus"?"Erasmus+":"Voyage scolaire"} — {mob.name||"Mobilité internationale"}</div></div>
          <div style={{ textAlign:"right", fontSize:13, color:"#666" }}>{mob.startDate&&mob.endDate&&<div style={{ fontWeight:700 }}>{fmtShort(mob.startDate)} → {fmtShort(mob.endDate)}</div>}{mob.destination&&<div>📍 {mob.destination}{mob.country?`, ${mob.country}`:""}</div>}</div>
        </div>
        <h2 style={{ fontFamily:"'Playfair Display'", fontSize:24, color:"#1a2744", marginBottom:20 }}>Information aux familles</h2>
        {form.trip&&<div style={{ marginBottom:14 }}><div style={{ fontWeight:700, fontSize:11, textTransform:"uppercase", letterSpacing:"0.5px", color:"#e8892b", marginBottom:4 }}>Description du voyage</div><div style={{ fontSize:14, color:"#444", lineHeight:1.7 }}>{form.trip}</div></div>}
        {form.objectives&&<div style={{ marginBottom:14 }}><div style={{ fontWeight:700, fontSize:11, textTransform:"uppercase", letterSpacing:"0.5px", color:"#e8892b", marginBottom:4 }}>Objectifs</div><div style={{ fontSize:14, color:"#444", lineHeight:1.7 }}>{form.objectives}</div></div>}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, margin:"18px 0" }}>
          {[["🏨 Hébergement",form.accommodation],["🚌 Transport",form.transport],["🍽️ Repas",form.meals]].filter(([,v])=>v).map(([l,v])=>(<div key={l} style={{ padding:"12px 16px", background:"#f5f0e8", borderRadius:10 }}><div style={{ fontWeight:700, fontSize:11, color:"#888", marginBottom:4 }}>{l}</div><div style={{ fontSize:13 }}>{v}</div></div>))}
        </div>
        {(form.cost||form.deadline||form.contact)&&(<div style={{ background:"#1a2744", color:"white", padding:"14px 20px", borderRadius:10, marginBottom:20, display:"flex", gap:24, flexWrap:"wrap", fontSize:13 }}>{form.cost&&<div>💶 <strong>Coût : {form.cost} €</strong></div>}{form.deadline&&<div>📅 <strong>Date limite : {fmtD(form.deadline)}</strong></div>}{form.contact&&<div>📞 <strong>{form.contact}</strong></div>}</div>)}
        {(form.documents||[]).length>0&&(<div style={{ marginBottom:24 }}><div style={{ fontWeight:700, fontSize:11, textTransform:"uppercase", color:"#e8892b", marginBottom:8 }}>Documents à fournir</div>{form.documents.map((doc,i)=><div key={i} style={{ fontSize:13, padding:"5px 0", borderBottom:"1px dotted #e0d9cc" }}>▸ {doc}</div>)}</div>)}
        <div style={{ borderTop:"2px dashed #1a2744", paddingTop:22, marginTop:24 }}>
          <div style={{ fontFamily:"'Playfair Display'", fontSize:17, color:"#1a2744", marginBottom:18 }}>✂ À retourner avant le {fmtD(form.deadline)}</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:16 }}>
            {["NOM de l'élève","Prénom","Classe","Date de naissance"].map(l=>(<div key={l}><div style={{ fontSize:11, color:"#888", fontWeight:700, marginBottom:4 }}>{l} :</div><Line /></div>))}
          </div>
          <div style={{ marginBottom:14 }}><div style={{ fontSize:11, color:"#888", fontWeight:700, marginBottom:4 }}>Allergies / Régime particulier :</div><DotLine /><DotLine /></div>
          <div style={{ marginBottom:14 }}><div style={{ fontSize:11, color:"#888", fontWeight:700, marginBottom:4 }}>Informations médicales :</div><DotLine /><DotLine /></div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:16 }}>
            <div><div style={{ fontSize:11, color:"#888", fontWeight:700, marginBottom:4 }}>Contact urgence :</div><Line /></div>
            <div><div style={{ fontSize:11, color:"#888", fontWeight:700, marginBottom:4 }}>Téléphone :</div><Line /></div>
          </div>
          <div style={{ background:"#f5f0e8", padding:"14px 18px", borderRadius:10, marginBottom:18, fontSize:13, lineHeight:1.7, color:"#444" }}>
            <strong>Autorisation parentale :</strong> Je soussigné(e), autorise mon enfant à participer au voyage {mob.name?`"${mob.name}"`:""} {mob.destination?`à ${mob.destination}`:""} du {fmtD(mob.startDate)} au {fmtD(mob.endDate)}.
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 2fr", gap:24 }}>
            <div><div style={{ fontSize:11, color:"#888", fontWeight:700, marginBottom:4 }}>Date :</div><Line /></div>
            <div><div style={{ fontSize:11, color:"#888", fontWeight:700, marginBottom:4 }}>Signature :</div><Line /></div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// PARTNERS (NEW)
// ════════════════════════════════════════════════════════════════
function PartnersModule({ data, update, t }) {
  const [partners, setPartners] = useState(data.partners||[]);
  const [form, setForm] = useState({ name:"", country:"", city:"", contact:"", email:"", phone:"", language:"", type:t.ptTypes[0], notes:"" });
  const [showForm, setShowForm] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const persist = pp => { setPartners(pp); update({...data,partners:pp}); };
  const add = () => { if (!form.name) return; persist([...partners,{id:uid(),...form}]); setForm({name:"",country:"",city:"",contact:"",email:"",phone:"",language:"",type:t.ptTypes[0],notes:""}); setShowForm(false); };
  const remove = id => persist(partners.filter(x=>x.id!==id));

  const typeColors = { [t.ptTypes[0]]:"#8b5cf6", [t.ptTypes[1]]:"#3b82f6", [t.ptTypes[2]]:"#e8892b", [t.ptTypes[3]]:"#10b981", [t.ptTypes[4]]:"#ef4444" };

  return (
    <div className="module">
      <ModuleHeader icon="🤝" title={t.nav[7]} subtitle={`${partners.length} partenaire(s) référencé(s)`}
        actions={<><Btn onClick={()=>setShowForm(s=>!s)}>+ {t.ptAddPartner}</Btn><Btn v="secondary" onClick={()=>update({...data,partners})}>💾 {t.save}</Btn></>}
      />
      {showForm && (
        <div className="card card-pop" style={{ padding:24, marginBottom:24, border:"2px solid #e8892b" }}>
          <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr", gap:12, marginBottom:12 }}>
            <div><label>{t.ptName} *</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Escola Secundária..." /></div>
            <div><label>{t.ptCountry}</label><input value={form.country} onChange={e=>setForm({...form,country:e.target.value})} placeholder="Portugal" /></div>
            <div><label>{t.ptCity}</label><input value={form.city} onChange={e=>setForm({...form,city:e.target.value})} placeholder="Lisbonne" /></div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:12, marginBottom:12 }}>
            <div><label>{t.ptContact}</label><input value={form.contact} onChange={e=>setForm({...form,contact:e.target.value})} placeholder="Nom Prénom" /></div>
            <div><label>{t.ptEmail}</label><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="contact@ecole.pt" /></div>
            <div><label>{t.ptPhone}</label><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></div>
            <div><label>{t.ptLang}</label><input value={form.language} onChange={e=>setForm({...form,language:e.target.value})} placeholder="Anglais / Portugais" /></div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 2fr", gap:12, marginBottom:12 }}>
            <div><label>{t.ptType}</label><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>{t.ptTypes.map(tp=><option key={tp}>{tp}</option>)}</select></div>
            <div><label>{t.ptNotes}</label><input value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Notes..." /></div>
          </div>
          <div style={{ display:"flex", gap:8 }}><Btn onClick={add}>✓ Ajouter</Btn><Btn v="ghost" onClick={()=>setShowForm(false)}>{t.cancel}</Btn></div>
        </div>
      )}

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(340px,1fr))", gap:16 }}>
        {partners.map((p,i)=>{
          const col = typeColors[p.type]||"#888";
          const isExp = expanded===p.id;
          return (
            <div key={p.id} className="card fadeUp" style={{ overflow:"hidden", animationDelay:`${i*0.05}s` }}>
              <div style={{ height:4, background:col }} />
              <div style={{ padding:20 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                  <div>
                    <div style={{ fontFamily:"'Playfair Display'", fontWeight:700, fontSize:17, color:"#1a2744" }}>{p.name}</div>
                    {(p.city||p.country) && <div style={{ fontSize:12, color:"#a09280" }}>📍 {[p.city,p.country].filter(Boolean).join(", ")}</div>}
                  </div>
                  <span className="tag" style={{ background:`${col}20`, color:col, flexShrink:0 }}>{p.type}</span>
                </div>
                {p.contact && <div style={{ fontSize:13, color:"#555", marginBottom:4 }}>👤 {p.contact}</div>}
                {p.language && <div style={{ fontSize:12, color:"#a09280", marginBottom:8 }}>🗣️ {p.language}</div>}

                {isExp && (
                  <div className="card-pop" style={{ marginTop:10, paddingTop:10, borderTop:"1px dashed #e4ddd2" }}>
                    {p.email && <div style={{ fontSize:13, marginBottom:4 }}>📧 <a href={`mailto:${p.email}`} style={{ color:"#3b82f6" }}>{p.email}</a></div>}
                    {p.phone && <div style={{ fontSize:13, marginBottom:4 }}>📞 {p.phone}</div>}
                    {p.notes && <div style={{ fontSize:13, color:"#666", marginTop:8, lineHeight:1.6 }}>📝 {p.notes}</div>}
                  </div>
                )}

                <div style={{ display:"flex", gap:8, marginTop:12 }}>
                  <Btn v="ghost" onClick={()=>setExpanded(isExp?null:p.id)} style={{ flex:1, justifyContent:"center", fontSize:12 }}>{isExp?"▲ Moins":"▼ Plus"}</Btn>
                  <Btn v="danger" onClick={()=>remove(p.id)} style={{ padding:"7px 12px", fontSize:12 }}>✕</Btn>
                </div>
              </div>
            </div>
          );
        })}
        {partners.length===0 && <div style={{ gridColumn:"1/-1" }}><Empty icon="🤝" text={`Ajoutez vos écoles partenaires et prestataires.`} /></div>}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// JOURNAL DE BORD (NEW) — with AI generation
// ════════════════════════════════════════════════════════════════
function JournalModule({ data, update, t }) {
  const [entries, setEntries] = useState(data.journal||[]);
  const [form, setForm] = useState({ date:"", title:"", content:"", mood:"😊" });
  const [showForm, setShowForm] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [aiText, setAiText] = useState("");
  const [showAI, setShowAI] = useState(false);

  const persist = ee => { setEntries(ee); update({...data,journal:ee}); };
  const add = () => { if (!form.content) return; persist([...entries,{id:uid(),...form}]); setForm({date:"",title:"",content:"",mood:"😊"}); setShowForm(false); };
  const remove = id => persist(entries.filter(x=>x.id!==id));

  const hasPlanning = (data.planning||[]).length>0 && (data.planning||[]).some(d=>d.activities&&d.activities.length>0);

  const generateJournal = async () => {
    if (!hasPlanning) return;
    setGenerating(true); setShowAI(true); setAiText("");
    const mob = data.mobility;
    const planText = (data.planning||[]).map((day,i)=>{
      const acts = day.activities.map(a=>`    • ${a.time?a.time+" ":""} ${a.title}${a.location?" à "+a.location:""}${a.description?" ("+a.description+")":""}`).join("\n");
      return `Jour ${i+1}${day.title?" — "+day.title:""}${day.date?" ("+day.date+")":""}:\n${acts||"    (aucune activité)"}`
    }).join("\n\n");

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          messages:[{
            role:"user",
            content:`Tu es un assistant pédagogique créatif. Génère un journal de bord rédigé à la première personne, du point de vue enthousiaste d'un(e) lycéen(ne) participant(e) à ce voyage.

Voyage : ${mob.name||"Mobilité scolaire"} — ${mob.destination||"Europe"}${mob.country?", "+mob.country:""}
Type : ${mob.type==="erasmus"?"Erasmus+":"Voyage scolaire"}
Dates : ${mob.startDate||"?"} au ${mob.endDate||"?"}

Programme :
${planText}

Rédige un paragraphe par jour (5-7 phrases), en première personne. Chaque jour commence par un titre entre guillemets français («  ») sur sa propre ligne, suivi d'un saut de ligne, puis du texte. Mentionne les activités concrètes, les lieux, les émotions et les découvertes culturelles. Termine par une phrase sur les apprentissages. Style vivant, authentique, avec quelques mots dans la langue du pays visité. Commence directement par «Jour 1» sans introduction.`
          }]
        })
      });
      const json = await res.json();
      setAiText(json.content?.find(c=>c.type==="text")?.text || "Erreur de génération.");
    } catch { setAiText("Erreur réseau. Veuillez réessayer."); }
    setGenerating(false);
  };

  const sorted = [...entries].sort((a,b)=>(a.date||"")<(b.date||"")?-1:1);

  return (
    <div className="module">
      <ModuleHeader icon="📓" title={t.jTitle} subtitle={`${entries.length} entrée(s) rédigée(s)`}
        actions={<>
          <Btn v="outline" onClick={()=>window.print()}>🖨️ {t.print}</Btn>
          <Btn v="success" onClick={generateJournal} disabled={!hasPlanning||generating}>
            {generating?<><span className="spinner" />  {t.jGenerating}</>:t.jGenerateAI}
          </Btn>
          <Btn onClick={()=>setShowForm(s=>!s)}>+ {t.jAddEntry}</Btn>
          <Btn v="secondary" onClick={()=>update({...data,journal:entries})}>💾 {t.save}</Btn>
        </>}
      />

      {!hasPlanning && (
        <div style={{ padding:"14px 18px", background:"#fef3c7", borderRadius:12, marginBottom:20, fontSize:13, color:"#d97706", display:"flex", alignItems:"center", gap:10 }}>
          ✨ <span><strong>{t.jAIHint}</strong> {t.jNoPlanning}</span>
        </div>
      )}

      {showForm && (
        <div className="card card-pop" style={{ padding:22, marginBottom:20, border:"2px solid #e8892b" }}>
          <div style={{ display:"grid", gridTemplateColumns:"160px 1fr 180px", gap:12, marginBottom:12 }}>
            <div><label>{t.jDate}</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} /></div>
            <div><label>{t.jEntryTitle}</label><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Première journée à Lisbonne..." /></div>
            <div><label>{t.jMood}</label>
              <div style={{ display:"flex", gap:6, flexWrap:"wrap", paddingTop:4 }}>
                {t.jMoods.map(m=><button key={m} onClick={()=>setForm({...form,mood:m})} style={{ fontSize:22, border:"none", background:form.mood===m?"#f5f0e8":"transparent", borderRadius:8, cursor:"pointer", padding:4, outline:form.mood===m?"2px solid #e8892b":"none" }}>{m}</button>)}
              </div>
            </div>
          </div>
          <div style={{ marginBottom:12 }}><label>{t.jContent} *</label><textarea rows={5} value={form.content} onChange={e=>setForm({...form,content:e.target.value})} placeholder="Aujourd'hui nous avons..." /></div>
          <div style={{ display:"flex", gap:8 }}><Btn onClick={add}>✓ Ajouter</Btn><Btn v="ghost" onClick={()=>setShowForm(false)}>{t.cancel}</Btn></div>
        </div>
      )}

      {/* AI Result */}
      {showAI && (
        <div className="card" style={{ padding:28, marginBottom:24, borderLeft:"5px solid #16a34a", background:"linear-gradient(135deg,#f0fdf4,#dcfce7)" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <h3 style={{ fontFamily:"'Playfair Display'", fontSize:20, color:"#15803d", margin:0 }}>✨ {t.jAIResult}</h3>
            <Btn v="ghost" onClick={()=>setShowAI(false)} style={{ fontSize:12 }}>✕ Fermer</Btn>
          </div>
          {generating ? (
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {[1,2,3].map(i=><div key={i} className="shimmer" style={{ height:16, width:`${85-i*8}%` }} />)}
              <div style={{ fontSize:13, color:"#16a34a", fontWeight:600, marginTop:8, animation:"pulse 1.5s infinite" }}>Rédaction en cours par l'IA...</div>
            </div>
          ) : (
            <div style={{ fontSize:14, lineHeight:1.9, color:"#1a3a2a", whiteSpace:"pre-wrap", fontFamily:"'Playfair Display'", fontStyle:"italic" }}>{aiText}</div>
          )}
          {!generating && aiText && (
            <div style={{ marginTop:16, display:"flex", gap:10 }}>
              <Btn v="success" onClick={()=>{
                const lines = aiText.split("\n").filter(Boolean);
                const newEntry = { id:uid(), date:data.mobility.startDate||"", title:"Journal généré par l'IA ✨", content:aiText, mood:"🤩" };
                persist([...entries,newEntry]); setShowAI(false);
              }}>💾 Sauvegarder dans le journal</Btn>
              <Btn v="outline" onClick={()=>navigator.clipboard?.writeText(aiText)}>📋 Copier le texte</Btn>
            </div>
          )}
        </div>
      )}

      {/* Manual entries */}
      <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
        {sorted.map((entry,i)=>(
          <div key={entry.id} className="card fadeUp" style={{ padding:24, animationDelay:`${i*0.04}s` }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
              <div>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <span style={{ fontSize:26 }}>{entry.mood}</span>
                  <span style={{ fontFamily:"'Playfair Display'", fontSize:20, fontWeight:700, color:"#1a2744" }}>{entry.title||"Sans titre"}</span>
                </div>
                {entry.date && <div style={{ fontSize:12, color:"#a09280", marginTop:4 }}>📅 {fmtDate(entry.date)}</div>}
              </div>
              <Btn v="danger" cls="no-print" onClick={()=>remove(entry.id)} style={{ padding:"5px 10px", fontSize:12 }}>✕</Btn>
            </div>
            <div style={{ fontSize:14, lineHeight:1.85, color:"#444", whiteSpace:"pre-wrap", fontStyle:entry.content.length>100?"italic":"normal" }}>{entry.content}</div>
          </div>
        ))}
        {entries.length===0 && !showAI && <Empty icon="📓" text="Aucune entrée. Rédigez manuellement ou générez avec l'IA à partir du planning." />}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// DOCUMENTS (NEW)
// ════════════════════════════════════════════════════════════════
function DocumentsModule({ data, update, t }) {
  const [docs, setDocs] = useState(data.documents||[]);
  const [form, setForm] = useState({ name:"", category:t.dCats[0], status:t.dStatuses[0], dueDate:"", note:"" });
  const [showForm, setShowForm] = useState(false);

  const persist = dd => { setDocs(dd); update({...data,documents:dd}); };
  const add = () => { if (!form.name) return; persist([...docs,{id:uid(),...form}]); setForm({name:"",category:t.dCats[0],status:t.dStatuses[0],dueDate:"",note:""}); setShowForm(false); };
  const remove = id => persist(docs.filter(x=>x.id!==id));
  const cycleStatus = id => {
    const statuses = t.dStatuses;
    persist(docs.map(x=>x.id===id?{...x,status:statuses[(statuses.indexOf(x.status)+1)%statuses.length]}:x));
  };

  const statusColor = { [t.dStatuses[0]]:"#ef4444", [t.dStatuses[1]]:"#f59e0b", [t.dStatuses[2]]:"#16a34a", [t.dStatuses[3]]:"#6b7280" };
  const statusIcon = { [t.dStatuses[0]]:"❌", [t.dStatuses[1]]:"📥", [t.dStatuses[2]]:"✅", [t.dStatuses[3]]:"📦" };

  const byCat = t.dCats.map(cat=>({ cat, items:docs.filter(d=>d.category===cat) })).filter(x=>x.items.length>0);

  return (
    <div className="module">
      <ModuleHeader icon="📎" title={t.nav[9]} subtitle={`${docs.length} document(s) · ${docs.filter(d=>d.status===t.dStatuses[2]).length} validé(s)`}
        actions={<><Btn onClick={()=>setShowForm(s=>!s)}>+ {t.dAddDoc}</Btn><Btn v="secondary" onClick={()=>update({...data,documents:docs})}>💾 {t.save}</Btn></>}
      />
      {showForm && (
        <div className="card card-pop" style={{ padding:20, marginBottom:20, border:"2px solid #e8892b" }}>
          <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr 1fr", gap:12, marginBottom:12 }}>
            <div><label>{t.dName} *</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Assurance rapatriement..." /></div>
            <div><label>{t.dCat}</label><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{t.dCats.map(c=><option key={c}>{c}</option>)}</select></div>
            <div><label>{t.dStatus}</label><select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>{t.dStatuses.map(s=><option key={s}>{s}</option>)}</select></div>
            <div><label>{t.dDate}</label><input type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})} /></div>
          </div>
          <div style={{ marginBottom:12 }}><label>{t.dNote}</label><input value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="Note optionnelle..." /></div>
          <div style={{ display:"flex", gap:8 }}><Btn onClick={add}>✓ Ajouter</Btn><Btn v="ghost" onClick={()=>setShowForm(false)}>{t.cancel}</Btn></div>
        </div>
      )}

      {/* Summary bar */}
      {docs.length>0 && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:24 }}>
          {t.dStatuses.map(s=>(
            <div key={s} className="card" style={{ padding:"14px 18px", borderTop:`3px solid ${statusColor[s]}` }}>
              <div style={{ fontSize:22 }}>{statusIcon[s]}</div>
              <div style={{ fontFamily:"'Playfair Display'", fontSize:24, fontWeight:800, color:statusColor[s] }}>{docs.filter(d=>d.status===s).length}</div>
              <div style={{ fontSize:12, color:"#a09280" }}>{s}</div>
            </div>
          ))}
        </div>
      )}

      {byCat.length>0 ? byCat.map(({cat,items})=>(
        <div key={cat} style={{ marginBottom:24 }}>
          <h3 style={{ fontFamily:"'Playfair Display'", fontSize:17, color:"#1a2744", marginBottom:12 }}>{cat}</h3>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {items.map((doc,i)=>{
              const col=statusColor[doc.status]||"#888";
              const overdue=doc.dueDate&&doc.status===t.dStatuses[0]&&new Date(doc.dueDate)<new Date();
              return (
                <div key={doc.id} className="card" style={{ padding:"13px 18px", display:"flex", alignItems:"center", gap:14, borderLeft:`3px solid ${col}` }}>
                  <span style={{ fontSize:20, flexShrink:0 }}>{statusIcon[doc.status]}</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:700, fontSize:14, color:"#1a2744" }}>{doc.name}</div>
                    <div style={{ display:"flex", gap:12, marginTop:3, fontSize:12, color:"#a09280", flexWrap:"wrap" }}>
                      {doc.dueDate && <span style={{ color:overdue?"#ef4444":"inherit" }}>📅 {fmtShort(doc.dueDate)}{overdue?" ⚠️":""}</span>}
                      {doc.note && <span>📝 {doc.note}</span>}
                    </div>
                  </div>
                  <button onClick={()=>cycleStatus(doc.id)} style={{ padding:"5px 12px", border:"none", borderRadius:20, cursor:"pointer", fontFamily:"'DM Sans'", fontWeight:700, fontSize:11, background:`${col}20`, color:col, transition:"all 0.15s" }}>{doc.status}</button>
                  <Btn v="danger" cls="no-print" onClick={()=>remove(doc.id)} style={{ padding:"4px 9px", fontSize:11 }}>✕</Btn>
                </div>
              );
            })}
          </div>
        </div>
      )) : <Empty icon="📎" text="Ajoutez les documents nécessaires à votre mobilité." />}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// NOTES D'ÉQUIPE (NEW)
// ════════════════════════════════════════════════════════════════
function NotesModule({ data, update, t }) {
  const [notes, setNotes] = useState(data.notes||[]);
  const [form, setForm] = useState({ author:"", content:"" });
  const [editing, setEditing] = useState(null);
  const bottomRef = useRef(null);

  const persist = nn => { setNotes(nn); update({...data,notes:nn}); };
  const add = () => {
    if (!form.content.trim()) return;
    persist([...notes,{id:uid(),author:form.author||"Anonyme",content:form.content,ts:new Date().toISOString()}]);
    setForm(f=>({...f,content:""}));
    setTimeout(()=>bottomRef.current?.scrollIntoView({behavior:"smooth"}),50);
  };
  const remove = id => persist(notes.filter(x=>x.id!==id));

  const fmtTs = ts => {
    const d=new Date(ts);
    return `${d.toLocaleDateString("fr-FR")} à ${d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}`;
  };

  const authorColors = {};
  const palette = ["#e8892b","#3b82f6","#16a34a","#8b5cf6","#ef4444","#f59e0b","#06b6d4"];
  notes.forEach(n=>{ if (!authorColors[n.author]) authorColors[n.author]=palette[Object.keys(authorColors).length%palette.length]; });

  return (
    <div className="module">
      <ModuleHeader icon="💬" title={t.nTeamNotes} subtitle={`${notes.length} message(s)`}
        actions={<Btn v="secondary" onClick={()=>update({...data,notes})}>💾 {t.save}</Btn>}
      />
      <div style={{ display:"grid", gridTemplateColumns:"1fr 280px", gap:24, alignItems:"start" }}>
        <div>
          <div className="card" style={{ padding:20, height:500, overflowY:"auto", display:"flex", flexDirection:"column", gap:12 }}>
            {notes.length===0 && <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", color:"#ccc", fontSize:14 }}>Aucun message pour l'instant…</div>}
            {notes.map((note,i)=>{
              const col=authorColors[note.author]||"#e8892b";
              return (
                <div key={note.id} className="fadeUp" style={{ display:"flex", gap:10, animationDelay:`${i*0.03}s` }}>
                  <div style={{ width:34, height:34, borderRadius:"50%", background:col, color:"white", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:13, flexShrink:0 }}>{(note.author||"?")[0].toUpperCase()}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", alignItems:"baseline", gap:8, marginBottom:5 }}>
                      <span style={{ fontWeight:700, fontSize:13, color:col }}>{note.author}</span>
                      <span style={{ fontSize:11, color:"#bbb" }}>{fmtTs(note.ts)}</span>
                    </div>
                    <div style={{ background:"#f9f6f0", borderRadius:"0 12px 12px 12px", padding:"10px 14px", fontSize:13.5, lineHeight:1.65, color:"#444", position:"relative" }}>
                      {note.content}
                      <Btn v="danger" cls="no-print" onClick={()=>remove(note.id)} style={{ position:"absolute", top:6, right:6, padding:"2px 7px", fontSize:10, opacity:0 }} cls="note-del">✕</Btn>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
          <div className="card no-print" style={{ padding:14, marginTop:12, display:"flex", gap:10 }}>
            <textarea rows={2} value={form.content} onChange={e=>setForm({...form,content:e.target.value})} onKeyDown={e=>{ if (e.key==="Enter"&&(e.ctrlKey||e.metaKey)) add(); }} placeholder={`${t.nContent} (Ctrl+Entrée pour envoyer)`} style={{ flex:1, resize:"none" }} />
            <Btn onClick={add} style={{ alignSelf:"flex-end" }}>Envoyer ➤</Btn>
          </div>
        </div>

        {/* Sidebar: author selector */}
        <div className="card no-print" style={{ padding:20 }}>
          <h3 style={{ fontFamily:"'Playfair Display'", fontSize:17, color:"#1a2744", marginBottom:14 }}>Votre identité</h3>
          <div style={{ marginBottom:16 }}><label>{t.nAuthor}</label><input value={form.author} onChange={e=>setForm({...form,author:e.target.value})} placeholder="Mme Dupont" /></div>
          <h3 style={{ fontFamily:"'Playfair Display'", fontSize:15, color:"#1a2744", marginBottom:12 }}>Participants actifs</h3>
          {Object.entries(authorColors).map(([name,col])=>(
            <div key={name} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
              <div style={{ width:28, height:28, borderRadius:"50%", background:col, color:"white", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:12 }}>{name[0].toUpperCase()}</div>
              <span style={{ fontSize:13, fontWeight:500, color:"#555" }}>{name}</span>
              <span className="tag" style={{ marginLeft:"auto", background:`${col}15`, color:col, fontSize:10 }}>{notes.filter(n=>n.author===name).length} msg</span>
            </div>
          ))}
          {Object.keys(authorColors).length===0 && <div style={{ fontSize:12, color:"#ccc" }}>Personne encore…</div>}
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// MAIN APP
// ════════════════════════════════════════════════════════════════
const MODULES = [
  { id:"home",     Comp:HomeModule },
  { id:"planning", Comp:PlanningModule },
  { id:"retro",    Comp:RetroModule },
  { id:"budget",   Comp:BudgetModule },
  { id:"map",      Comp:MapModule },
  { id:"tasks",    Comp:TasksModule },
  { id:"family",   Comp:FamilyModule },
  { id:"partners", Comp:PartnersModule },
  { id:"journal",  Comp:JournalModule },
  { id:"documents",Comp:DocumentsModule },
  { id:"notes",    Comp:NotesModule },
];

export default function App() {
  const [lang, setLang] = useState("fr");
  const [active, setActive] = useState("home");
  const [data, setData] = useState(INIT);
  const [loading, setLoading] = useState(true);
  const t = { ...T[lang], tagline:T[lang].tagline };

  useEffect(()=>{
    (async()=>{ try { const r=await window.storage.get(SK); if (r?.value) setData(JSON.parse(r.value)); } catch {} setLoading(false); })();
  },[]);

  const update = useCallback(async nd => {
    setData(nd);
    try { await window.storage.set(SK,JSON.stringify(nd)); } catch {}
  },[]);

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"100vh", fontFamily:"'DM Sans'", color:"#1a2744", fontSize:18 }}>
      <span style={{ animation:"pulse 1.5s infinite" }}>✈ Chargement…</span>
    </div>
  );

  const navItems = MODULES.map(({id},i)=>({ id, icon:t.navIcons[i], label:t.nav[i] }));
  const { Comp: ActiveComp } = MODULES.find(m=>m.id===active)||MODULES[0];

  return (
    <div style={{ display:"flex", height:"100vh", background:"#f2ede4" }}>
      <style>{CSS}</style>

      {/* ── SIDEBAR ── */}
      <div className="no-print" style={{ width:220, background:"linear-gradient(160deg,#1a2744 60%,#0e1b3a)", display:"flex", flexDirection:"column", flexShrink:0, boxShadow:"4px 0 30px rgba(0,0,0,0.25)" }}>
        {/* Logo */}
        <div style={{ padding:"22px 20px 16px", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ fontFamily:"'Playfair Display'", fontSize:21, color:"#e8892b", fontWeight:800, letterSpacing:"-0.3px" }}>✈ {t.app}</div>
          <div style={{ fontSize:10, color:"rgba(255,255,255,0.3)", marginTop:3, fontWeight:500, textTransform:"uppercase", letterSpacing:"0.8px" }}>{t.tagline}</div>
          {data.mobility.name && (
            <div style={{ marginTop:12, padding:"8px 12px", background:"rgba(232,137,43,0.12)", borderRadius:8, border:"1px solid rgba(232,137,43,0.2)" }}>
              <div style={{ fontSize:11, color:"#e8892b", fontWeight:700, marginBottom:2 }}>{data.mobility.name}</div>
              {data.mobility.destination && <div style={{ fontSize:10, color:"rgba(255,255,255,0.4)" }}>📍 {data.mobility.destination}</div>}
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:"8px 0", overflowY:"auto" }}>
          {navItems.map(({id,icon,label})=>(
            <div key={id} className={`nav-item${active===id?" active":""}`} onClick={()=>setActive(id)}>
              <span className="icon">{icon}</span>
              <span>{label}</span>
            </div>
          ))}
        </nav>

        {/* Lang switcher */}
        <div style={{ padding:"12px 16px", borderTop:"1px solid rgba(255,255,255,0.07)", display:"flex", gap:8 }}>
          {["fr","en"].map(l=>(
            <button key={l} onClick={()=>setLang(l)} style={{ flex:1, border:"none", borderRadius:8, padding:"7px 0", cursor:"pointer", fontFamily:"'DM Sans'", fontWeight:800, fontSize:12, background:lang===l?"#e8892b":"rgba(255,255,255,0.07)", color:lang===l?"white":"rgba(255,255,255,0.4)", transition:"all 0.18s", textTransform:"uppercase", letterSpacing:"0.5px" }}>{l}</button>
          ))}
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div style={{ flex:1, overflow:"auto", padding:"32px 40px" }}>
        <ActiveComp
          data={data}
          update={update}
          t={t}
          goJournal={()=>setActive("journal")}
        />
      </div>
    </div>
  );
}
