/* Shared-room sync for the Delta Green tool pages (operation selector, toll dossier).
   Each page keeps its whole state in rooms/<CODE>/<key> as a JSON string, so everyone
   with the same 4-character room code sees the same thing live. Same Firebase project
   and rules as the evidence board, so a board case code works here too. */

const firebaseConfig = {
  apiKey: "",
  authDomain: "evidence-board-fef83.firebaseapp.com",
  databaseURL: "https://evidence-board-fef83-default-rtdb.firebaseio.com",
  projectId: "evidence-board-fef83",
  messagingSenderId: "1064356510491",
  appId: ""
};
for (const k of Object.keys(firebaseConfig)) if (!firebaseConfig[k]) delete firebaseConfig[k];
const ONLINE = !!firebaseConfig.databaseURL;
const FB_VER = "10.12.2";
const CODE_RE = /^[A-Z0-9]{4}$/;
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const ME = Math.random().toString(36).slice(2, 10);

/* ---------- storage backends: Firebase, or this device only (practice) ---------- */
async function firebaseStore() {
  const { initializeApp } = await import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app.js`);
  const F = await import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-database.js`);
  const db = F.getDatabase(initializeApp(firebaseConfig));
  return {
    async exists(code) { return (await F.get(F.ref(db, `rooms/${code}`))).exists(); },
    watch(code, key, cb) { return F.onValue(F.ref(db, `rooms/${code}/${key}`), s => cb(s.val())); },
    write(code, key, json) { return F.set(F.ref(db, `rooms/${code}/${key}`), { json, by: ME, t: F.serverTimestamp() }); },
    presence(code, key, cb) {
      const mine = F.ref(db, `rooms/${code}/${key}_here/${ME}`);
      const offConn = F.onValue(F.ref(db, ".info/connected"), s => {
        if (!s.val()) return;
        F.onDisconnect(mine).remove();
        F.set(mine, true);
      });
      const offList = F.onValue(F.ref(db, `rooms/${code}/${key}_here`), s => cb(Object.keys(s.val() || {}).length));
      return () => { offConn(); offList(); F.remove(mine); };
    }
  };
}

function localStore() {
  const bc = "BroadcastChannel" in window ? new BroadcastChannel("dgsync") : null;
  const subs = new Set();
  const k = (code, key) => `dgsync:${code}:${key}`;
  const fire = (code, key) => { const v = localStorage.getItem(k(code, key)); for (const s of subs) if (s.code === code && s.key === key) s.cb(v ? JSON.parse(v) : null); };
  bc && (bc.onmessage = e => fire(e.data.code, e.data.key));
  return {
    async exists(code) { return Object.keys(localStorage).some(x => x.startsWith(`dgsync:${code}:`)); },
    watch(code, key, cb) { const s = { code, key, cb }; subs.add(s); fire(code, key); return () => subs.delete(s); },
    async write(code, key, json) { localStorage.setItem(k(code, key), JSON.stringify({ json, by: ME, t: Date.now() })); fire(code, key); bc?.postMessage({ code, key }); },
    presence(code, key, cb) { cb(1); return () => {}; }
  };
}

/* ---------- small UI: join screen + room pill ---------- */
const css = `
.dgs-veil{position:fixed;inset:0;z-index:9999;background:rgba(5,7,9,.92);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:'IBM Plex Mono',ui-monospace,monospace;color:#f4f1ea}
.dgs-box{width:100%;max-width:400px;background:#111417;border:2px solid #10b981;border-radius:4px;box-shadow:0 20px 60px rgba(0,0,0,.6)}
.dgs-head{background:#10b981;color:#0a0b0c;font-weight:700;letter-spacing:.14em;font-size:12px;padding:9px 14px;text-transform:uppercase}
.dgs-body{padding:18px 16px;display:grid;gap:12px;font-size:13px;line-height:1.5}
.dgs-body p{margin:0;color:#cbd5e1}
.dgs-row{display:flex;gap:8px}
.dgs-in{flex:1;min-width:0;background:#0a0b0c;border:2px solid #3a414a;color:#fff;font:700 20px 'IBM Plex Mono',monospace;letter-spacing:.3em;text-transform:uppercase;padding:8px 10px;border-radius:3px;text-align:center}
.dgs-in:focus{outline:none;border-color:#10b981}
.dgs-btn{cursor:pointer;border:2px solid #3a414a;background:#16191c;color:#f4f1ea;font:700 12px 'IBM Plex Mono',monospace;letter-spacing:.1em;text-transform:uppercase;padding:10px 14px;border-radius:3px}
.dgs-btn:hover{border-color:#10b981;color:#6ee7b7}
.dgs-btn.go{background:#10b981;border-color:#10b981;color:#0a0b0c}
.dgs-btn.go:hover{background:#34d399;color:#0a0b0c}
.dgs-or{text-align:center;color:#64748b;font-size:11px;letter-spacing:.2em}
.dgs-err{color:#fca5a5;min-height:1em;font-size:12px}
.dgs-pill{position:fixed;left:12px;bottom:12px;z-index:45;display:flex;align-items:center;gap:8px;background:#0d0f10;border:2px solid #3a414a;border-radius:3px;padding:6px 8px 6px 10px;font:600 11px 'IBM Plex Mono',monospace;color:#cbd5e1;letter-spacing:.08em;box-shadow:0 6px 20px rgba(0,0,0,.5)}
.dgs-dot{width:8px;height:8px;border-radius:50%;background:#10b981;box-shadow:0 0 6px #10b981}
.dgs-dot.off{background:#f59e0b;box-shadow:none}
.dgs-pill b{color:#fff;letter-spacing:.2em}
.dgs-pill button{cursor:pointer;background:#16191c;border:1px solid #3a414a;color:#cbd5e1;font:inherit;padding:3px 7px;border-radius:2px}
.dgs-pill button:hover{border-color:#10b981;color:#6ee7b7}
`;

function el(html) { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; }

function askForRoom(store, title) {
  return new Promise(resolve => {
    const veil = el(`<div class="dgs-veil" role="dialog" aria-modal="true">
      <div class="dgs-box">
        <div class="dgs-head">${title} // Shared room</div>
        <div class="dgs-body">
          <p>Everyone with the same room code sees the same cards, live. Your evidence board case code works here too.</p>
          <div class="dgs-row">
            <input class="dgs-in" maxlength="4" placeholder="CODE" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Room code">
            <button class="dgs-btn go" data-join>Join</button>
          </div>
          <div class="dgs-or">— OR —</div>
          <button class="dgs-btn" data-new>Start a new room</button>
          <div class="dgs-err" aria-live="polite"></div>
          ${ONLINE ? "" : "<p style='color:#f59e0b;font-size:11px'>Practice mode: rooms only sync between tabs on this device.</p>"}
        </div>
      </div></div>`);
    document.body.appendChild(veil);
    const input = veil.querySelector("input"), err = veil.querySelector(".dgs-err");
    const busy = on => veil.querySelectorAll("button").forEach(b => (b.disabled = on));
    const done = code => { veil.remove(); resolve(code); };
    input.addEventListener("input", () => { input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); err.textContent = ""; });
    input.addEventListener("keydown", e => { if (e.key === "Enter") veil.querySelector("[data-join]").click(); });
    veil.querySelector("[data-join]").onclick = () => {
      const code = input.value.trim().toUpperCase();
      if (!CODE_RE.test(code)) { err.textContent = "Room codes are 4 letters or numbers."; input.focus(); return; }
      done(code);
    };
    veil.querySelector("[data-new]").onclick = async () => {
      busy(true); err.textContent = "";
      try {
        for (let i = 0; i < 8; i++) {
          let code = ""; for (let j = 0; j < 4; j++) code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
          if (!(await store.exists(code))) return done(code);
        }
        err.textContent = "Couldn't find a free code. Try again.";
      } catch (e) {
        err.textContent = "Couldn't reach the server. Check your connection.";
      }
      busy(false);
    };
    setTimeout(() => input.focus(), 50);
  });
}

function showPill(code, onLeave) {
  const pill = el(`<div class="dgs-pill"><span class="dgs-dot"></span><span>ROOM <b>${code}</b></span><span data-n></span><button data-copy title="Copy an invite link">Invite</button><button data-leave title="Leave this room">Leave</button></div>`);
  document.body.appendChild(pill);
  pill.querySelector("[data-copy]").onclick = async () => {
    const url = location.href;
    try { await navigator.clipboard.writeText(url); } catch { prompt("Copy this link:", url); return; }
    const b = pill.querySelector("[data-copy]"); b.textContent = "Copied"; setTimeout(() => (b.textContent = "Invite"), 1400);
  };
  pill.querySelector("[data-leave]").onclick = onLeave;
  return {
    count(n) { pill.querySelector("[data-n]").textContent = n > 1 ? `· ${n} HERE` : ""; },
    online(on) { pill.querySelector(".dgs-dot").classList.toggle("off", !on); }
  };
}

/* ---------- public API ----------
   connect({ key, title, getState, applyState })
   - getState(): plain object to share
   - applyState(obj, {remote}): replace local state with obj and re-render
   Returns { push() } — call push() after every local change. */
export async function connect({ key, title, getState, applyState }) {
  // Let the page finish its own start-up (e.g. the first shuffle) before loading the room,
  // otherwise that start-up would overwrite the shared state.
  if (document.readyState === "loading") await new Promise(r => document.addEventListener("DOMContentLoaded", r, { once: true }));
  await new Promise(r => setTimeout(r, 0));
  document.head.appendChild(el(`<style>${css}</style>`));
  let store;
  try { store = ONLINE ? await firebaseStore() : localStore(); }
  catch (e) { console.warn("dgsync: offline, falling back to this device", e); store = localStore(); }

  const params = new URLSearchParams(location.search);
  let code = (params.get("room") || "").toUpperCase();
  if (!CODE_RE.test(code)) code = await askForRoom(store, title);
  params.set("room", code);
  history.replaceState(null, "", `${location.pathname}?${params}${location.hash}`);

  let lastJson = null, ready = false, pending = null;
  const pill = showPill(code, () => { location.href = location.pathname; });

  const push = () => {
    if (!ready) return;
    const json = JSON.stringify(getState());
    if (json === lastJson) return;
    lastJson = json;
    clearTimeout(pending);
    pending = setTimeout(() => store.write(code, key, json).catch(e => { console.warn("dgsync write failed", e); pill.online(false); }), 120);
  };

  store.watch(code, key, val => {
    pill.online(true);
    if (!ready) {
      ready = true;
      if (val && val.json) { lastJson = val.json; try { applyState(JSON.parse(val.json), { remote: false, initial: true }); } catch (e) { console.warn(e); } }
      else push();
      return;
    }
    if (!val || !val.json || val.json === lastJson) return;
    lastJson = val.json;
    try { applyState(JSON.parse(val.json), { remote: val.by !== ME, initial: false }); } catch (e) { console.warn(e); }
  });
  store.presence(code, key, n => pill.count(n));
  return { push, code };
}
