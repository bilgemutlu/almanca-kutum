{
// ================= Yardımcılar =================
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad = n => String(n).padStart(2, "0");
const dkey = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const today = () => dkey(new Date());
const addDays = (k, n) => { const [y, m, d] = k.split("-").map(Number); return dkey(new Date(y, m - 1, d + n)); };
const uid = () => "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const now = () => Date.now();
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
const MONTHS = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const DAYS = ["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];
const ICON = {
  spk: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg>',
  del: '<svg viewBox="0 0 24 24"><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M7 4v16"/><path d="M17 4v16"/></svg>',
  stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><path d="M18 5L9 12l9 7z"/><path d="M6 5v14"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M6 5l9 7-9 7z"/><path d="M18 5v14"/></svg>'
};

// ================= Kutu sistemi =================
// Kutu 0 = yeni, 1..6 = kutular, 7 = öğrenildi. Değer: kaç gün sonra tekrar.
const INT = [0, 1, 2, 4, 7, 14, 30, 60];
const BOXN = ["Yeni", "Kutu 1", "Kutu 2", "Kutu 3", "Kutu 4", "Kutu 5", "Kutu 6", "Öğrenildi"];
const BOXC = ["#b8a8c8", "#e5484d", "#f08a3c", "#e9b730", "#7cc35a", "#2fa36b", "#2a8fc4", "#6b4fd6"];
const DIRN = { de: "Almanca → İngilizce", en: "İngilizce → Almanca" };

// Planlayıcıyla aynı başlangıç: 1. hafta 28 Aralık 2026 pazartesi
const START = "2026-12-28";
function weekNow() {
  const [y, m, d] = START.split("-").map(Number);
  const diff = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(y, m - 1, d)) / 864e5);
  return Math.floor(diff / 7) + 1; // 1'den küçük olabilir (başlamadan önce)
}

// ================= Durum =================
const DEF_SET = { rate: 0.9, auto: true, size: 25, newDay: 10, dir: "mix", u: 0 };
let S = LS.get("ak.state", null) || { v: 1, words: {}, lists: {}, meta: {} };
function fixState() {
  S.words ||= {}; S.lists ||= {}; S.meta ||= {}; S.notes ||= {};
  const m = S.meta;
  m.set = Object.assign({}, DEF_SET, m.set || {});
  m.st ||= {}; m.act ||= {}; m.log ||= {}; m.intro ||= {}; m.lastList ||= { id: "", u: 0 };
}
fixState();
let saveT = null;
function save(sync = true) {
  LS.set("ak.state", S);
  invalidate();
  if (sync) { clearTimeout(saveT); saveT = setTimeout(() => Sync.run(), 4000); }
}

// Hazır kelimeler: haftalık paketler (w1..w26) ve hikâye bölümleri (k1, k2)
const BASE = {}, BLISTS = {};
PACKS.forEach(p => {
  const lid = "w" + p.week;
  BLISTS[lid] = { id: lid, name: p.de, tr: p.tr, week: p.week, kind: "week" };
  p.words.forEach((w, i) => { const id = "p" + p.week + "_" + i; BASE[id] = { id, a: w.a, de: w.de, pl: w.pl, en: w.en, ex: "", note: "", lists: [lid] }; });
});
STORIES.forEach(c => {
  const lid = "k" + c.id;
  BLISTS[lid] = { id: lid, name: "Bölüm " + c.id + ": " + c.title, tr: c.tr, week: c.week, kind: "chapter", ch: c.id };
  c.vocab.forEach((w, i) => { const id = "k" + c.id + "_" + i; BASE[id] = { id, a: w.a, de: w.de, pl: w.pl, en: w.en, ex: "", note: "", lists: [lid] }; });
});

let CACHE = null;
function invalidate() { CACHE = null; }
function getWord(id) {
  const b = BASE[id], o = S.words[id];
  if (!b && !o) return null;
  return Object.assign({ ex: "", note: "", pl: "", a: "", lists: [], d: {} }, b || {}, o || {}, { id, builtin: !!b });
}
function words() {
  if (CACHE) return CACHE;
  const ids = new Set([...Object.keys(BASE), ...Object.keys(S.words)]);
  CACHE = [...ids].map(getWord).filter(w => w && !w.del && w.de);
  return CACHE;
}
function setWord(id, patch) {
  S.words[id] = Object.assign({}, S.words[id] || {}, patch, { u: now() });
  save();
}
function lists() {
  const out = Object.values(BLISTS).map(l => Object.assign({}, l, S.lists[l.id] && !S.lists[l.id].del ? { name: S.lists[l.id].name || l.name } : {}));
  Object.values(S.lists).forEach(l => { if (!BLISTS[l.id] && !l.del) out.push(Object.assign({ kind: "own" }, l)); });
  return out;
}
function getList(id) {
  if (id === "all") return { id, name: "Tüm kelimelerim", kind: "virtual" };
  if (id === "hard") return { id, name: "Zorlandıklarım", kind: "virtual" };
  return lists().find(l => l.id === id) || null;
}
function listActive(id) {
  const a = S.meta.act[id];
  if (a) return !!a.on;
  const l = BLISTS[id];
  if (l && l.kind === "week") return l.week <= weekNow();
  return !!l ? false : true;
}
function setListActive(id, on) { S.meta.act[id] = { on, u: now() }; save(); }
function wordActive(w) {
  if (!w.builtin) return true;
  return w.lists.some(listActive) || !!w.on;
}
function inList(w, lid) {
  if (lid === "all") return wordActive(w);
  if (lid === "hard") return isHard(w);
  return w.lists.includes(lid);
}
function st(w, dir) { return Object.assign({ b: 0, due: "", n: 0, ok: 0, no: 0 }, (w.d || {})[dir] || {}); }
function isHard(w) { return ["de", "en"].some(d => { const s = st(w, d); return s.no >= 3 && s.b <= 2; }); }
function minBox(w) { return Math.min(st(w, "de").b, st(w, "en").b); }

// ================= Ses =================
let voices = [], claudeTTS = null, speakTok = 0;
function loadVoices() {
  try { voices = speechSynthesis.getVoices().filter(v => /^de/i.test(v.lang)); } catch (e) { voices = []; }
  renderVoices();
}
if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
// Almanca sesleri kaliteye göre sırala: Premium/Gelişmiş > Anna, Petra… > diğerleri; şaka sesleri (Eddy, Grandma…) en sona
function vscore(v) {
  const n = v.name;
  let sc = 0;
  if (/premium/i.test(n)) sc += 50; if (/enhanced|erweitert|gelişmiş|verbessert/i.test(n)) sc += 40;
  if (/anna|petra|helena|katja|markus|yannick|viktor|martin/i.test(n)) sc += 20;
  if (/google deutsch/i.test(n)) sc += 15;
  if (/microsoft .*online/i.test(n)) sc += 30;
  if (/eddy|flo|grandma|grandpa|oma|opa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|wobble|zarvox|trinoids|whisper|jester|organ|superstar|ralph|fred|junior|kathy/i.test(n)) sc -= 60;
  if (v.lang === "de-DE") sc += 5;
  if (v.localService) sc += 3;
  return sc;
}
function pickVoice() {
  const want = LS.get("ak.voice", "");
  return voices.find(v => v.name === want) || [...voices].sort((a, b) => vscore(b) - vscore(a))[0] || null;
}
const VOICE_HELP = `<h2>Almanca ses yüklü değil</h2>
<p>Bu cihazda Almanca bir ses olmadığı için okuma Türkçe sesle yapılıyordu, bu yüzden telaffuz yanlıştı. Ücretsiz bir Almanca ses indirmen yeterli, sonra internetsiz de doğru telaffuzla okur:</p>
<p><b>Mac:</b> Sistem Ayarları → Erişilebilirlik → Sesli İçerik → "Sistem sesi" yanındaki <b>ⓘ / Sesleri Yönet</b> → <b>Almanca</b> → <b>Anna (Premium)</b> veya <b>Anna (Gelişmiş)</b> yanındaki indir simgesi. Sonra tarayıcıyı tamamen kapatıp yeniden aç.</p>
<p><b>iPhone / iPad:</b> Ayarlar → Erişilebilirlik → Sesli İçerik → Sesler → <b>Almanca</b> → <b>Anna (Gelişmiş)</b> indir. Sonra uygulamayı kapatıp yeniden aç.</p>
<p><b>Android:</b> Ayarlar → Sistem → Diller → Metin okuma çıkışı → Google → Ses verilerini yükle → <b>Almanca</b>.</p>
<p class="muted">İndirdikten sonra Ayarlar'daki "Almanca ses" listesinden en doğal geleni seçebilirsin.</p>
<div class="row" style="justify-content:flex-end"><button class="btn" type="button" id="vh-x">Tamam</button></div>`;
function voiceHelp() { openDlg(VOICE_HELP, () => $("vh-x").addEventListener("click", closeDlg)); }
// Önce cihazın kendi sesi; cihazda Almanca ses yoksa ya da ses başlamazsa Claude sesi (sadece Claude içinde açılınca)
try { window.claude && window.claude.use && window.claude.use("tts").then(t => { claudeTTS = t; }).catch(() => {}); } catch (e) {}
const cleanTxt = t => String(t).replace(/\(.*?\)/g, "").replace(/…|\.\.\./g, " ").replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "").replace(/[„“‚‘"]/g, "").trim();
function stopSpeak() { speakTok++; try { speechSynthesis.cancel(); } catch (e) {} try { claudeTTS && claudeTTS.stop(); } catch (e) {} }
function speakDevice(t, opt, tok) {
  const ss = "speechSynthesis" in window ? window.speechSynthesis : null;
  if (!ss) { toast("Bu cihaz sesli okumayı desteklemiyor."); return; }
  if (!voices.length) loadVoices();
  if (!voices.length) { voiceHelp(); return; } // Türkçe sesle yanlış okumaktansa hiç okuma
  try {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = "de-DE"; const v = (opt.vname && voices.find(x => x.name === opt.vname)) || (opt.male && voices.find(x => MALE.test(x.name))) || pickVoice(); if (v) u.voice = v;
    u.rate = opt.rate || S.meta.set.rate || 0.9;
    if (opt.pitch) u.pitch = opt.pitch;
    let started = false;
    u.onstart = () => { started = true; };
    u.onend = () => { if (tok === speakTok && opt.end) opt.end(); };
    u.onerror = e => { if (tok !== speakTok || /interrupted|canceled/.test(e.error)) return; if (opt.fail) return opt.fail(e.error); toast("Ses çalınamadı: " + e.error); };
    ss.speak(u);
    if (ss.paused) ss.resume();
    setTimeout(() => { if (tok === speakTok && !started && !ss.speaking) { ss.cancel(); if (opt.fail) return opt.fail("nostart"); toast(voices.length ? "Ses başlamadı. Bilgisayarın sesi açık mı?" : "Bu cihazda Almanca ses yüklü değil. Ayarlar'daki açıklamaya bak."); } }, 2000);
  } catch (e) { toast("Ses çalınamadı."); }
}
const MALE = /markus|yannick|viktor|martin|helmut|daniel|stefan|conrad|hans|klaus|male|männ/i;
function speakClaude(t, opt, tok) {
  let done = false;
  const o = { language: "de", rate: Math.max(0.7, Math.min(1.5, opt.rate || S.meta.set.rate || 0.9)) };
  if (opt.cv) o.voice = opt.cv;
  claudeTTS.speak(t, o)
    .then(() => { done = true; if (tok === speakTok && opt.end) opt.end(); })
    .catch(e => {
      done = true;
      const code = e && e.code || "unknown";
      if (tok !== speakTok || /viewer_stopped|interrupted|replaced|stopped/.test(code)) return;
      if (code === "not_granted" || code === "unavailable") { claudeTTS = null; speakDevice(t, opt, tok); return; }
      if (opt.cv) { speakClaude(t, Object.assign({}, opt, { cv: null }), tok); return; }
      if (opt.fail) { opt.fail(code); return; }
      toast("Claude sesi çalınamadı (" + code + ").");
    });
}
// Claude içinde açıldıysa Claude'un sesi, diğer her yerde (asıl uygulama) cihazın kendi sesi
function speak(text, opt = {}) {
  const t = cleanTxt(text); if (!t) return;
  stopSpeak(); const tok = speakTok;
  if (claudeTTS) speakClaude(t, opt, tok); else speakDevice(t, opt, tok);
}
const sayWord = w => speak((w.a ? w.a + " " : "") + w.de);

// ================= Toast ve diyalog =================
let toastT;
function toast(msg, undo) {
  const t = $("toast");
  t.innerHTML = "<span></span>" + (undo ? '<button type="button">Geri al</button>' : "");
  t.firstChild.textContent = msg;
  if (undo) t.lastChild.addEventListener("click", () => { undo(); t.hidden = true; });
  t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, undo ? 6000 : 2600);
}
function openDlg(html, onReady) {
  const ov = $("ov");
  ov.innerHTML = '<div class="dlg" role="dialog" aria-modal="true">' + html + "</div>";
  ov.hidden = false;
  onReady && onReady(ov.firstChild);
  const f = ov.querySelector("input,textarea,select,button"); f && f.focus();
}
function closeDlg() { $("ov").hidden = true; $("ov").innerHTML = ""; }
$("ov").addEventListener("click", e => { if (e.target.id === "ov") closeDlg(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("ov").hidden) closeDlg(); });

// ================= Kelime formu =================
function wordForm(id, defList, pre) {
  const w = id ? getWord(id) : Object.assign({ de: "", a: "", pl: "", en: "", ex: "", note: "", lists: defList ? [defList] : [] }, pre || {});
  const ls = lists();
  const own = ls.filter(l => l.kind === "own"), wk = ls.filter(l => l.kind !== "own");
  const cb = l => `<label><input type="checkbox" value="${esc(l.id)}" ${w.lists.includes(l.id) ? "checked" : ""}> ${esc(l.kind === "week" ? "H" + l.week + " · " + l.name : l.name)}</label>`;
  openDlg(`
   <h2>${id ? "Kelimeyi düzenle" : "Yeni kelime"}</h2>
   <form id="wf">
    <div class="two">
     <label class="fl">Artikel<select id="f-a"><option value="">yok</option><option>der</option><option>die</option><option>das</option></select></label>
     <label class="fl">Almanca<input id="f-de" required autocomplete="off" autocapitalize="off" placeholder="Hund ya da der Hund"></label>
    </div>
    <p class="warn" id="f-dup" hidden></p>
    <label class="fl">Çoğul (isteğe bağlı)<input id="f-pl" autocomplete="off" placeholder="Hunde"></label>
    <label class="fl">İngilizce<input id="f-en" required autocomplete="off" placeholder="dog"></label>
    <label class="fl">Örnek cümle (isteğe bağlı)<textarea id="f-ex" rows="2" placeholder="Der Hund ist sehr süß."></textarea></label>
    <label class="fl">Not / kaynak (isteğe bağlı)<input id="f-note" autocomplete="off" placeholder="Kitap adı, sayfa…"></label>
    <div class="fl">Listeler
     <div class="cbx" id="f-ls">${own.map(cb).join("")}${own.length ? "" : '<span class="muted">Henüz kendi listen yok.</span>'}</div>
     <details style="margin-top:6px"><summary class="muted">Haftalık temalar ve bölümler</summary><div class="cbx">${wk.map(cb).join("")}</div></details>
    </div>
    <div class="row" style="justify-content:space-between;margin-top:8px">
     <div class="row">${id ? '<button type="button" class="btn ghost" id="f-del">Sil</button>' : ""}${id ? '<button type="button" class="btn ghost" id="f-reset">İlerlemeyi sıfırla</button>' : ""}</div>
     <div class="row"><button type="button" class="btn ghost" id="f-x">Vazgeç</button><button class="btn" type="submit">${id ? "Kaydet" : "Ekle"}</button></div>
    </div>
   </form>`, d => {
    $("f-a").value = w.a || ""; $("f-de").value = w.de; $("f-pl").value = w.pl || ""; $("f-en").value = w.en;
    $("f-ex").value = w.ex || ""; $("f-note").value = w.note || "";
    if (pre && pre.de) setTimeout(() => { splitArt(); $("f-en").focus(); }, 0);
    const splitArt = () => {
      const m = $("f-de").value.trim().match(/^(der|die|das)\s+(.+)$/i);
      if (m) { $("f-a").value = m[1].toLowerCase(); $("f-de").value = m[2]; }
      const v = $("f-de").value.trim().toLowerCase();
      const dup = v && words().find(x => x.id !== id && x.de.trim().toLowerCase() === v);
      $("f-dup").hidden = !dup;
      if (dup) $("f-dup").textContent = "Bu kelime zaten var: " + (dup.a ? dup.a + " " : "") + dup.de + " = " + dup.en;
    };
    $("f-de").addEventListener("blur", splitArt);
    $("f-de").addEventListener("input", () => { if (/^(der|die|das)\s/i.test($("f-de").value)) splitArt(); });
    $("f-x").addEventListener("click", closeDlg);
    if (id) {
      $("f-del").addEventListener("click", () => { closeDlg(); delWord(id); });
      $("f-reset").addEventListener("click", () => { setWord(id, { d: {} }); closeDlg(); toast("İlerleme sıfırlandı."); route(); });
    }
    $("wf").addEventListener("submit", e => {
      e.preventDefault(); splitArt();
      const de = $("f-de").value.trim(), en = $("f-en").value.trim();
      if (!de || !en) return;
      const sel = [...d.querySelectorAll(".cbx input:checked")].map(x => x.value);
      const data = { de, en, a: $("f-a").value, pl: $("f-pl").value.trim(), ex: $("f-ex").value.trim(), note: $("f-note").value.trim(), lists: sel };
      if (id) { setWord(id, data); toast("Kaydedildi."); }
      else {
        const nid = uid(); data.c = now();
        S.words[nid] = Object.assign(data, { u: now(), d: {} });
        if (sel[0]) S.meta.lastList = { id: sel[0], u: now() };
        save(); toast("Eklendi: " + (data.a ? data.a + " " : "") + de);
      }
      closeDlg(); route();
    });
  });
}
function delWord(id) {
  const prev = S.words[id] ? JSON.parse(JSON.stringify(S.words[id])) : null;
  setWord(id, { del: true });
  route();
  toast("Kelime silindi.", () => { if (prev) { S.words[id] = Object.assign(prev, { u: now() }); } else { S.words[id] = { u: now(), del: false }; } save(); route(); });
}

// ================= Kuyruk oluşturma =================
function buildMixed(dirMode) {
  const t = today(), due = [], fresh = [];
  const introToday = S.meta.intro[t] || 0;
  words().filter(wordActive).forEach(w => {
    const cands = [];
    for (const dir of ["de", "en"]) {
      if (dirMode !== "mix" && dirMode !== dir) continue;
      const s = st(w, dir);
      if (s.b >= 1 && s.due <= t) cands.push({ id: w.id, dir, b: s.b, due: s.due });
    }
    if (cands.length) { cands.sort((a, b) => a.b - b.b); due.push(cands[0]); return; }
    // yeni kelime: önce Almanca yönü, sonra İngilizce yönü açılır
    const sd = st(w, "de"), se = st(w, "en");
    if (dirMode !== "en" && sd.b === 0) fresh.push({ id: w.id, dir: "de", b: 0, c: w.c || 0, nw: true });
    else if (dirMode === "en" && se.b === 0) fresh.push({ id: w.id, dir: "en", b: 0, c: w.c || 0, nw: true });
  });
  due.sort((a, b) => a.b - b.b || (a.due < b.due ? -1 : 1));
  fresh.sort((a, b) => (b.c || 0) - (a.c || 0));
  const size = S.meta.set.size || 25;
  const newLeft = Math.max(0, (S.meta.set.newDay ?? 10) - introToday);
  const q = due.slice(0, size);
  q.push(...fresh.slice(0, Math.min(newLeft, Math.max(0, size - q.length))));
  return { q: shuffleSoft(q), due: due.length, fresh: Math.min(fresh.length, newLeft) };
}
function buildList(lid, dirMode) {
  const ws = words().filter(w => inList(w, lid));
  const q = [];
  ws.forEach(w => {
    let dir;
    if (dirMode !== "mix") dir = dirMode;
    else { const a = st(w, "de"), b = st(w, "en"); dir = a.b === 0 ? "de" : (b.b <= a.b ? "en" : "de"); }
    const s = st(w, dir);
    if (s.b >= 6) return; // Kutu 6 ve öğrenilenler çıkmaz
    q.push({ id: w.id, dir, b: s.b, due: s.due || "0" });
  });
  q.sort((a, b) => a.b - b.b || (a.due < b.due ? -1 : 1));
  return shuffleSoft(q.slice(0, Math.min(S.meta.set.size || 25, 30)));
}
function shuffleSoft(q) { // küçük gruplar içinde karıştır, zayıflar yine önde kalsın
  const out = [];
  for (let i = 0; i < q.length; i += 6) { const g = q.slice(i, i + 6); for (let j = g.length - 1; j > 0; j--) { const k = Math.floor(Math.random() * (j + 1)); [g[j], g[k]] = [g[k], g[j]]; } out.push(...g); }
  return out;
}

// ================= Çalışma oturumu =================
let SES = null;
function startSession(mode, lid) {
  const dir = S.meta.set.dir || "mix";
  let q;
  if (mode === "list") { if (lid !== "all" && lid !== "hard" && !listActive(lid)) setListActive(lid, true); q = buildList(lid, dir); }
  else q = buildMixed(dir).q;
  if (!q.length) { toast(mode === "list" ? "Bu listede çalışılacak kelime yok." : "Bugünlük tekrar bitti!"); return; }
  SES = { q: q.map(x => ({ id: x.id, dir: x.dir })), i: 0, total: q.length, flipped: false, done: new Set(), res: [0, 0, 0, 0], title: mode === "list" ? getList(lid).name : "Günün tekrarı", lid };
  location.hash = "#calis"; route();
}
function wordHtml(w) {
  const cls = w.a ? "a-" + w.a : "";
  return `<span class="${cls}">${w.a ? "<b>" + esc(w.a) + "</b> " : ""}${esc(w.de)}</span>`;
}
function renderSession() {
  if (!SES) { location.hash = "#bugun"; return; }
  $("stitle").textContent = SES.title;
  const left = SES.q.length - SES.i;
  $("scount").textContent = left > 0 ? "· " + left + " kart kaldı" : "";
  $("sprog").style.width = Math.round(100 * SES.i / Math.max(1, SES.q.length)) + "%";
  const A = $("sarea");
  if (SES.i >= SES.q.length) {
    const r = SES.res;
    A.innerHTML = `<div class="card done"><h1 style="font-size:40px">Bravo!</h1><p>${SES.done.size} kart çalıştın.</p>
      <div class="stat" style="justify-content:center"><div><b style="color:#c9303b">${r[0]}</b>Bilemedim</div><div><b style="color:#d9822b">${r[1]}</b>Zor</div><div><b style="color:#1f8f55">${r[2]}</b>İyi</div><div><b style="color:#2a6fd6">${r[3]}</b>Kolay</div></div>
      <div class="row" style="justify-content:center;margin-top:18px"><a class="btn" href="#bugun">Ana sayfa</a>${SES.lid ? `<button class="btn ghost" id="again" type="button">Tekrar çalış</button>` : ""}</div></div>`;
    if (SES.lid) $("again").addEventListener("click", () => startSession("list", SES.lid));
    return;
  }
  const it = SES.q[SES.i], w = getWord(it.id);
  if (!w || w.del) { SES.i++; renderSession(); return; }
  const s = st(w, it.dir), f = SES.flipped;
  const deSide = `<div class="w">${wordHtml(w)}</div>${w.pl && f ? `<div class="pl">Çoğul: ${esc(w.pl)}</div>` : ""}`;
  const enSide = `<div class="w" style="font-size:clamp(26px,6vw,38px)">${esc(w.en)}</div>`;
  const front = it.dir === "de" ? deSide : enSide, back = it.dir === "de" ? enSide : deSide;
  const spk = `<button class="icon" id="cspk" type="button" aria-label="Almancasını dinle">${ICON.spk}</button>`;
  const showSpk = it.dir === "de" || f;
  A.innerHTML = `<div class="fc ${w.a && (it.dir === "de" || f) ? w.a : ""}">
    <div class="dir">${DIRN[it.dir]}</div><div class="bx">${s.b ? BOXN[s.b] : "Yeni kelime"}</div>
    ${front}${showSpk ? spk : ""}
    ${f ? `<hr>${back}${w.ex ? `<div class="exs">${esc(w.ex)}</div>` : ""}${w.note ? `<div class="muted">${esc(w.note)}</div>` : ""}` : ""}
   </div>
   ${f ? `<div class="rate">${[0, 1, 2, 3].map(r => `<button type="button" class="r${r}" data-r="${r}">${["Bilemedim", "Zor", "İyi", "Kolay"][r]}<small>${hint(s.b, r)}</small></button>`).join("")}</div>
       <p class="muted" style="text-align:center;margin-top:10px"><button class="btn ghost sm" id="cedit" type="button">Düzenle</button></p>`
     : `<div class="reveal"><button class="btn big" id="flip" type="button">Cevabı göster</button></div>`}`;
  $("cspk") && $("cspk").addEventListener("click", () => sayWord(w));
  $("flip") && $("flip").addEventListener("click", flip);
  $("cedit") && $("cedit").addEventListener("click", () => wordForm(w.id));
  A.querySelectorAll("[data-r]").forEach(b => b.addEventListener("click", () => rate(+b.dataset.r)));
  if (S.meta.set.auto && showSpk && !SES.spoken) { SES.spoken = true; sayWord(w); }
}
function hint(b, r) {
  if (r === 0) return "yarın";
  const nb = r === 1 ? Math.max(1, b) : Math.min(7, b + (r === 2 ? 1 : 2));
  const d = r === 1 ? Math.max(1, Math.floor(INT[nb] / 2)) : INT[nb];
  return d === 1 ? "yarın" : d + " gün";
}
function flip() { SES.flipped = true; SES.spoken = false; renderSession(); }
function rate(r) {
  const it = SES.q[SES.i], w = getWord(it.id), key = it.id + it.dir;
  if (!SES.done.has(key)) {
    SES.done.add(key); SES.res[r]++;
    const s = st(w, it.dir), t = today();
    if (s.b === 0) S.meta.intro[t] = (S.meta.intro[t] || 0) + 1;
    let nb, days;
    if (r === 0) { nb = Math.max(1, s.b - 2); days = 1; }
    else if (r === 1) { nb = Math.max(1, s.b); days = Math.max(1, Math.floor(INT[nb] / 2)); }
    else { nb = Math.min(7, s.b + (r === 2 ? 1 : 2)); days = INT[nb]; }
    const ns = { b: nb, due: addDays(t, days), n: s.n + 1, ok: s.ok + (r > 0 ? 1 : 0), no: s.no + (r === 0 ? 1 : 0), l: t };
    const d = Object.assign({}, w.d || {}, { [it.dir]: ns });
    // Almanca yönü ilk kez görüldüyse İngilizce yönü yarın açılsın
    if (it.dir === "de" && s.b === 0 && !(d.en && d.en.b)) d.en = { b: 1, due: addDays(t, 1), n: 0, ok: 0, no: 0 };
    S.meta.log[t] = (S.meta.log[t] || 0) + 1;
    setWord(it.id, { d });
  }
  if (r === 0) { // bilemediğin kart birkaç kart sonra yeniden gelir
    const reps = SES.q.filter((x, i) => i > SES.i && x.id === it.id && x.dir === it.dir).length;
    if (reps === 0) SES.q.splice(Math.min(SES.q.length, SES.i + 4), 0, { id: it.id, dir: it.dir });
  }
  SES.i++; SES.flipped = false; SES.spoken = false;
  renderSession();
}
document.addEventListener("keydown", e => {
  if ($("v-calis").hidden || !SES || !$("ov").hidden || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  if (SES.i >= SES.q.length) return;
  if (!SES.flipped && (e.key === " " || e.key === "Enter")) { e.preventDefault(); flip(); }
  else if (SES.flipped && /^[1-4]$/.test(e.key)) rate(+e.key - 1);
  else if (e.key.toLowerCase() === "s") { const w = getWord(SES.q[SES.i].id); w && sayWord(w); }
});
$("sexit").addEventListener("click", () => { SES = null; location.hash = "#bugun"; });

// ================= Ana sayfa =================
function boxCounts(ws) {
  const c = Array(8).fill(0);
  ws.forEach(w => c[minBox(w)]++);
  return c;
}
function miniBar(ws) {
  const c = boxCounts(ws), n = ws.length || 1;
  return c.map((v, i) => v ? `<i style="width:${100 * v / n}%;background:${BOXC[i]}" title="${BOXN[i]}: ${v}"></i>` : "").join("");
}
function streak() {
  let s = 0, k = today();
  if (!S.meta.log[k]) k = addDays(k, -1);
  while (S.meta.log[k]) { s++; k = addDays(k, -1); }
  return s;
}
function renderHome() {
  const d = new Date();
  $("today").textContent = d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear() + ", " + DAYS[d.getDay()];
  const dir = S.meta.set.dir || "mix";
  $("dirs").innerHTML = [["mix", "Karışık"], ["de", "DE → EN"], ["en", "EN → DE"]].map(([k, n]) => `<button class="chip" type="button" data-d="${k}" aria-pressed="${dir === k}">${n}</button>`).join("");
  $("dirs").querySelectorAll("button").forEach(b => b.addEventListener("click", () => { S.meta.set.dir = b.dataset.d; S.meta.set.u = now(); save(); renderHome(); }));
  const m = buildMixed(dir), n = m.q.length;
  $("duehead").innerHTML = n ? `Bugün <em>${n}</em> kart seni bekliyor` : "Bugünlük hepsi tamam";
  $("duesub").textContent = n ? `${m.due} tekrar${m.fresh ? ", " + Math.min(m.fresh, n - Math.min(m.due, n)) + " yeni kelime" : ""}` : "İstersen bir listeye ya da temaya ayrıca çalışabilirsin.";
  $("start").disabled = !n;
  const act = words().filter(wordActive), c = boxCounts(act), mx = Math.max(1, ...c);
  $("boxes").innerHTML = c.map((v, i) => `<div><span>${v}</span><i style="height:${Math.max(3, 100 * v / mx)}%;background:${BOXC[i]}"></i>${i === 0 ? "Yeni" : i === 7 ? "Öğr." : i}</div>`).join("");
  $("stats").innerHTML = `<div><b>${streak()}</b><span class="muted">günlük seri</span></div><div><b>${S.meta.log[today()] || 0}</b><span class="muted">bugün çalışılan</span></div><div><b>${act.length}</b><span class="muted">aktif kelime</span></div>`;
  // Bu hafta
  const wn = weekNow(), wk = Math.min(26, Math.max(1, ((wn - 1) % 26) + 1));
  const L = BLISTS["w" + wk], ch = STORIES.find(s => s.week === wk);
  const lw = words().filter(w => inList(w, L.id));
  const hard = words().filter(isHard);
  const mine = words().filter(w => !w.builtin).sort((a, b) => (b.c || 0) - (a.c || 0)).slice(0, 5);
  $("weekcards").innerHTML = `
   <div class="card"><div class="muted">${wn < 1 ? "Program 28 Aralık'ta başlıyor · 1. hafta" : "Bu hafta · " + wn + ". hafta"}</div>
    <h2 style="font-size:28px;margin:4px 0">${esc(L.name)}</h2><div class="muted">${esc(L.tr)} · ${lw.length} kelime</div>
    <div class="mini">${miniBar(lw)}</div>
    <div class="row" style="margin-top:14px"><button class="btn" type="button" id="wkstudy">Bu temaya çalış</button>${ch ? `<a class="btn ghost" href="#bolum-${ch.id}">Bölüm ${ch.id}'i oku</a>` : ""}<a class="btn ghost" href="#liste-${L.id}">Listeyi gör</a></div></div>
   <div class="card"><h3>Son eklediklerim</h3>${mine.length ? `<ul class="wl">${mine.map(w => `<li><span class="tx wd">${wordHtml(w)}<div class="en">${esc(w.en)}</div></span><button class="icon" type="button" data-say="${esc(w.id)}" aria-label="Dinle">${ICON.spk}</button></li>`).join("")}</ul>` : '<p class="muted">Kitaptan ya da dersten öğrendiğin kelimeleri "+ Kelime ekle" ile ekle. Hemen çalışma kutuna girer.</p>'}
    ${hard.length ? `<button class="btn ghost" type="button" id="hardstudy" style="margin-top:10px">Zorlandıklarım (${hard.length})</button>` : ""}</div>`;
  $("wkstudy").addEventListener("click", () => startSession("list", L.id));
  $("hardstudy") && $("hardstudy").addEventListener("click", () => startSession("list", "hard"));
  bindSay($("weekcards"));
}
function bindSay(root) { root.querySelectorAll("[data-say]").forEach(b => b.addEventListener("click", () => { const w = getWord(b.dataset.say); w && sayWord(w); })); }
$("start").addEventListener("click", () => startSession("mixed"));
$("quickadd").addEventListener("click", () => wordForm(null, S.meta.lastList.id || ""));

// ================= Listeler =================
function listCard(l) {
  const ws = words().filter(w => inList(w, l.id));
  const on = l.kind === "virtual" || listActive(l.id);
  return `<a class="lc" href="#liste-${esc(l.id)}"><div class="wk">${l.kind === "week" ? "Hafta " + l.week : l.kind === "chapter" ? "Hikâye" : "Liste"}${on ? "" : " · başlamadı"}</div><h3>${esc(l.name)}</h3><div class="muted">${l.tr ? esc(l.tr) + " · " : ""}${ws.length} kelime</div><div class="mini">${miniBar(ws)}</div></a>`;
}
function wordRow(w) {
  const a = st(w, "de"), b = st(w, "en");
  return `<li><span class="tx wd">${wordHtml(w)}${w.pl ? ` <span class="muted">(${esc(w.pl)})</span>` : ""}<div class="en">${esc(w.en)}</div></span>
   <span class="lv">DE→EN ${a.b ? BOXN[a.b] : "yeni"}<br>EN→DE ${b.b ? BOXN[b.b] : "yeni"}</span>
   <button class="icon" type="button" data-say="${esc(w.id)}" aria-label="Dinle">${ICON.spk}</button>
   <button class="icon" type="button" data-ed="${esc(w.id)}" aria-label="Düzenle">${ICON.edit}</button>
   <button class="icon" type="button" data-dl="${esc(w.id)}" aria-label="Sil">${ICON.del}</button></li>`;
}
function bindRows(root) {
  bindSay(root);
  root.querySelectorAll("[data-ed]").forEach(b => b.addEventListener("click", () => wordForm(b.dataset.ed)));
  root.querySelectorAll("[data-dl]").forEach(b => b.addEventListener("click", () => delWord(b.dataset.dl)));
}
const norm = s => String(s).toLowerCase().normalize("NFC").trim();
function renderLists() {
  const ls = lists();
  const own = ls.filter(l => l.kind === "own");
  $("mylists").innerHTML = [getList("all"), ...(words().some(isHard) ? [getList("hard")] : []), ...own].map(listCard).join("") ;
  $("weeklists").innerHTML = ls.filter(l => l.kind !== "own").sort((a, b) => a.week - b.week || (a.kind < b.kind ? 1 : -1)).map(listCard).join("");
  doSearch();
}
function doSearch() {
  const q = norm($("allsearch").value);
  if (!q) { $("allres").innerHTML = ""; return; }
  const r = words().filter(w => norm(w.de).includes(q) || norm(w.en).includes(q) || norm(w.a + " " + w.de).includes(q)).slice(0, 40);
  $("allres").innerHTML = r.length ? r.map(wordRow).join("") : '<li class="muted">Bulunamadı.</li>';
  bindRows($("allres"));
}
$("allsearch").addEventListener("input", doSearch);
$("addword").addEventListener("click", () => wordForm(null, S.meta.lastList.id || ""));
$("newlist").addEventListener("click", () => nameDlg("Yeni liste", "", n => { const id = "l" + uid(); S.lists[id] = { id, name: n, u: now() }; save(); location.hash = "#liste-" + id; }));
function nameDlg(title, val, cb) {
  openDlg(`<h2>${esc(title)}</h2><form id="nf"><label class="fl">Liste adı<input id="nf-n" required autocomplete="off" placeholder="Örneğin: Harry Potter 1. kitap"></label><div class="row" style="justify-content:flex-end"><button class="btn ghost" type="button" id="nf-x">Vazgeç</button><button class="btn" type="submit">Kaydet</button></div></form>`, () => {
    $("nf-n").value = val;
    $("nf-x").addEventListener("click", closeDlg);
    $("nf").addEventListener("submit", e => { e.preventDefault(); const n = $("nf-n").value.trim(); if (!n) return; closeDlg(); cb(n); });
  });
}
let curList = null;
function renderList(id) {
  const l = getList(id);
  if (!l) { location.hash = "#listeler"; return; }
  curList = id;
  $("lwk").textContent = l.kind === "week" ? "Hafta " + l.week + " · " + l.tr : l.kind === "chapter" ? "Hikâye bölümünün kelimeleri" : l.kind === "virtual" ? "" : "Kendi listem";
  $("ltitle").textContent = l.name;
  const ws = words().filter(w => inList(w, id));
  const c = boxCounts(ws);
  $("lsum").textContent = ws.length + " kelime · " + c[0] + " yeni · " + (c[6] + c[7]) + " neredeyse öğrenildi";
  $("lbar").innerHTML = miniBar(ws);
  const builtin = !!BLISTS[id], virt = l.kind === "virtual";
  $("lren").hidden = builtin || virt; $("ldel").hidden = builtin || virt;
  $("lact").hidden = virt || (!builtin);
  if (builtin) $("lact").textContent = listActive(id) ? "Günlük tekrardan çıkar" : "Günlük tekrara ekle";
  $("ladd").hidden = id === "hard";
  const q = norm($("lsearch").value);
  const shown = ws.filter(w => !q || norm(w.de).includes(q) || norm(w.en).includes(q)).sort((a, b) => minBox(a) - minBox(b) || a.de.localeCompare(b.de, "de"));
  $("lwords").innerHTML = shown.length ? shown.map(wordRow).join("") : '<li class="muted">Bu listede kelime yok. "+ Kelime ekle" ile başla.</li>';
  bindRows($("lwords"));
}
$("lsearch").addEventListener("input", () => renderList(curList));
$("lstudy").addEventListener("click", () => startSession("list", curList));
$("ladd").addEventListener("click", () => wordForm(null, curList === "all" ? "" : curList));
$("lact").addEventListener("click", () => { const on = !listActive(curList); setListActive(curList, on); toast(on ? "Bu listenin kelimeleri günlük tekrara eklendi." : "Liste günlük tekrardan çıkarıldı. İlerlemen duruyor."); renderList(curList); });
$("lren").addEventListener("click", () => { const l = getList(curList); nameDlg("Listeyi yeniden adlandır", l.name, n => { S.lists[curList] = Object.assign({}, S.lists[curList], { name: n, u: now() }); save(); renderList(curList); }); });
$("ldel").addEventListener("click", () => {
  const id = curList, prev = JSON.parse(JSON.stringify(S.lists[id]));
  S.lists[id] = Object.assign({}, prev, { del: true, u: now() }); save();
  location.hash = "#listeler";
  toast("Liste silindi. Kelimeler duruyor, sadece bu listeden çıktılar.", () => { S.lists[id] = Object.assign(prev, { del: false, u: now() }); save(); route(); });
});

// ================= Hikâyeler =================
function renderStories() {
  const wn = weekNow();
  const done = id => S.meta.st["c" + id] && S.meta.st["c" + id].done;
  const real = STORIES.map(c => `<a class="ch" href="#bolum-${c.id}"><span class="n">${c.id}</span><b style="font-size:19px">${esc(c.title)}</b><span class="muted">${esc(c.tr)} · Hafta ${c.week}: ${esc(BLISTS["w" + c.week].tr)}</span>${chNotes(c.id).length ? `<span class="muted">${chNotes(c.id).length} not</span>` : ""}${done(c.id) ? '<span class="tag">Tamamlandı</span>' : ""}</a>`);
  const soon = PACKS.filter(p => !STORIES.some(s => s.week === p.week)).slice(0, 6).map(p => `<div class="ch soon"><span class="n">${p.week}</span><b>${esc(p.de)}</b><span class="muted">Yakında · ${esc(p.tr)}</span></div>`);
  $("chs").innerHTML = real.join("") + soon.join("");
}
let BV = { ch: null, tab: "story", tr: false, playing: false, idx: 0, flat: [] };
function renderChapter(id) {
  const c = STORIES.find(s => s.id === +id);
  if (!c) { location.hash = "#hikayeler"; return; }
  if (BV.ch !== c.id) { stopPlay(); if (typeof LSN !== "undefined") LSN.stop(); BV = { ch: c.id, tab: "story", tr: false, playing: false, idx: 0, flat: [] }; }
  $("bweek").textContent = "Chapter " + c.id + " · Week " + c.week + ": " + BLISTS["w" + c.week].name;
  $("btitle").textContent = c.title; $("btr").textContent = c.tr;
  const nn = chNotes(c.id).length;
  const hasL = typeof LSN !== "undefined" && LSN.has(c.id);
  if (BV.tab === "listen" && !hasL) BV.tab = "story";
  const tabs = [["story", "Story"], ...(hasL ? [["listen", "🎧 Listening"]] : []), ["vocab", "Words"], ["gram", "Grammar"], ["ex", "Exercises"], ["q", "Questions"], ["notes", "My notes" + (nn ? " (" + nn + ")" : "")]];
  $("btabs").innerHTML = tabs.map(([k, n]) => `<button role="tab" type="button" data-t="${k}" aria-selected="${BV.tab === k}">${n}</button>`).join("");
  $("btabs").querySelectorAll("button").forEach(b => b.addEventListener("click", () => { if (b.dataset.t !== "story") { stopPlay(); closeSel(); } if (b.dataset.t !== "listen" && typeof LSN !== "undefined") LSN.stop(); BV.tab = b.dataset.t; renderChapter(c.id); }));
  const B = $("bbody"), prog = S.meta.st["c" + c.id] || {};
  if (BV.tab === "story") {
    BV.flat = []; BV.en = []; let h = "";
    const notes = chNotes(c.id, "story");
    c.pages.forEach((pg, pi) => {
      h += `<h3><small>Page ${pi + 1}</small>${esc(pg.t)}</h3>`;
      pg.p.forEach(par => {
        h += "<p>" + par.map(([de, en]) => { const i = BV.flat.length; BV.flat.push(de); BV.en.push(en); return `<span class="s" data-i="${i}">${tokenize(de, i, notes)}</span>${BV.tr ? `<span class="tr">${esc(en)}</span>` : ""} `; }).join("") + "</p>";
      });
    });
    B.innerHTML = `<div class="player">
       <button class="icon" id="pplay" type="button" aria-label="Play">${BV.playing ? ICON.pause : ICON.play}</button>
       <button class="icon" id="pstop" type="button" aria-label="Stop">${ICON.stop}</button>
       <div class="chips" id="prates">${[[0.65, "Slow"], [0.85, "Medium"], [1, "Normal"]].map(([r, n]) => `<button class="chip" type="button" data-r="${r}" aria-pressed="${Math.abs((S.meta.set.rate || .9) - r) < .08}">${n}</button>`).join("")}</div>
       <label class="row" style="gap:6px;font-size:14px;margin-left:auto"><input type="checkbox" id="ptr" ${BV.tr ? "checked" : ""} style="width:20px;height:20px"> English</label>
      </div>
      <p class="muted" style="margin:0 0 10px">Tap a word to select it, double-tap to select the whole sentence, or drag across any phrase. Then listen to it, add a note or put it in your word box.</p>
      <div class="story" id="story">${h}</div>
      <div class="row" style="margin-top:20px"><button class="btn" type="button" id="tovocab">Go to the words →</button></div>`;
    $("pplay").addEventListener("click", () => BV.playing ? pausePlay() : playFrom(BV.idx));
    $("pstop").addEventListener("click", () => { stopPlay(); BV.idx = 0; hl(-1); });
    $("prates").querySelectorAll("button").forEach(b => b.addEventListener("click", () => { S.meta.set.rate = +b.dataset.r; S.meta.set.u = now(); save(); renderChapter(c.id); }));
    $("ptr").addEventListener("change", e => { BV.tr = e.target.checked; renderChapter(c.id); });
    bindStory(c);
    $("tovocab").addEventListener("click", () => { stopPlay(); BV.tab = "vocab"; renderChapter(c.id); scrollTo(0, 0); });
    hl(BV.playing ? BV.idx : -1);
    if (SEL && SEL.ch === c.id) markSel(); else closeSel();
  } else if (BV.tab === "listen") {
    LSN.mount(B, c.id);
  } else if (BV.tab === "notes") {
    const ns = chNotes(c.id).sort((a, b) => a.s - b.s);
    B.innerHTML = `<p class="muted">Your notes on this chapter. Select any word, sentence or phrase in the story to add a new one.</p>` + (ns.length ? `<ul class="wl">${ns.map(n => `<li style="align-items:flex-start"><span class="tx"><b>${esc(n.q)}</b>${n.t ? `<div>${esc(n.t)}</div>` : ""}<div class="en">${n.src === "listen" ? "🎧 " + esc(typeof LSN !== "undefined" ? LSN.lineText(c.id, n.s) : "") : esc(flatOf(c)[n.s] || "")}</div></span>
      <button class="icon" type="button" data-nsay="${esc(n.id)}" aria-label="Listen">${ICON.spk}</button>
      <button class="icon" type="button" data-ngo="${esc(n.id)}" aria-label="Show in story">${ICON.play}</button>
      <button class="icon" type="button" data-ned="${esc(n.id)}" aria-label="Edit">${ICON.edit}</button>
      <button class="icon" type="button" data-ndl="${esc(n.id)}" aria-label="Delete">${ICON.del}</button></li>`).join("")}</ul>` : '<div class="card"><p class="muted" style="margin:0">No notes yet.</p></div>');
    B.querySelectorAll("[data-nsay]").forEach(b => b.addEventListener("click", () => speak(S.notes[b.dataset.nsay].q)));
    B.querySelectorAll("[data-ned]").forEach(b => b.addEventListener("click", () => noteDlg(S.notes[b.dataset.ned])));
    B.querySelectorAll("[data-ndl]").forEach(b => b.addEventListener("click", () => delNote(b.dataset.ndl)));
    B.querySelectorAll("[data-ngo]").forEach(b => b.addEventListener("click", () => { const n = S.notes[b.dataset.ngo]; if (n.src === "listen") { BV.tab = "listen"; renderChapter(c.id); LSN.focus(n.s); return; } BV.tab = "story"; renderChapter(c.id); const el = document.querySelector(`#story .s[data-i="${n.s}"]`); if (el) { el.scrollIntoView({ block: "center" }); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1500); } }));
  } else if (BV.tab === "vocab") {
    const lid = "k" + c.id, ws = words().filter(w => w.lists.includes(lid));
    const on = listActive(lid);
    B.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><div><h3>Words in this chapter</h3><p class="muted" style="margin:4px 0 0">${on ? "These words are in your daily review. You can see your progress below." : "Add all of them to your word box with one tap and review them with the box system."}</p></div>
      <div class="row">${on ? "" : '<button class="btn" type="button" id="vadd">Add all to my word box</button>'}<button class="btn ghost" type="button" id="vstudy">Practise now</button><button class="btn ghost" type="button" id="vall">Listen to all</button></div></div>
      <ul class="wl" id="vlist">${ws.map(wordRow).join("")}</ul></div>`;
    bindRows($("vlist"));
    $("vadd") && $("vadd").addEventListener("click", () => { setListActive(lid, true); toast(ws.length + " kelime kutuna eklendi."); renderChapter(c.id); });
    $("vstudy").addEventListener("click", () => startSession("list", lid));
    $("vall").addEventListener("click", () => { let i = 0; const next = () => { if (i < ws.length && BV.tab === "vocab") { const w = ws[i++]; speak((w.a ? w.a + " " : "") + w.de, { end: () => setTimeout(next, 500) }); } }; next(); });
  } else if (BV.tab === "gram") {
    B.innerHTML = `<p class="muted">Tap any German example to hear it.</p><div class="card gram">${c.grammar}</div><div class="row" style="margin-top:16px"><button class="btn" type="button" id="toex">Go to the exercises →</button></div>`;
    B.querySelectorAll(".say").forEach(x => { x.tabIndex = 0; x.setAttribute("role", "button"); const f = () => { B.querySelectorAll(".say.on").forEach(y => y.classList.remove("on")); x.classList.add("on"); speak(x.textContent, { end: () => x.classList.remove("on") }); }; x.addEventListener("click", f); x.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); });
    $("toex").addEventListener("click", () => { BV.tab = "ex"; renderChapter(c.id); scrollTo(0, 0); });
  } else {
    const items = BV.tab === "ex" ? c.ex : c.q, key = BV.tab;
    const saved = (prog[key] || {});
    B.innerHTML = `<p class="muted">${BV.tab === "ex" ? "Fill in the gap or choose the right option. Your answer is checked straight away. Umlauts can be typed as ae, oe, ue and ß as ss." : "Answer after reading the story. If you are not sure, go back and read that part again."}</p>` +
      items.map((x, i) => `<div class="q" data-i="${i}"><p>${i + 1}. ${esc(x.q)}</p>${x.t === "fill"
        ? `<form class="row qf"><input autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Cevap" value="${esc(saved[i] && saved[i].v || "")}"><button class="btn sm" type="submit">Check</button><button class="icon" type="button" data-sp aria-label="Listen to the sentence">${ICON.spk}</button></form>`
        : `<div class="opts">${x.o.map((o, j) => `<button type="button" data-j="${j}">${esc(o)}</button>`).join("")}</div>`}<div class="fb"></div></div>`).join("") +
      `<div class="row" style="margin-top:16px"><span class="muted" id="score"></span>${BV.tab === "q" ? `<button class="btn" type="button" id="chdone">${prog.done ? "Completed ✓" : "I finished this chapter"}</button>` : '<button class="btn" type="button" id="toq">Go to the questions →</button>'}</div>`;
    const res = {};
    const mark = (i, ok, v, j) => {
      res[i] = ok;
      const el = B.querySelector(`.q[data-i="${i}"]`), fb = el.querySelector(".fb"), x = items[i];
      fb.className = "fb " + (ok ? "y" : "n");
      fb.textContent = ok ? "Correct!" : (x.t === "fill" ? "Correct answer: " + x.a[0] : "Try again.");
      if (x.t === "mc") el.querySelectorAll("[data-j]").forEach(b => { b.classList.toggle("good", ok && +b.dataset.j === x.a); b.classList.toggle("bad", !ok && +b.dataset.j === j); });
      else el.querySelector("input").classList.toggle("good", ok);
      const p = Object.assign({}, S.meta.st["c" + c.id] || {});
      p[key] = Object.assign({}, p[key] || {}, { [i]: { ok, v: v ?? "" } }); p.u = now();
      S.meta.st["c" + c.id] = p; save();
      const n = Object.values(p[key]).filter(z => z.ok).length;
      $("score").textContent = n + " / " + items.length + " correct";
    };
    B.querySelectorAll(".qf").forEach(f => f.addEventListener("submit", e => {
      e.preventDefault(); const i = +f.closest(".q").dataset.i, v = f.querySelector("input").value;
      mark(i, items[i].a.some(a => cmp(a, v)), v);
    }));
    B.querySelectorAll("[data-sp]").forEach(b => b.addEventListener("click", () => { const i = +b.closest(".q").dataset.i, x = items[i]; speak(x.q.replace(/\(.*?\)/, "").replace("___", x.a[0])); }));
    B.querySelectorAll(".opts").forEach(o => o.querySelectorAll("button").forEach(b => b.addEventListener("click", () => { const i = +o.closest(".q").dataset.i, j = +b.dataset.j; mark(i, j === items[i].a, String(j), j); if (j === items[i].a) speak(items[i].q.includes("___") ? items[i].q.replace("___", items[i].o[j]) : items[i].o[j]); })));
    Object.entries(saved).forEach(([i, z]) => { if (z.ok) { const x = items[i]; if (!x) return; const el = B.querySelector(`.q[data-i="${i}"]`); el.querySelector(".fb").className = "fb y"; el.querySelector(".fb").textContent = "Correct!"; if (x.t === "mc") el.querySelector(`[data-j="${x.a}"]`).classList.add("good"); else el.querySelector("input").classList.add("good"); } });
    const n = Object.values(saved).filter(z => z.ok).length; $("score").textContent = n ? n + " / " + items.length + " correct" : "";
    $("toq") && $("toq").addEventListener("click", () => { BV.tab = "q"; renderChapter(c.id); scrollTo(0, 0); });
    $("chdone") && $("chdone").addEventListener("click", () => { const p = Object.assign({}, S.meta.st["c" + c.id] || {}, { done: !prog.done, u: now() }); S.meta.st["c" + c.id] = p; save(); if (p.done) toast("Well done, chapter completed!"); renderChapter(c.id); });
  }
}
// ---------- Hikâyede seçim ve notlar ----------
function flatOf(c) { const f = []; c.pages.forEach(pg => pg.p.forEach(par => par.forEach(([de]) => f.push(de)))); return f; }
function chNotes(ch, src) { return Object.values(S.notes || {}).filter(n => n.ch === ch && !n.del && (src === undefined || (n.src || "story") === src)); }
// Seçim/not yapılabilen metinler: okuma hikâyesi ve dinleme transkripti
const SRCS = {
  story: { box: "story", flat: () => BV.flat, en: () => BV.en, playing: () => BV.playing, play: i => playFrom(i), refresh: ch => renderChapter(ch), label: "" }
};
const srcOf = x => SRCS[(x && x.src) || "story"];
function tokenize(de, i, notes) {
  const ranges = notes.filter(n => n.s === i).map(n => { const k = de.indexOf(n.q); return k >= 0 ? [k, k + n.q.length, n.id] : null; }).filter(Boolean);
  let out = "", last = 0;
  for (const m of de.matchAll(/[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu)) {
    const st = m.index, en = st + m[0].length;
    out += esc(de.slice(last, st));
    const r = ranges.find(([a, b]) => st < b && en > a);
    out += `<span class="w${r ? " nt" : ""}" data-o="${st}"${r ? ` data-n="${esc(r[2])}"` : ""}>${esc(m[0])}</span>`;
    last = en;
  }
  return out + esc(de.slice(last));
}
let SEL = null, clickT = null, selT = null;
function bindStory(c) { bindSel("story", c.id); }
function bindSel(src, ch) {
  const S0 = SRCS[src], box = $(S0.box);
  box.addEventListener("mousedown", e => { if (e.detail > 1) e.preventDefault(); }); // çift tıkta tarayıcının kendi seçimini engelle
  box.addEventListener("click", e => {
    const w = e.target.closest(".w"), sp = e.target.closest(".s");
    if (!sp) return;
    const sel = getSelection();
    if (sel && !sel.isCollapsed && sel.toString().trim().length > 0 && e.detail < 2) return; // sürükleyerek seçim
    const i = +sp.dataset.i;
    if (S0.playing()) { S0.play(i); return; }
    clearTimeout(clickT);
    if (e.detail >= 2) { try { getSelection().removeAllRanges(); } catch (x) {} setSel({ src, ch, s: i, q: S0.flat()[i], kind: "sentence" }); return; }
    if (!w) return;
    clickT = setTimeout(() => {
      if (w.dataset.n && S.notes[w.dataset.n]) { const n = S.notes[w.dataset.n]; setSel({ src, ch, s: n.s, q: n.q, kind: "note", id: n.id }); return; }
      setSel({ src, ch, s: i, q: w.textContent, kind: "word", o: +w.dataset.o });
    }, 260);
  });
}
document.addEventListener("selectionchange", () => {
  clearTimeout(selT);
  selT = setTimeout(() => {
    if ($("v-bolum").hidden) return;
    const sel = getSelection(); if (!sel || sel.isCollapsed || !sel.rangeCount) return;
    const r = sel.getRangeAt(0);
    const src = Object.keys(SRCS).find(k => { const b = $(SRCS[k].box); return b && b.contains(r.commonAncestorContainer); });
    if (!src) return;
    const S0 = SRCS[src];
    let q = sel.toString().replace(/\s+/g, " ").trim(); if (!q || q.length > 400) return;
    const el = n => n && (n.nodeType === 1 ? n : n.parentElement);
    const n0 = el(r.startContainer), n1 = el(r.endContainer);
    const sp = n0 && n0.closest(".s"); if (!sp) return;
    // yarım kalan kelimeleri tamamla
    const w0 = n0.closest(".w"), w1 = n1 && n1.closest(".w");
    if (w0 && w1 && w1.closest(".s") === sp) { const de = S0.flat()[+sp.dataset.i]; q = de.slice(+w0.dataset.o, +w1.dataset.o + w1.textContent.length).trim(); }
    const single = !q.includes(" ") && !/[.,!?]/.test(q);
    setSel({ src, ch: BV.ch, s: +sp.dataset.i, q, kind: single ? "word" : "phrase", native: true });
  }, 400);
});
function lookup(q) {
  const k = norm(q).replace(/^(der|die|das)\s+/, "");
  return words().find(w => norm(w.de) === k || norm(w.de).split(/[ ,(]/)[0] === k);
}
function markSel() {
  document.querySelectorAll(".s .sel, .s.sel").forEach(x => x.classList.remove("sel"));
  if (!SEL || SEL.native) return;
  const sp = document.querySelector(`#${srcOf(SEL).box} .s[data-i="${SEL.s}"]`); if (!sp) return;
  if (SEL.kind === "sentence") sp.classList.add("sel");
  else if (SEL.kind === "word") { const w = sp.querySelector(`.w[data-o="${SEL.o}"]`); w && w.classList.add("sel"); }
  else if (SEL.kind === "note") sp.querySelectorAll(`.w[data-n="${SEL.id}"]`).forEach(w => w.classList.add("sel"));
}
function setSel(x) {
  SEL = x; markSel();
  const X = srcOf(x), T = $("seltool"), en = X.en() ? X.en()[x.s] : "", flat = X.flat() || [];
  const n = x.kind === "note" ? S.notes[x.id] : null;
  const known = x.kind === "word" ? lookup(x.q) : null;
  T.innerHTML = `<div class="stq"><b>${esc(x.q.length > 140 ? x.q.slice(0, 140) + "…" : x.q)}</b>
      ${known ? `<div class="stm">${wordHtml(known)} = ${esc(known.en)}</div>` : ""}
      ${n && n.t ? `<div class="stn">${esc(n.t)}</div>` : ""}
      ${x.kind === "sentence" && en ? `<div class="stm">${esc(en)}</div>` : ""}</div>
     <div class="row stb">
      <button class="btn sm" type="button" id="st-say">${ICON.spk} Listen</button>
      <button class="btn sm ghost" type="button" id="st-note">${n ? "Edit note" : "Add note"}</button>
      ${x.kind !== "sentence" ? '<button class="btn sm ghost" type="button" id="st-word">+ Word box</button>' : ""}
      ${x.kind !== "sentence" ? '<button class="btn sm ghost" type="button" id="st-tr">Sentence translation</button>' : ""}
      <button class="icon" type="button" id="st-x" aria-label="Close">✕</button></div>`;
  T.hidden = false;
  $("st-say").addEventListener("click", () => { if (x.kind === "sentence" && X.sayLine) X.sayLine(x.s); else speak(x.q); });
  $("st-note").addEventListener("click", () => noteDlg(n || { src: x.src, ch: x.ch, s: x.s, q: x.q }));
  $("st-word") && $("st-word").addEventListener("click", () => wordForm(null, S.meta.lastList.id || "", { de: x.q, ex: flat[x.s], note: "Elif, Kapitel " + x.ch + X.label }));
  $("st-tr") && $("st-tr").addEventListener("click", () => { const d = T.querySelector(".stq"); if (!d.querySelector(".stt")) d.insertAdjacentHTML("beforeend", `<div class="stm stt">${esc(flat[x.s])}<br>${esc(en)}</div>`); });
  $("st-x").addEventListener("click", () => { closeSel(); try { getSelection().removeAllRanges(); } catch (e) {} });
}
function closeSel() { SEL = null; const T = $("seltool"); if (T) { T.hidden = true; T.innerHTML = ""; } document.querySelectorAll(".s .sel, .s.sel").forEach(x => x.classList.remove("sel")); }
function noteDlg(n) {
  openDlg(`<h2>${n.id ? "Edit note" : "New note"}</h2><p class="muted" style="margin:0 0 6px">On: <b>${esc(n.q)}</b></p>
   <form id="ndf"><label class="fl">Your note<textarea id="nd-t" rows="4" placeholder="Meaning, grammar, how to use it…"></textarea></label>
   <div class="row" style="justify-content:space-between">${n.id ? '<button class="btn ghost" type="button" id="nd-del">Delete</button>' : "<span></span>"}<div class="row"><button class="btn ghost" type="button" id="nd-x">Cancel</button><button class="btn" type="submit">Save</button></div></div></form>`, () => {
    $("nd-t").value = n.t || "";
    $("nd-x").addEventListener("click", closeDlg);
    n.id && $("nd-del").addEventListener("click", () => { closeDlg(); delNote(n.id); });
    $("ndf").addEventListener("submit", e => {
      e.preventDefault();
      const id = n.id || "n" + uid();
      S.notes[id] = Object.assign({ id, ch: n.ch, s: n.s, q: n.q, t: $("nd-t").value.trim(), u: now(), c: n.c || now() }, n.src && n.src !== "story" ? { src: n.src } : {});
      save(); closeDlg(); closeSel(); try { getSelection().removeAllRanges(); } catch (x) {}
      toast("Note saved."); srcOf(n).refresh(n.ch);
    });
  });
}
function delNote(id) {
  const prev = Object.assign({}, S.notes[id]);
  S.notes[id] = Object.assign({}, prev, { del: true, u: now() }); save(); closeSel(); srcOf(prev).refresh(prev.ch);
  toast("Note deleted.", () => { S.notes[id] = Object.assign(prev, { del: false, u: now() }); save(); srcOf(prev).refresh(prev.ch); });
}
function cmp(a, b) {
  const f = s => String(s).toLowerCase().trim().replace(/[.!?,]+$/, "").replace(/ß/g, "ss").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/\s+/g, " ");
  return f(a) === f(b);
}
function hl(i) {
  document.querySelectorAll("#story .s.on").forEach(s => s.classList.remove("on"));
  if (i < 0) return;
  const el = document.querySelector(`#story .s[data-i="${i}"]`);
  if (el) { el.classList.add("on"); const r = el.getBoundingClientRect(); if (r.top < 150 || r.bottom > innerHeight - 40) el.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
}
let playTok = 0;
function playFrom(i) {
  const tok = ++playTok;
  BV.playing = true; BV.idx = i;
  const pb = $("pplay"); if (pb) { pb.innerHTML = ICON.pause; pb.setAttribute("aria-label", "Duraklat"); }
  const step = () => {
    if (tok !== playTok || !BV.playing) return;
    if (BV.idx >= BV.flat.length) { stopPlay(); BV.idx = 0; return; }
    hl(BV.idx);
    speak(BV.flat[BV.idx], { end: () => { if (tok !== playTok) return; BV.idx++; setTimeout(step, 350); } });
  };
  step();
}
function pausePlay() { playTok++; BV.playing = false; stopSpeak(); const pb = $("pplay"); if (pb) { pb.innerHTML = ICON.play; pb.setAttribute("aria-label", "Oynat"); } }
function stopPlay() { pausePlay(); }

// ================= Ayarlar =================
function renderVoices() {
  const sel = $("voice"); if (!sel) return;
  const cur = pickVoice();
  sel.innerHTML = voices.length ? [...voices].sort((a, b) => vscore(b) - vscore(a)).map(v => `<option ${cur && v.name === cur.name ? "selected" : ""}>${esc(v.name)}</option>`).join("") : "<option>Almanca ses bulunamadı</option>";
  $("vinfo").textContent = claudeTTS ? "Claude içinde açtığın için Claude'un sesi kullanılıyor. Kendi uygulamanda cihazın Almanca sesi kullanılacak." : voices.length ? "Ses doğal gelmiyorsa listeden başka bir ses seç. Premium/Gelişmiş sesler en iyisidir." : "Bu cihazda Almanca ses yüklü değil. \"Sesi dene\"ye basınca nasıl indireceğin çıkar.";
}
function renderSettings() {
  const s = S.meta.set;
  $("rate").value = s.rate; $("ratev").textContent = Math.round(s.rate * 100) + "%";
  $("autosp").checked = !!s.auto; $("ssize").value = s.size; $("snew").value = s.newDay;
  $("tok").value = ""; $("tok").placeholder = Sync.tok() ? "Kayıtlı (değiştirmek için yenisini yapıştır)" : "github_pat_…";
  $("tokdel").hidden = !Sync.tok(); $("syncnow").hidden = !Sync.tok();
  $("syncinfo").textContent = Sync.tok() ? "Bu cihaz eşitleniyor. " + Sync.lastText() : "Henüz bağlı değil. Kelimelerin şimdilik sadece bu cihazda. Aşağıya GitHub anahtarını yapıştırınca tüm cihazların aynı kelimeleri görür.";
  renderVoices();
}
const setU = (k, v) => { S.meta.set[k] = v; S.meta.set.u = now(); save(); };
$("rate").addEventListener("input", e => { setU("rate", +e.target.value); $("ratev").textContent = Math.round(e.target.value * 100) + "%"; });
$("autosp").addEventListener("change", e => setU("auto", e.target.checked));
$("ssize").addEventListener("change", e => setU("size", Math.max(5, Math.min(200, +e.target.value || 25))));
$("snew").addEventListener("change", e => setU("newDay", Math.max(0, Math.min(100, +e.target.value || 0))));
$("voice").addEventListener("change", e => LS.set("ak.voice", e.target.value));
$("vtest").addEventListener("click", () => speak("Hallo! Ich heiße Elif und ich lerne Deutsch."));
$("toksave").addEventListener("click", async () => { const t = $("tok").value.trim(); if (!t) { toast("Önce anahtarı yapıştır."); return; } LS.set("ak.tok", t); LS.del("ak.gist"); await Sync.run(true); renderSettings(); });
$("syncnow").addEventListener("click", async () => { await Sync.run(true); renderSettings(); });
$("tokdel").addEventListener("click", () => { LS.del("ak.tok"); LS.del("ak.gist"); Sync.status("local", "Bu cihazda"); renderSettings(); toast("Bu cihazda eşitleme kapatıldı. Kelimelerin cihazda duruyor."); });
$("bkcopy").addEventListener("click", async () => { try { await navigator.clipboard.writeText(JSON.stringify(payload())); toast("Yedek kopyalandı. Bir nota yapıştırıp saklayabilirsin."); } catch (e) { $("bkarea").hidden = false; $("bktext").value = JSON.stringify(payload()); $("bktext").select(); toast("Kopyalanamadı, metni elle kopyala."); } });
$("bkshow").addEventListener("click", () => { $("bkarea").hidden = !$("bkarea").hidden; });
$("bkload").addEventListener("click", () => { try { const d = JSON.parse($("bktext").value); merge(d); save(); toast("Yedek yüklendi."); route(); } catch (e) { toast("Bu metin okunamadı."); } });

// ================= Eşitleme (GitHub gizli gist) =================
const FILE = "almanca-kutum.json", DESC = "Almanca kutum (eşitleme)";
function payload() { return { v: 1, words: S.words, lists: S.lists, notes: S.notes, meta: S.meta }; }
function newer(a, b) { return !a ? b : !b ? a : ((b.u || 0) > (a.u || 0) ? b : a); }
function merge(R) {
  if (!R || typeof R !== "object") return false;
  const before = JSON.stringify(payload());
  for (const k of ["words", "lists", "notes"]) { const o = R[k] || {}; for (const id in o) S[k][id] = newer(S[k][id], o[id]); }
  const m = R.meta || {}, L = S.meta;
  L.set = newer(L.set, m.set); L.lastList = newer(L.lastList, m.lastList);
  for (const k of ["st", "act"]) { const o = m[k] || {}; for (const id in o) L[k][id] = newer(L[k][id], o[id]); }
  for (const k of ["log", "intro"]) { const o = m[k] || {}; for (const d in o) L[k][d] = Math.max(L[k][d] || 0, +o[d] || 0); }
  fixState();
  return JSON.stringify(payload()) !== before;
}
const Sync = {
  tok: () => LS.get("ak.tok", ""),
  busy: false,
  status(s, txt) { const b = $("sync"); b.dataset.s = s; b.textContent = txt; },
  lastText() { const t = LS.get("ak.last", 0); if (!t) return ""; const d = new Date(t); return "Son eşitleme: " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + "."; },
  async api(path, opt = {}) {
    const r = await fetch("https://api.github.com" + path, Object.assign({ cache: "no-store" }, opt, { headers: Object.assign({ Authorization: "Bearer " + this.tok(), Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }, opt.body ? { "Content-Type": "application/json" } : {}) }) );
    if (!r.ok) { const e = new Error("HTTP " + r.status); e.status = r.status; throw e; }
    return r.json();
  },
  async findGist() {
    let id = LS.get("ak.gist", "");
    if (id) return id;
    for (let p = 1; p <= 5; p++) {
      const gs = await this.api("/gists?per_page=100&page=" + p);
      const g = gs.find(g => g.description === DESC && g.files && g.files[FILE]);
      if (g) { LS.set("ak.gist", g.id); return g.id; }
      if (gs.length < 100) break;
    }
    const g = await this.api("/gists", { method: "POST", body: JSON.stringify({ description: DESC, public: false, files: { [FILE]: { content: JSON.stringify(payload()) } } }) });
    LS.set("ak.gist", g.id); return g.id;
  },
  async run(loud) {
    if (!this.tok()) { this.status("local", "Bu cihazda"); return; }
    if (!navigator.onLine) { this.status("off", "Çevrimdışı"); return; }
    if (this.busy) return; this.busy = true;
    this.status("busy", "Eşitleniyor…");
    try {
      const id = await this.findGist();
      const g = await this.api("/gists/" + id);
      const f = g.files && g.files[FILE];
      let remote = {};
      if (f) { const txt = f.truncated ? await (await fetch(f.raw_url, { cache: "no-store" })).text() : f.content; try { remote = JSON.parse(txt || "{}"); } catch (e) { remote = {}; } }
      const changed = merge(remote);
      const mine = JSON.stringify(payload());
      if (mine !== JSON.stringify({ v: 1, words: remote.words || {}, lists: remote.lists || {}, notes: remote.notes || {}, meta: remote.meta || {} })) {
        await this.api("/gists/" + id, { method: "PATCH", body: mine.length ? JSON.stringify({ files: { [FILE]: { content: mine } } }) : "{}" });
      }
      LS.set("ak.state", S); invalidate();
      LS.set("ak.last", now());
      this.status("ok", "Eşitlendi");
      if (changed && !(SES && !$("v-calis").hidden)) route();
      if (loud) toast("Eşitlendi.");
    } catch (e) {
      if (e.status === 401 || e.status === 403) { this.status("err", "Anahtar geçersiz"); if (loud) toast("GitHub anahtarı kabul edilmedi. Gists için okuma ve yazma izni olduğundan emin ol."); }
      else if (e.status === 404) { LS.del("ak.gist"); this.status("err", "Eşitlenemedi"); }
      else { this.status(navigator.onLine ? "err" : "off", navigator.onLine ? "Eşitlenemedi" : "Çevrimdışı"); if (loud) toast("Şu an eşitlenemedi, sonra tekrar denenecek."); }
    } finally { this.busy = false; }
  }
};
$("sync").addEventListener("click", () => { if (Sync.tok()) Sync.run(true); else location.hash = "#ayarlar"; });
addEventListener("online", () => Sync.run());
addEventListener("offline", () => Sync.tok() && Sync.status("off", "Çevrimdışı"));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") Sync.run(); });
setInterval(() => { if (document.visibilityState === "visible") Sync.run(); }, 120000);

// ================= Yönlendirme =================
// video.js için yardımcılar
window.VAPI = { ICON, esc, vscore, tokenize, bindSel, closeSel, chNotes, registerSrc: (k, o) => { SRCS[k] = o; },  toast, now, setSt: (k, v) => { S.meta.st[k] = v; save(); }, speak, stopSpeak, voiceHelp, tts: () => claudeTTS, voices: () => voices, S: () => S,
  setRate: r => { S.meta.set.rate = r; S.meta.set.u = now(); save(); }, toStory: id => { BV.tab = "story"; renderChapter(id); } };
function route() {
  const h = (location.hash || "#bugun").slice(1);
  const [v, arg] = h.includes("-") ? [h.slice(0, h.indexOf("-")), h.slice(h.indexOf("-") + 1)] : [h, ""];
  const views = ["bugun", "calis", "listeler", "liste", "hikayeler", "bolum", "ayarlar"];
  const view = views.includes(v) ? v : "bugun";
  if (view !== "bolum") { stopPlay(); closeSel(); if (typeof LSN !== "undefined") LSN.stop(); }
  views.forEach(x => $("v-" + x).hidden = x !== view);
  const navv = { liste: "listeler", bolum: "hikayeler", calis: "bugun" }[view] || view;
  document.querySelectorAll("nav a").forEach(a => { if (a.dataset.v === navv) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  ({ bugun: renderHome, calis: renderSession, listeler: renderLists, liste: () => renderList(arg), hikayeler: renderStories, bolum: () => renderChapter(arg), ayarlar: renderSettings })[view]();
}
let lastView = "";
addEventListener("hashchange", () => { const v = location.hash; if (v !== lastView) scrollTo(0, 0); lastView = v; route(); });
route();
Sync.run();

// ================= Çevrimdışı (service worker) =================
if ("serviceWorker" in navigator && location.protocol === "https:") {
  try { navigator.serviceWorker.register("sw.js").catch(() => {}); } catch (e) {}
}
}
