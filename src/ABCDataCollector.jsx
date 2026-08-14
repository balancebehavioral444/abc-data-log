import React, { useState, useEffect, useCallback } from "react";
import {
ArrowLeft, Check, History, ClipboardList, Settings, Plus, Trash2
} from "lucide-react";

// ---------- Config ----------

// Change this to your own admin code before real use. This unlocks the
// settings screen where clients, PINs, and target behaviors are edited.
// Keep it different from any client PIN.
const ADMIN_PIN = "9090";

const CONFIG_STORAGE_KEY = "abc-app-clients-v1";
const UNLOCK_KEY = "abc-app-unlocked-client";
const ADMIN_UNLOCK_KEY = "abc-app-admin-unlocked";

const ANTECEDENTS = [
"Given a demand/task",
"Transition",
"Told no / denied item",
"Attention removed",
"Unstructured / idle time",
"Other",
];

const CONSEQUENCES = [
"Redirected",
"Ignored (planned)",
"Given attention",
"Given a break",
"Item/activity removed",
"Other",
];

function defaultClients() {
  return [
    { id: "client-1", pin: "3001", label: "Client 1", targets: ["Target behavior 1", "Target behavior 2", "Target behavior 3"] },
    { id: "client-2", pin: "3002", label: "Client 2", targets: ["Aggression", "SIB", "Social Inappropriate"] },
    { id: "client-3", pin: "3003", label: "Client 3", targets: ["Aggression", "Verbal Aggression (threats)", "Combative Language", "Other (put in comments)"] },
    { id: "client-4", pin: "3004", label: "Client 4", targets: ["Aggression", "Socially Inappropriate", "Other (specify in comments)", "Property destruction"] },
    { id: "client-5", pin: "3005", label: "Client 5", targets: ["Grabbing", "Biting", "Other (in comments)"] },
    { id: "client-6", pin: "3006", label: "Client 6", targets: ["Target behavior 1", "Target behavior 2", "Target behavior 3"] },
    { id: "client-7", pin: "3007", label: "Client 7", targets: ["Target behavior 1", "Target behavior 2", "Target behavior 3"] },
    { id: "client-8", pin: "3008", label: "Client 8", targets: ["Target behavior 1", "Target behavior 2", "Target behavior 3"] },
    { id: "client-9", pin: "3009", label: "Client 9", targets: ["Target behavior 1", "Target behavior 2", "Target behavior 3"] },
    { id: "client-10", pin: "3010", label: "Client 10", targets: ["Target behavior 1", "Target behavior 2", "Target behavior 3"] },
  ];
}


function loadClients() {
try {
const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
if (raw) {
const parsed = JSON.parse(raw);
if (Array.isArray(parsed) && parsed.length > 0) return parsed;
}
} catch (err) {
// fall through to defaults
}
const fresh = defaultClients();
try {
window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(fresh));
} catch (err) {
// storage unavailable; continue with in-memory defaults
}
return fresh;
}

function saveClients(clients) {
try {
window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(clients));
} catch (err) {
// storage failure shouldn't block the flow
}
}

const STORAGE_KEY_PREFIX = "abc-log-";

// ---------- Helpers ----------

function formatWhen(iso) {
const d = new Date(iso);
return d.toLocaleDateString(undefined, { month: "short", day: "numeric" }) +
" · " + d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

// ---------- Shared UI ----------

function TopBar({ title, onBack, right }) {
return (
<div style={{
display: "flex", alignItems: "center", justifyContent: "space-between",
padding: "18px 20px", minHeight: "36px",
}}>
{onBack ? (
<button
onClick={onBack}
aria-label="Go back"
style={{
display: "flex", alignItems: "center", gap: "6px",
background: "none", border: "none", cursor: "pointer",
color: "#3E6E8C", fontSize: "17px", fontWeight: 600, padding: "8px",
}}
>
<ArrowLeft size={22} /> Back
</button>
) : <div style={{ width: "70px" }} />}
<h1 style={{
fontSize: "19px", fontWeight: 700, color: "#2B2B2B", margin: 0,
}}>{title}</h1>
<div style={{ width: "70px", display: "flex", justifyContent: "flex-end" }}>{right}</div>
</div>
);
}

function OptionRow({ label, selected, onClick }) {
return (
<button
onClick={onClick}
style={{
display: "flex", alignItems: "center", justifyContent: "space-between",
width: "100%", textAlign: "left", padding: "18px 18px", marginBottom: "10px",
borderRadius: "14px", cursor: "pointer",
background: selected ? "#E4EEF5" : "#FAF8F5",
border: selected ? "2px solid #3E6E8C" : "2px solid #EEE9E1",
WebkitTapHighlightColor: "transparent",
}}
>
<span style={{
fontSize: "16px", fontWeight: selected ? 700 : 600,
color: selected ? "#1F3A4D" : "#2B2B2B",
}}>{label}</span>
{selected && <Check size={20} color="#3E6E8C" strokeWidth={2.4} />}
</button>
);
}

function PrimaryButton({ label, onClick, disabled }) {
return (
<button
onClick={onClick}
disabled={disabled}
style={{
width: "100%", padding: "16px 20px", borderRadius: "14px", border: "none",
background: disabled ? "#CFCABF" : "#3E6E8C",
color: "#fff", fontSize: "16px", fontWeight: 700,
cursor: disabled ? "default" : "pointer",
}}
>
{label}
</button>
);
}

// ---------- Client PIN gate ----------

function PinGate({ clients, onUnlock, onOpenSettings }) {
const [value, setValue] = useState("");
const [error, setError] = useState(false);

const submit = () => {
const match = clients.find((c) => c.pin === value);
if (match) {
sessionStorage.setItem(UNLOCK_KEY, match.pin);
onUnlock(match);
} else {
setError(true);
setValue("");
}
};

return (
<div style={{
minHeight: "100vh", display: "flex", flexDirection: "column",
alignItems: "center", justifyContent: "center", padding: "24px",
fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
background: "#FBFAF7",
}}>
<div style={{
width: "84px", height: "84px", borderRadius: "50%", background: "#E4EEF5",
display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "22px",
}}>
<ClipboardList size={36} color="#3E6E8C" strokeWidth={1.8} />
</div>
<h1 style={{ fontSize: "20px", fontWeight: 800, color: "#2B2B2B", margin: "0 0 8px" }}>
Staff code
</h1>
<p style={{ fontSize: "15px", color: "#75705F", margin: "0 0 22px", textAlign: "center" }}>
Enter the client code to log data.
</p>
<input
type="tel"
inputMode="numeric"
value={value}
onChange={(e) => { setValue(e.target.value); setError(false); }}
onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
autoFocus
style={{
fontSize: "22px", letterSpacing: "6px", textAlign: "center", padding: "14px",
borderRadius: "14px", border: error ? "2px solid #B24A34" : "2px solid #EEE9E1",
width: "160px", marginBottom: "14px", outline: "none",
}}
/>
{error && (
<p style={{ color: "#B24A34", fontSize: "14px", margin: "0 0 14px" }}>
That code didn't work. Try again.
</p>
)}
<button
onClick={submit}
style={{
background: "#3E6E8C", color: "#fff", border: "none", borderRadius: "14px",
padding: "14px 32px", fontSize: "16px", fontWeight: 700, cursor: "pointer",
marginBottom: "28px",
}}
>
Open
</button>
<button
onClick={onOpenSettings}
style={{
background: "none", border: "none", fontSize: "13px", color: "#A39B87",
cursor: "pointer", padding: "8px",
}}
>
Staff settings
</button>
</div>
);
}

// ---------- Admin settings ----------

function AdminGate({ onUnlock, onBack }) {
const [value, setValue] = useState("");
const [error, setError] = useState(false);

const submit = () => {
if (value === ADMIN_PIN) {
sessionStorage.setItem(ADMIN_UNLOCK_KEY, "1");
onUnlock();
} else {
setError(true);
setValue("");
}
};

return (
<div style={{ padding: "8px 20px 32px" }}>
<TopBar title="Staff settings" onBack={onBack} />
<p style={{ fontSize: "15px", color: "#75705F", margin: "20px 0 18px", textAlign: "center" }}>
Enter the admin code to edit clients.
</p>
<div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
<input
type="tel"
inputMode="numeric"
value={value}
onChange={(e) => { setValue(e.target.value); setError(false); }}
onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
autoFocus
style={{
fontSize: "22px", letterSpacing: "6px", textAlign: "center", padding: "14px",
borderRadius: "14px", border: error ? "2px solid #B24A34" : "2px solid #EEE9E1",
width: "160px", marginBottom: "14px", outline: "none",
}}
/>
{error && (
<p style={{ color: "#B24A34", fontSize: "14px", margin: "0 0 14px" }}>
That code didn't work. Try again.
</p>
)}
<button
onClick={submit}
style={{
background: "#3E6E8C", color: "#fff", border: "none", borderRadius: "14px",
padding: "14px 32px", fontSize: "16px", fontWeight: 700, cursor: "pointer",
}}
>
Unlock
</button>
</div>
</div>
);
}

function SettingsHome({ clients, onBack, onEditClient }) {
return (
<div style={{ padding: "8px 20px 32px" }}>
<TopBar title="Edit clients" onBack={onBack} />
<p style={{ fontSize: "14px", color: "#75705F", margin: "10px 0 18px", textAlign: "center" }}>
Tap a client to change their code or target behaviors.
</p>
{clients.map((c) => (
<button
key={c.id}
onClick={() => onEditClient(c.id)}
style={{
display: "flex", justifyContent: "space-between", alignItems: "center",
width: "100%", textAlign: "left", padding: "16px 18px", marginBottom: "10px",
borderRadius: "14px", background: "#FAF8F5", border: "2px solid #EEE9E1",
cursor: "pointer",
}}
>
<div>
<div style={{ fontSize: "16px", fontWeight: 700, color: "#2B2B2B" }}>{c.label}</div>
<div style={{ fontSize: "13px", color: "#75705F", marginTop: "2px" }}>
Code {c.pin} · {c.targets.length} target{c.targets.length !== 1 ? "s" : ""}
</div>
</div>
<ArrowLeft size={18} color="#A39B87" style={{ transform: "rotate(180deg)" }} />
</button>
))}
</div>
);
}

function ClientEditScreen({ client, onBack, onSave }) {
const [label, setLabel] = useState(client.label);
const [pin, setPin] = useState(client.pin);
const [targets, setTargets] = useState([...client.targets]);
const [pinError, setPinError] = useState("");

const updateTarget = (i, value) => {
const next = [...targets];
next[i] = value;
setTargets(next);
};

const addTarget = () => {
if (targets.length < 5) setTargets([...targets, ""]);
};

const removeTarget = (i) => {
if (targets.length > 1) setTargets(targets.filter((_, idx) => idx !== i));
};

const handleSave = () => {
const cleanPin = pin.trim();
if (!/^\d{4,6}$/.test(cleanPin)) {
setPinError("Code should be 4-6 digits.");
return;
}
const cleanTargets = targets.map((t) => t.trim()).filter(Boolean);
if (cleanTargets.length === 0) {
setPinError("Add at least one target behavior.");
return;
}
onSave({ ...client, label: label.trim() || client.label, pin: cleanPin, targets: cleanTargets });
};

const inputStyle = {
width: "100%", padding: "12px 14px", borderRadius: "12px", border: "2px solid #EEE9E1",
fontSize: "15px", fontFamily: "inherit", boxSizing: "border-box", marginBottom: "6px",
};

return (
<div style={{ padding: "8px 20px 40px" }}>
<TopBar title="Edit client" onBack={onBack} />

<label style={{ fontSize: "13px", fontWeight: 700, color: "#5C5548", marginTop: "12px", display: "block" }}>
Internal label (staff use only, never shown to client)
</label>
<input style={inputStyle} value={label} onChange={(e) => setLabel(e.target.value)} />

<label style={{ fontSize: "13px", fontWeight: 700, color: "#5C5548", marginTop: "14px", display: "block" }}>
Client code (4-6 digits)
</label>
<input
style={inputStyle}
inputMode="numeric"
value={pin}
onChange={(e) => { setPin(e.target.value); setPinError(""); }}
/>

<label style={{ fontSize: "13px", fontWeight: 700, color: "#5C5548", marginTop: "14px", marginBottom: "8px", display: "block" }}>
Target behaviors (1-5)
</label>
{targets.map((t, i) => (
<div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
<input
style={{ ...inputStyle, marginBottom: 0, flex: 1 }}
value={t}
onChange={(e) => updateTarget(i, e.target.value)}
placeholder={`Target ${i + 1}`}
/>
<button
onClick={() => removeTarget(i)}
aria-label="Remove target"
disabled={targets.length <= 1}
style={{
background: "none", border: "none", padding: "8px",
cursor: targets.length > 1 ? "pointer" : "default",
opacity: targets.length > 1 ? 1 : 0.3,
}}
>
<Trash2 size={18} color="#B24A34" />
</button>
</div>
))}
{targets.length < 5 && (
<button
onClick={addTarget}
style={{
display: "flex", alignItems: "center", gap: "6px", background: "none",
border: "none", color: "#3E6E8C", fontSize: "14px", fontWeight: 700,
cursor: "pointer", padding: "8px 0 20px",
}}
>
<Plus size={16} /> Add another target
</button>
)}

{pinError && (
<p style={{ color: "#B24A34", fontSize: "14px", margin: "8px 0 14px" }}>{pinError}</p>
)}

<div style={{ marginTop: "16px" }}>
<PrimaryButton label="Save changes" onClick={handleSave} />
</div>
</div>
);
}

// ---------- Data collection screens ----------

function HomeScreen({ onNewRecord, onHistory, onSwitchClient, recordCount }) {
return (
<div style={{ padding: "8px 20px 32px" }}>
<TopBar
title=""
right={
<button
onClick={onHistory}
aria-label="View log history"
style={{
background: "#EEE9E1", border: "none", borderRadius: "14px",
width: "44px", height: "44px", display: "flex", alignItems: "center",
justifyContent: "center", cursor: "pointer", color: "#5C5548",
}}
>
<History size={22} />
</button>
}
/>
<div style={{ textAlign: "center", margin: "20px 0 36px" }}>
<h2 style={{ fontSize: "24px", fontWeight: 800, color: "#2B2B2B", margin: "0 0 8px" }}>
ABC Data Log
</h2>
<p style={{ fontSize: "15px", color: "#75705F", margin: 0 }}>
{recordCount} {recordCount === 1 ? "entry" : "entries"} logged so far
</p>
</div>
<PrimaryButton label="+ Log a new incident" onClick={onNewRecord} />
<button
onClick={onSwitchClient}
style={{
display: "block", margin: "26px auto 0", background: "none", border: "none",
fontSize: "13px", color: "#A39B87", cursor: "pointer", padding: "8px",
}}
>
Staff: switch client
</button>
</div>
);
}

function BehaviorScreen({ targets, onBack, onPick }) {
const [selected, setSelected] = useState(null);
return (
<div style={{ padding: "8px 20px 32px" }}>
<TopBar title="What happened?" onBack={onBack} />
<p style={{ fontSize: "15px", color: "#75705F", margin: "0 0 18px", textAlign: "center" }}>
Select the behavior you observed.
</p>
{targets.map((t) => (
<OptionRow key={t} label={t} selected={selected === t} onClick={() => setSelected(t)} />
))}
<div style={{ marginTop: "18px" }}>
<PrimaryButton label="Next" disabled={!selected} onClick={() => onPick(selected)} />
</div>
</div>
);
}

function AntecedentScreen({ onBack, onPick }) {
const [selected, setSelected] = useState(null);
return (
<div style={{ padding: "8px 20px 32px" }}>
<TopBar title="What happened before?" onBack={onBack} />
<p style={{ fontSize: "15px", color: "#75705F", margin: "0 0 18px", textAlign: "center" }}>
Pick what was happening right before.
</p>
{ANTECEDENTS.map((a) => (
<OptionRow key={a} label={a} selected={selected === a} onClick={() => setSelected(a)} />
))}
<div style={{ marginTop: "18px" }}>
<PrimaryButton label="Next" disabled={!selected} onClick={() => onPick(selected)} />
</div>
</div>
);
}

function ConsequenceScreen({ onBack, onPick }) {
const [selected, setSelected] = useState(null);
return (
<div style={{ padding: "8px 20px 32px" }}>
<TopBar title="What happened after?" onBack={onBack} />
<p style={{ fontSize: "15px", color: "#75705F", margin: "0 0 18px", textAlign: "center" }}>
Pick what staff did right after.
</p>
{CONSEQUENCES.map((c) => (
<OptionRow key={c} label={c} selected={selected === c} onClick={() => setSelected(c)} />
))}
<div style={{ marginTop: "18px" }}>
<PrimaryButton label="Next" disabled={!selected} onClick={() => onPick(selected)} />
</div>
</div>
);
}

function NoteScreen({ onBack, onFinish }) {
const [note, setNote] = useState("");
return (
<div style={{ padding: "8px 20px 32px" }}>
<TopBar title="Add a note?" onBack={onBack} />
<p style={{ fontSize: "15px", color: "#75705F", margin: "0 0 6px", textAlign: "center" }}>
Optional. Keep it brief — avoid names.
</p>
<textarea
value={note}
onChange={(e) => setNote(e.target.value)}
placeholder="e.g. lasted about 2 minutes, resolved after break"
rows={4}
style={{
width: "100%", padding: "14px", borderRadius: "14px", border: "2px solid #EEE9E1",
fontSize: "15px", fontFamily: "inherit", resize: "vertical", marginBottom: "18px",
boxSizing: "border-box",
}}
/>
<PrimaryButton label="Save entry" onClick={() => onFinish(note.trim())} />
</div>
);
}

function DoneScreen({ onHome }) {
return (
<div style={{ padding: "8px 20px 32px", textAlign: "center" }}>
<TopBar title="" />
<div style={{
width: "84px", height: "84px", borderRadius: "50%", background: "#E4EEF5",
display: "flex", alignItems: "center", justifyContent: "center", margin: "20px auto 22px",
}}>
<Check size={40} color="#3E6E8C" strokeWidth={2.4} />
</div>
<h2 style={{ fontSize: "22px", fontWeight: 800, color: "#2B2B2B", margin: "0 0 10px" }}>
Entry saved.
</h2>
<div style={{ marginTop: "10px" }}>
<PrimaryButton label="Done" onClick={onHome} />
</div>
</div>
);
}

function HistoryScreen({ onBack, entries, loading }) {
const [copied, setCopied] = useState(false);

const copySummary = async () => {
const lines = entries.map((e) =>
`${formatWhen(e.when)} — Behavior: ${e.behavior} | Antecedent: ${e.antecedent} | Consequence: ${e.consequence}${e.note ? " | Note: " + e.note : ""}`
);
const text = lines.join("\n") || "No entries yet.";
try {
await navigator.clipboard.writeText(text);
setCopied(true);
setTimeout(() => setCopied(false), 2000);
} catch (err) {
// clipboard access can fail silently on some browsers
}
};

return (
<div style={{ padding: "8px 20px 32px" }}>
<TopBar title="Log history" onBack={onBack} />
{entries.length > 0 && (
<button
onClick={copySummary}
style={{
display: "block", margin: "0 auto 20px", background: "#EEE9E1", border: "none",
borderRadius: "12px", padding: "12px 18px", fontSize: "15px", fontWeight: 700,
color: "#3E6E8C", cursor: "pointer",
}}
>
{copied ? "Copied ✓" : "Copy summary"}
</button>
)}
{loading ? (
<p style={{ textAlign: "center", color: "#75705F", marginTop: "40px" }}>Loading...</p>
) : entries.length === 0 ? (
<p style={{ textAlign: "center", color: "#75705F", marginTop: "40px", fontSize: "16px" }}>
No entries yet. They'll show up here once logged.
</p>
) : (
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
{entries.slice().reverse().map((e, i) => (
<div key={i} style={{
background: "#FAF8F5", border: "1px solid #EEE9E1", borderRadius: "16px",
padding: "14px 16px",
}}>
<div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
<span style={{ fontSize: "15px", fontWeight: 700, color: "#2B2B2B" }}>
{e.behavior}
</span>
<span style={{ fontSize: "12px", color: "#A39B87" }}>
{formatWhen(e.when)}
</span>
</div>
<div style={{ fontSize: "13px", color: "#5C5548", lineHeight: 1.6 }}>
<div><strong>A:</strong> {e.antecedent}</div>
<div><strong>C:</strong> {e.consequence}</div>
{e.note && <div><strong>Note:</strong> {e.note}</div>}
</div>
</div>
))}
</div>
)}
</div>
);
}

// ---------- Root ----------

export default function ABCDataCollector() {
const [clients, setClients] = useState(() =>
typeof window !== "undefined" ? loadClients() : defaultClients()
);

// mode: "gate" | "settings-gate" | "settings-list" | "settings-edit" | "app"
const [mode, setMode] = useState("gate");
const [editingClientId, setEditingClientId] = useState(null);

const [activeClient, setActiveClient] = useState(() => {
if (typeof window === "undefined") return null;
const pin = sessionStorage.getItem(UNLOCK_KEY);
const list = loadClients();
return list.find((c) => c.pin === pin) || null;
});

useEffect(() => {
if (activeClient) setMode("app");
else if (typeof window !== "undefined" && sessionStorage.getItem(ADMIN_UNLOCK_KEY) === "1") {
setMode("settings-list");
}
}, []); // eslint-disable-line react-hooks/exhaustive-deps

const [screen, setScreen] = useState("home");
const [draft, setDraft] = useState({ behavior: null, antecedent: null, consequence: null });
const [entries, setEntries] = useState([]);
const [loadingHistory, setLoadingHistory] = useState(true);

const storageKey = activeClient ? STORAGE_KEY_PREFIX + activeClient.id : null;

const loadEntries = useCallback(async () => {
if (!storageKey) return;
setLoadingHistory(true);
try {
const raw = window.localStorage.getItem(storageKey);
const list = raw ? JSON.parse(raw) : [];
setEntries(Array.isArray(list) ? list : []);
} catch (err) {
setEntries([]);
} finally {
setLoadingHistory(false);
}
}, [storageKey]);

useEffect(() => { loadEntries(); }, [loadEntries]);

const saveEntry = (entry) => {
if (!storageKey) return;
const updated = [...entries, entry];
setEntries(updated);
try {
window.localStorage.setItem(storageKey, JSON.stringify(updated));
} catch (err) {
// storage failure shouldn't block the flow
}
};

const goHome = () => {
setScreen("home");
setDraft({ behavior: null, antecedent: null, consequence: null });
};

const handleSaveClient = (updated) => {
const next = clients.map((c) => (c.id === updated.id ? updated : c));
setClients(next);
saveClients(next);
setMode("settings-list");
setEditingClientId(null);
};

const editingClient = clients.find((c) => c.id === editingClientId);

return (
<div style={{
minHeight: "100vh", background: "#FBFAF7",
fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
maxWidth: "480px", margin: "0 auto",
}}>
{mode === "gate" && (
<PinGate
clients={clients}
onUnlock={(client) => { setActiveClient(client); setMode("app"); }}
onOpenSettings={() => setMode("settings-gate")}
/>
)}

{mode === "settings-gate" && (
<AdminGate
onBack={() => setMode("gate")}
onUnlock={() => setMode("settings-list")}
/>
)}

{mode === "settings-list" && (
<SettingsHome
clients={clients}
onBack={() => {
sessionStorage.removeItem(ADMIN_UNLOCK_KEY);
setMode("gate");
}}
onEditClient={(id) => { setEditingClientId(id); setMode("settings-edit"); }}
/>
)}

{mode === "settings-edit" && editingClient && (
<ClientEditScreen
client={editingClient}
onBack={() => setMode("settings-list")}
onSave={handleSaveClient}
/>
)}

{mode === "app" && activeClient && (
<>
{screen === "home" && (
<HomeScreen
recordCount={entries.length}
onNewRecord={() => setScreen("behavior")}
onHistory={() => setScreen("history")}
onSwitchClient={() => {
sessionStorage.removeItem(UNLOCK_KEY);
setActiveClient(null);
setEntries([]);
goHome();
setMode("gate");
}}
/>
)}
{screen === "behavior" && (
<BehaviorScreen
targets={activeClient.targets}
onBack={goHome}
onPick={(behavior) => { setDraft((d) => ({ ...d, behavior })); setScreen("antecedent"); }}
/>
)}
{screen === "antecedent" && (
<AntecedentScreen
onBack={() => setScreen("behavior")}
onPick={(antecedent) => { setDraft((d) => ({ ...d, antecedent })); setScreen("consequence"); }}
/>
)}
{screen === "consequence" && (
<ConsequenceScreen
onBack={() => setScreen("antecedent")}
onPick={(consequence) => { setDraft((d) => ({ ...d, consequence })); setScreen("note"); }}
/>
)}
{screen === "note" && (
<NoteScreen
onBack={() => setScreen("consequence")}
onFinish={(note) => {
saveEntry({ ...draft, note, when: new Date().toISOString() });
setScreen("done");
}}
/>
)}
{screen === "done" && <DoneScreen onHome={goHome} />}
{screen === "history" && (
<HistoryScreen onBack={goHome} entries={entries} loading={loadingHistory} />
)}
</>
)}
</div>
);
}  
