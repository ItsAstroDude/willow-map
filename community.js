// Friends features for the GitHub page: comments under each chapter and a wall
// where friends post art and ideas. Both use Supabase, so nobody needs an account.
// Fill in CONFIG once the accounts are set up. Until then the page says "coming soon".
(() => {
const CONFIG = {
  supabase: {
    url: "https://wyiuuiljfdjwgzoyrhsu.supabase.co",
    key: "sb_publishable_lfkEz7Q2AyVoGRAkAhaXqA_f7BcJeSw"
  }
};
const S = CONFIG.supabase;
const hasDb = !!(S.url && S.key);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// ---------- Styles ----------
document.head.insertAdjacentHTML("beforeend", `<style>
.cmt-btn{all:unset;cursor:pointer;align-self:flex-start;display:inline-flex;align-items:center;gap:6px;font:500 13px var(--body);color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:4px 12px;min-height:30px;margin-top:4px}
.cmt-btn:hover{color:var(--fg);border-color:var(--edge)}
.cmt-btn:focus-visible,.fr-form button:focus-visible{outline:2px solid var(--c-place);outline-offset:1px}
.cmt-btn svg{width:15px;height:15px}
.cmt-box{border-top:1px solid var(--line);padding-top:10px;min-height:60px}
.cmt-soon{color:var(--muted);font-size:14px;margin:0}
.cmt-list{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:10px}
.cmt-list .who{font:600 14px var(--body)}
.cmt-list .when{font-size:12px;color:var(--muted)}
.cmt-list p{margin:2px 0 0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14.5px}
.cmt-form textarea{min-height:70px}
.adm-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px}
.adm-row button,.adm-ed button{all:unset;cursor:pointer;font:500 12.5px var(--body);color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:3px 10px}
.adm-row button:hover,.adm-ed button:hover{color:var(--fg);border-color:var(--edge)}
.adm-row button:focus-visible,.adm-ed button:focus-visible,.adm-link:focus-visible{outline:2px solid var(--c-place)}
.adm-hid{font:600 11px var(--body);text-transform:uppercase;letter-spacing:.04em;color:var(--sO)}
.is-hidden{opacity:.55}
.adm-ed{margin-top:6px}
.adm-link{all:unset;cursor:pointer;font-size:13px;color:var(--muted);text-decoration:underline}
.wt-in .nm-field{display:none}
.vf{color:var(--sL);font-weight:700;font-size:13px;margin-left:4px}
#acctForm:not([data-mode=up]) .up-only{display:none}
.fr-form input[type=password]{font:400 15px var(--body);color:var(--fg);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:10px 12px}
.fr-wrap{display:grid;gap:18px;max-width:900px}
.fr-form{display:grid;gap:10px}
.fr-form label{display:grid;gap:4px;font:600 13px var(--body);color:var(--muted)}
.fr-form input[type=text],.fr-form textarea,.fr-form select{font:400 15px var(--body);color:var(--fg);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:10px 12px}
.fr-form textarea{min-height:96px;resize:vertical}
.fr-form input[type=file]{font:400 14px var(--body);color:var(--fg)}
.fr-form .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.fr-form button[type=submit]{all:unset;cursor:pointer;background:var(--fg);color:var(--bg);font:600 14px var(--body);border-radius:999px;padding:10px 20px;min-height:24px}
.fr-form button[disabled]{opacity:.5;cursor:default}
.fr-msg{font-size:14px;margin:0}
.fr-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.fr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}
.fr-post img{width:100%;border-radius:10px;display:block;background:var(--bg)}
.fr-post .who{font:600 14px var(--body)}
.fr-post .when{font-size:12px;color:var(--muted)}
.fr-post p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
.fr-tag{font:600 11px var(--body);text-transform:uppercase;letter-spacing:.04em;color:var(--c-piece)}
</style>`);

// ---------- Friends tab ----------
const sec = document.getElementById("v-friends");
if (sec) {
  sec.innerHTML = `<p class="lead">Drop your art, ideas and suggestions for the story here. Everyone who visits can see them.</p>
  <div class="fr-wrap">
    <div class="cc" id="acctBox"></div>
    <form class="cc fr-form" id="frForm" novalidate>
      <h3>Share something</h3>
      <div class="row">
        <label class="nm-field" style="flex:1 1 180px">Your name<input type="text" name="name" maxlength="40" required autocomplete="nickname"></label>
        <label style="flex:0 1 160px">What is it?<select name="kind"><option value="art">Art</option><option value="idea">Idea</option></select></label>
      </div>
      <label>Message<textarea name="body" maxlength="2000" placeholder="What's it about? Which chapter or character?"></textarea></label>
      <label>Picture (optional, up to 20 MB)<input type="file" name="img" accept="image/png,image/jpeg,image/webp,image/gif"></label>
      <label class="fr-hp" aria-hidden="true">Leave empty<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
      <div class="row"><button type="submit">Post</button><p class="fr-msg" id="frMsg" role="status"></p></div>
    </form>
    <div><div class="bar" role="group" aria-label="Show">
      <button type="button" class="chip wbtn" data-f="all" aria-pressed="true">All</button>
      <button type="button" class="chip wbtn" data-f="art" aria-pressed="false">Art</button>
      <button type="button" class="chip wbtn" data-f="idea" aria-pressed="false">Ideas</button>
    </div>
    <div class="fr-grid" id="frGrid" style="margin-top:12px"></div></div>
    <div class="cc"><h3>General comments</h3><div class="cmt-box" data-term="General feedback"></div></div>
  </div>`;
  if (!hasDb) {
    sec.querySelector("#frForm").outerHTML = `<div class="cc wempty"><h3>Coming soon</h3><p>Posting art and ideas opens here very soon.</p></div>`;
  }
  // Run after the rest of this file has set up the helpers these use.
  queueMicrotask(() => { mountComments(sec.querySelector(".cmt-box")); if (hasDb) renderAcct(); else document.getElementById("acctBox")?.remove(); });
}

// ---------- Accounts (optional) ----------
// Friends can post as guests, or sign in so their name is theirs alone (shown with a check).
// Andrei's account is also the admin one: it gets Hide, Edit and Delete on everything.
let sess = null;   // {token, refresh, exp, uid, name, admin}
try { sess = JSON.parse(localStorage.getItem("wt-acct") || "null"); } catch(e) {}
const saveSess = a => { sess = a; try { a ? localStorage.setItem("wt-acct", JSON.stringify(a)) : localStorage.removeItem("wt-acct"); } catch(e) {}
  document.documentElement.classList.toggle("wt-in", !!(a && a.name)); };
saveSess(sess);
const base = () => S.url.replace(/\/$/, "");
const errText = async r => { try { const j = await r.json(); return String(j.msg || j.message || j.error_description || j.error || ""); } catch(e) { return ""; } };
function takeSession(j){
  const old = sess || {};
  saveSess({...old, token:j.access_token, refresh:j.refresh_token, exp:Date.now() + (j.expires_in - 60) * 1000, uid:j.user?.id || old.uid});
}
async function token(grant, body){
  const r = await fetch(base() + "/auth/v1/token?grant_type=" + grant, {method:"POST", headers:{apikey:S.key, "Content-Type":"application/json"}, body:JSON.stringify(body)});
  if (!r.ok) throw new Error(await errText(r) || "auth");
  takeSession(await r.json());
}
async function bearer(){
  if (!sess) return null;
  if (Date.now() > sess.exp) { try { await token("refresh_token", {refresh_token: sess.refresh}); } catch(e) { saveSess(null); refreshAll(); return null; } }
  return sess.token;
}
const api = async (path, opts = {}) => {
  const h = {apikey: S.key, ...(opts.headers || {})};
  const t = await bearer();
  if (t) h.Authorization = "Bearer " + t;
  else if (S.key.startsWith("eyJ")) h.Authorization = "Bearer " + S.key;
  return fetch(base() + path, {...opts, headers: h});
};
// After signing in: load the account's name (making its profile if needed) and whether it's the admin.
async function loadMe(wantName){
  let r = await api("/rest/v1/profiles?select=name&user_id=eq." + sess.uid);
  let rows = r.ok ? await r.json() : [];
  if (!rows.length) {
    const name = (wantName || "").trim();
    if (!name) throw new Error("noname");
    r = await api("/rest/v1/profiles", {method:"POST", headers:{"Content-Type":"application/json", Prefer:"return=minimal"}, body:JSON.stringify({user_id:sess.uid, name})});
    if (!r.ok) throw new Error((await errText(r)).includes("duplicate") ? "taken" : "profile");
    rows = [{name}];
  }
  const ad = await api("/rest/v1/rpc/is_admin", {method:"POST", headers:{"Content-Type":"application/json"}, body:"{}"});
  saveSess({...sess, name: rows[0].name, admin: ad.ok ? (await ad.json()) === true : false});
}
const nameFree = async name => {
  const r = await api("/rest/v1/profiles?select=user_id&name=ilike." + encodeURIComponent(name.replace(/[%_*\\]/g, "")) + "&limit=1");
  return !r.ok || !(await r.json()).length;
};
const reloaders = new Set();
function refreshAll(){ renderAcct(); loadPosts(); reloaders.forEach(f => f()); }
const isAdmin = () => !!(sess && sess.admin);
const who = item => `<span class="who">${esc(item.name)}</span>${item.user_id ? `<span class="vf" title="Signed-in account" aria-label="signed-in account">✓</span>` : ""}`;
// The buttons the admin sees under a post or comment.
const admBtns = (table, item) => isAdmin() ? `<div class="adm-row">
  ${item.hidden ? `<span class="adm-hid">Hidden</span>` : ""}
  <button type="button" data-adm="${item.hidden ? "show" : "hide"}" data-t="${table}" data-id="${item.id}">${item.hidden ? "Show" : "Hide"}</button>
  <button type="button" data-adm="edit" data-t="${table}" data-id="${item.id}">Edit</button>
  <button type="button" data-adm="del" data-t="${table}" data-id="${item.id}"${item.image_path ? ` data-img="${esc(item.image_path)}"` : ""}>Delete</button>
</div>` : "";
// What a guest has to see when their name belongs to an account.
const takenMsg = "That name belongs to an account. Sign in, or pick another name.";
const postErr = async r => (await errText(r)).includes("name_taken") ? "taken" : String(r.status);
function renderAcct(){
  const box = document.getElementById("acctBox"); if (!box) return;
  if (sess && sess.name) {
    box.innerHTML = `<p class="fr-msg">Signed in as <b>${esc(sess.name)}</b> <span class="vf">✓</span>${isAdmin() ? " (admin: you'll see Hide, Edit and Delete under everything)" : ""}. <button type="button" class="adm-link" id="acctOut">Sign out</button></p>`;
    box.querySelector("#acctOut").addEventListener("click", () => { saveSess(null); refreshAll(); });
    return;
  }
  box.innerHTML = `<p class="fr-msg">You can post as a guest, or <button type="button" class="adm-link" data-acct="in">sign in</button> / <button type="button" class="adm-link" data-acct="up">make an account</button> so nobody else can use your name.</p>
    <form class="fr-form" id="acctForm" hidden style="margin-top:10px;max-width:380px" novalidate>
      <label class="up-only">Your name<input type="text" name="name" maxlength="40" autocomplete="nickname"></label>
      <label>Email<input type="text" name="email" autocomplete="username" inputmode="email"></label>
      <label>Password<input type="password" name="pw" autocomplete="current-password" minlength="6"></label>
      <div class="row"><button type="submit">Sign in</button><button type="button" class="adm-link" data-acct="x">Cancel</button><p class="fr-msg" role="status"></p></div>
    </form>`;
  const f = box.querySelector("#acctForm"), m = f.querySelector(".fr-msg"), go = f.querySelector("button[type=submit]");
  let mode = "in";
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-acct]"); if (!b) return;
    if (b.dataset.acct === "x") { f.hidden = true; return; }
    mode = b.dataset.acct; f.hidden = false; f.dataset.mode = mode; m.textContent = "";
    go.textContent = mode === "up" ? "Make account" : "Sign in";
    f.pw.autocomplete = mode === "up" ? "new-password" : "current-password";
    (mode === "up" ? f.name : f.email).focus();
  });
  f.addEventListener("submit", async e => {
    e.preventDefault();
    const name = f.name.value.trim(), email = f.email.value.trim(), password = f.pw.value;
    if (sess && sess.token && !sess.name) {           // signed in, but the account has no name yet
      if (!name) { m.textContent = "Pick the name you want to show."; f.name.focus(); return; }
      go.disabled = true;
      try { await loadMe(name); refreshAll(); } catch (err) { m.textContent = err.message === "taken" ? "That name is already taken. Try another." : "Something went wrong. Try again in a bit."; }
      finally { go.disabled = false; }
      return;
    }
    if (mode === "up" && !name) { m.textContent = "Pick a name first."; f.name.focus(); return; }
    if (!email || !password) { m.textContent = "Fill in your email and password."; return; }
    if (mode === "up" && password.length < 6) { m.textContent = "Use at least 6 characters for the password."; return; }
    go.disabled = true; m.textContent = mode === "up" ? "Making your account..." : "Signing in...";
    try {
      if (mode === "up") {
        if (!(await nameFree(name))) throw new Error("taken");
        const r = await fetch(base() + "/auth/v1/signup", {method:"POST", headers:{apikey:S.key, "Content-Type":"application/json"}, body:JSON.stringify({email, password, data:{name}})});
        if (!r.ok) throw new Error(await errText(r) || "signup");
        const j = await r.json();
        if (!j.access_token) { m.textContent = "Almost done: check your email to confirm, then sign in here."; mode = "in"; go.textContent = "Sign in"; f.dataset.mode = "in"; return; }
        takeSession(j);
      } else {
        await token("password", {email, password});
      }
      await loadMe(name || (await (async () => { try { return JSON.parse(atob(sess.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).user_metadata?.name; } catch(e) { return ""; } })()));
      try { localStorage.setItem("wt-name", sess.name); } catch(e) {}
      refreshAll();
    } catch (err) {
      const t = err.message || "";
      if (mode === "up" && sess && !sess.name) saveSess(null);
      m.textContent = t === "taken" ? "That name is already taken. Try another." :
        /already registered|already exists/i.test(t) ? "There's already an account with that email. Sign in instead." :
        /invalid login|invalid_grant|credentials/i.test(t) ? "That didn't work. Check the email and password." :
        /confirm/i.test(t) ? "Confirm your email first (check your inbox), then sign in." :
        t === "noname" ? "Signed in. Now pick the name you want to show, then press Save name." :
        "Something went wrong. Try again in a bit.";
      if (t === "noname") { f.dataset.mode = "up"; go.textContent = "Save name"; f.name.focus(); }
    } finally { go.disabled = false; }
  });
}
document.addEventListener("click", async e => {
  const b = e.target.closest("button[data-adm]"); if (!b || !isAdmin()) return;
  const {adm, t, id} = b.dataset, item = b.closest("[data-item]"), text = item?.querySelector(".adm-text");
  const patch = body => api(`/rest/v1/${t}?id=eq.${id}`, {method:"PATCH", headers:{"Content-Type":"application/json", Prefer:"return=minimal"}, body:JSON.stringify(body)});
  const done = r => { if (!r.ok) { b.textContent = "Failed, try again"; b.disabled = false; return; } refreshAll(); };
  if (adm === "hide" || adm === "show") { b.disabled = true; done(await patch({hidden: adm === "hide"})); }
  else if (adm === "del") {
    if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Sure? Tap again"; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = "Delete"; } }, 4000); return; }
    b.disabled = true;
    const r = await api(`/rest/v1/${t}?id=eq.${id}`, {method:"DELETE", headers:{Prefer:"return=minimal"}});
    if (r.ok && b.dataset.img) api("/storage/v1/object/art/" + encodeURIComponent(b.dataset.img), {method:"DELETE"}).catch(() => {});
    done(r);
  } else if (adm === "edit" && text) {
    const ed = document.createElement("div"); ed.className = "fr-form adm-ed";
    ed.innerHTML = `<textarea maxlength="2000"></textarea><div class="row"><button type="button" data-adm="save" data-t="${t}" data-id="${id}">Save</button><button type="button" class="adm-link" data-adm="cancel" data-t="${t}" data-id="${id}">Cancel</button></div>`;
    ed.querySelector("textarea").value = text.textContent;
    text.hidden = true; text.after(ed); b.closest(".adm-row").hidden = true;
  } else if (adm === "cancel") { refreshAll(); }
  else if (adm === "save") {
    const v = item.querySelector(".adm-ed textarea").value.trim();
    if (!v && t === "comments") return;
    b.disabled = true; done(await patch({body: v}));
  }
});
let posts = [], filter = "all";
function renderPosts(){
  const grid = document.getElementById("frGrid"); if (!grid) return;
  if (!hasDb) { grid.innerHTML = ""; return; }
  const list = posts.filter(p => filter === "all" || p.kind === filter);
  grid.innerHTML = list.length ? list.map(p => `<article class="cc fr-post${p.hidden ? " is-hidden" : ""}" data-item>
    ${p.image_path ? `<a href="${esc(imgUrl(p.image_path))}" target="_blank" rel="noopener"><img src="${esc(imgUrl(p.image_path))}" alt="${esc(p.kind === "art" ? "Art by " + p.name : "Picture from " + p.name)}" loading="lazy"></a>` : ""}
    <span class="fr-tag">${p.kind === "art" ? "Art" : "Idea"}</span>
    <div><div>${who(p)}</div><div class="when">${new Date(p.created_at).toLocaleDateString(undefined, {day:"numeric", month:"short", year:"numeric"})}</div></div>
    ${p.body || isAdmin() ? `<p class="adm-text">${esc(p.body)}</p>` : ""}
    ${admBtns("posts", p)}
  </article>`).join("") : `<p class="empty">Nothing here yet. Be the first!</p>`;
}
const imgUrl = path => S.url.replace(/\/$/, "") + "/storage/v1/object/public/art/" + encodeURIComponent(path);
async function loadPosts(){
  if (!hasDb) return;
  try {
    const r = await api("/rest/v1/posts?select=id,created_at,kind,name,body,image_path,hidden,user_id&order=created_at.desc&limit=200");
    if (!r.ok) throw new Error(r.status);
    posts = await r.json(); renderPosts();
  } catch (e) { const g = document.getElementById("frGrid"); if (g) g.innerHTML = `<p class="empty">Couldn't load posts. Check your connection and reload.</p>`; }
}
document.querySelectorAll("[data-f]").forEach(b => b.addEventListener("click", () => {
  filter = b.dataset.f;
  document.querySelectorAll("[data-f]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  renderPosts();
}));
const form = document.getElementById("frForm");
if (form && hasDb) {
  try { form.name.value = localStorage.getItem("wt-name") || ""; } catch(e) {}
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const msg = document.getElementById("frMsg"), btn = form.querySelector("button[type=submit]");
    const say = t => msg.textContent = t;
    if (form.website.value) return;                       // bot trap
    const name = sess?.name || form.name.value.trim(), body = form.body.value.trim(), kind = form.kind.value, file = form.img.files[0];
    if (!name) { say("Add your name first."); form.name.focus(); return; }
    if (!body && !file) { say("Write something or add a picture."); return; }
    if (file && file.size > 20 * 1024 * 1024) { say("That picture is over 20 MB. Try a smaller one."); return; }
    let last = 0; try { last = +localStorage.getItem("wt-last") || 0; } catch(e) {}
    if (Date.now() - last < 30000) { say("Give it a few seconds before posting again."); return; }
    btn.disabled = true; say("Posting...");
    try {
      let image_path = null;
      if (file) {
        const ext = ({"image/png":"png","image/jpeg":"jpg","image/webp":"webp","image/gif":"gif"})[file.type];
        if (!ext) throw new Error("type");
        image_path = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2)) + "." + ext;
        const up = await api("/storage/v1/object/art/" + image_path, {method:"POST", headers:{"Content-Type": file.type, "x-upsert":"false"}, body:file});
        if (!up.ok) throw new Error("upload");
      }
      const r = await api("/rest/v1/posts", {method:"POST", headers:{"Content-Type":"application/json", Prefer:"return=minimal"},
        body: JSON.stringify({kind, name, body, image_path})});
      if (!r.ok) throw new Error(await postErr(r));
      try { localStorage.setItem("wt-name", name); localStorage.setItem("wt-last", String(Date.now())); } catch(e) {}
      form.body.value = ""; form.img.value = "";
      say("Posted. Thank you!");
      loadPosts();
    } catch (err) {
      say(err.message === "type" ? "Use a PNG, JPG, WEBP or GIF picture." : err.message === "taken" ? takenMsg : "Something went wrong. Try again in a bit.");
    } finally { btn.disabled = false; }
  });
}

// ---------- Comments (our own, on Supabase: just a name, no account) ----------
// Each box has a data-term (the chapter's name); comments are stored under that term.
function mountComments(box){
  if (!box || box.dataset.on) return;
  box.dataset.on = "1";
  if (!hasDb) { box.innerHTML = `<p class="cmt-soon">Comments are coming soon.</p>`; return; }
  const term = box.dataset.term;
  box.innerHTML = `<form class="fr-form cmt-form" novalidate>
      <label class="nm-field">Your name<input type="text" name="name" maxlength="40" required autocomplete="nickname"></label>
      <label>Comment<textarea name="body" maxlength="2000" required placeholder="What do you think?"></textarea></label>
      <label class="fr-hp" aria-hidden="true">Leave empty<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
      <div class="row"><button type="submit">Comment</button><p class="fr-msg" role="status"></p></div>
    </form>
    <ul class="cmt-list"><li class="cmt-soon">Loading comments...</li></ul>`;
  const f = box.querySelector("form"), list = box.querySelector(".cmt-list"), msg = box.querySelector(".fr-msg");
  const say = t => msg.textContent = t;
  try { f.name.value = localStorage.getItem("wt-name") || ""; } catch(e) {}
  const load = async () => {
    try {
      const r = await api("/rest/v1/comments?select=id,created_at,name,body,hidden,user_id&term=eq." + encodeURIComponent(term) + "&order=created_at.asc&limit=500");
      if (!r.ok) throw new Error(r.status);
      const cs = await r.json();
      list.innerHTML = cs.length ? cs.map(c => `<li data-item${c.hidden ? ' class="is-hidden"' : ""}><div>${who(c)} <span class="when">${new Date(c.created_at).toLocaleDateString(undefined, {day:"numeric", month:"short", year:"numeric"})}</span></div><p class="adm-text">${esc(c.body)}</p>${admBtns("comments", c)}</li>`).join("")
        : `<li class="cmt-soon">No comments yet. Be the first!</li>`;
    } catch (e) {
      list.innerHTML = `<li class="cmt-soon">${e.message === "404" ? "Comments are almost ready. Check back soon." : "Couldn't load comments. Check your connection and reload."}</li>`;
    }
  };
  f.addEventListener("submit", async e => {
    e.preventDefault();
    if (f.website.value) return;                          // bot trap
    const name = sess?.name || f.name.value.trim(), body = f.body.value.trim();
    if (!name) { say("Add your name first."); f.name.focus(); return; }
    if (!body) { say("Write something first."); f.body.focus(); return; }
    let last = 0; try { last = +localStorage.getItem("wt-last") || 0; } catch(e) {}
    if (Date.now() - last < 15000) { say("Give it a few seconds before posting again."); return; }
    const btn = f.querySelector("button[type=submit]"); btn.disabled = true; say("Posting...");
    try {
      const r = await api("/rest/v1/comments", {method:"POST", headers:{"Content-Type":"application/json", Prefer:"return=minimal"},
        body: JSON.stringify({term, name, body})});
      if (!r.ok) throw new Error(await postErr(r));
      try { localStorage.setItem("wt-name", name); localStorage.setItem("wt-last", String(Date.now())); } catch(e) {}
      f.body.value = ""; say("Posted. Thank you!"); load();
    } catch (err) { say(err.message === "taken" ? takenMsg : "Something went wrong. Try again in a bit."); }
    finally { btn.disabled = false; }
  });
  reloaders.add(load);
  load();
}

// A Comments button on every chapter card (the cards get redrawn when searching, so watch for that).
const CB = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>`;
// Each chapter's comment thread is named after its card. Unnumbered cards ("Chapter") get
// their part of the story and their place in it, e.g. "Age 14: Chapter 2". While searching,
// the place can't be counted, so the buttons only show with the search box empty.
function termFor(a){
  const num = a.querySelector(".num")?.textContent.trim() || "Chapter";
  if (/\d|[IVX]\b|Epilogue|Prologue/.test(num)) return num;
  const t = a.querySelector("h3")?.childNodes[0]?.textContent.trim() || "";
  if (t && t !== "Title to come") return num + ": " + t;
  const sec = a.closest("section.sec"), h = sec?.querySelector(".sec-h h2")?.textContent.trim() || "";
  const same = [...(sec || document).querySelectorAll("article.cc:not(.gap)")].filter(x => (x.querySelector(".num")?.textContent.trim() || "Chapter") === num);
  return (h ? h + ": " : "") + num + (same.length > 1 ? " " + (same.indexOf(a) + 1) : "");
}
function addButtons(){
  if ((document.getElementById("chSearch")?.value || "").trim()) return;
  document.querySelectorAll("#v-chapters article.cc:not(.gap):not([data-cmt])").forEach(a => {
    a.dataset.cmt = "1";
    const term = termFor(a).slice(0, 120);
    const b = document.createElement("button");
    b.type = "button"; b.className = "cmt-btn"; b.setAttribute("aria-expanded", "false");
    b.innerHTML = CB + "Comments";
    const box = document.createElement("div"); box.className = "cmt-box"; box.hidden = true; box.dataset.term = term;
    b.addEventListener("click", () => {
      box.hidden = !box.hidden; b.setAttribute("aria-expanded", String(!box.hidden));
      b.lastChild.textContent = box.hidden ? "Comments" : "Hide comments";
      if (!box.hidden) mountComments(box);
    });
    a.append(b, box);
  });
}
const chv = document.getElementById("v-chapters");
if (chv) { addButtons(); new MutationObserver(addButtons).observe(chv, {childList:true, subtree:true}); }

loadPosts();
})();
