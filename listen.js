// ================= Dinleme etkinlikleri =================
// Her bölüm için okuma metninden farklı, haftanın konusuna uygun kısa dinleme kayıtları ve sorular.
// Kayıtlar cihazın Almanca sesleriyle (ya da Claude önizlemesinde Claude sesiyle) okunur; her konuşmacının kendi sesi var.
const LSN = (() => {
  const A = () => window.VAPI;
  const SP = {
    narr:   { name: "", col: "#3d1f5c", pitch: 1, cv: "buttery" },
    ansage: { name: "Durchsage", col: "#2e8b57", pitch: .94, male: 1, cv: "rounded" },
    jonas:  { name: "Jonas", col: "#2f7d4f", pitch: 1, male: 1, cv: "rounded" },
    maier:  { name: "Herr Maier", col: "#8d5a2b", pitch: .88, male: 1, cv: "rounded" },
    elif:   { name: "Elif", col: "#d6337a", pitch: 1.08, cv: "airy" },
    sofia:  { name: "Sofia", col: "#2a6fa8", pitch: .98, cv: "glassy" }
  };
  // q: tf = richtig/falsch, mc = çoktan seçmeli, fill = boşluk, write = kısa cevap (a: kabul edilen cevaplar)
  const LISTEN = {
    3: {
      title: "Einkaufen in München",
      intro: "Three short recordings that go with this week's topic: an announcement in a supermarket, a voice message from Jonas and a conversation at the farmers' market. Read the questions of a part first, then listen. You can answer while you listen, and play it again as often as you like.",
      parts: [
        { t: "Eine Durchsage im Supermarkt", en: "An announcement in the supermarket", chime: "dingdong", lines: [
          ["narr", "Teil eins. Eine Durchsage im Supermarkt.", "Part one. An announcement in the supermarket."],
          ["ansage", "Liebe Kundinnen und Kunden, herzlich willkommen bei Frischmarkt!", "Dear customers, welcome to Frischmarkt!"],
          ["ansage", "Heute haben wir tolle Angebote für Sie.", "Today we have great offers for you."],
          ["ansage", "Frische Erdbeeren aus Spanien: fünfhundert Gramm nur ein Euro neunundneunzig.", "Fresh strawberries from Spain: five hundred grams for only one euro ninety-nine."],
          ["ansage", "Bananen kosten heute nur neunundneunzig Cent das Kilo.", "Bananas cost only ninety-nine cents a kilo today."],
          ["ansage", "In unserer Bäckerei gibt es frische Brezeln: drei Brezeln für zwei Euro.", "In our bakery there are fresh pretzels: three pretzels for two euros."],
          ["ansage", "Und für alle Kaffeefans: Jede Packung Kaffee ist heute zwanzig Prozent billiger.", "And for all coffee fans: every pack of coffee is twenty per cent cheaper today."],
          ["ansage", "Bitte beachten Sie: Unser Markt schließt heute schon um achtzehn Uhr.", "Please note: our shop closes at six p.m. today."],
          ["ansage", "Vielen Dank für Ihren Einkauf!", "Thank you for shopping with us!"]
        ], qs: [
          { t: "tf", q: "The supermarket is called Frischmarkt.", a: true },
          { t: "mc", q: "How much do 500 grams of strawberries cost?", o: ["0,99 €", "1,99 €", "2,99 €"], a: 1 },
          { t: "fill", q: "Bananas cost 99 cents a ___ .", a: ["Kilo", "kilo", "kg"] },
          { t: "fill", q: "Three pretzels cost ___ euros.", a: ["2", "zwei", "two"] },
          { t: "mc", q: "What is 20 % cheaper today?", o: ["tea", "coffee", "bread"], a: 1 },
          { t: "write", q: "What time does the shop close today?", a: ["18", "achtzehn", "6", "sechs", "six"], sample: "Um achtzehn Uhr (6 p.m.)." }
        ] },
        { t: "Eine Sprachnachricht von Jonas", en: "A voice message from Jonas", chime: "beep", lines: [
          ["narr", "Teil zwei. Eine Sprachnachricht von Jonas.", "Part two. A voice message from Jonas."],
          ["jonas", "Hallo Elif, hier ist Jonas. Bist du noch im Supermarkt?", "Hi Elif, it's Jonas. Are you still at the supermarket?"],
          ["jonas", "Ich habe eine Bitte. Kannst du noch Butter mitbringen? Wir haben keine Butter mehr.", "I have a favour to ask. Can you bring some butter too? We don't have any butter left."],
          ["jonas", "Und Marta braucht Hafermilch. Zwei Packungen, bitte.", "And Marta needs oat milk. Two packs, please."],
          ["jonas", "Ach ja, und bitte kein Brot! Ich kaufe morgen früh Brötchen beim Bäcker.", "Oh yes, and no bread, please! I'll buy rolls at the baker's tomorrow morning."],
          ["jonas", "Ich bin um sechs Uhr zu Hause. Bis später, tschüss!", "I'll be home at six. See you later, bye!"]
        ], qs: [
          { t: "tf", q: "Jonas wants Elif to buy bread.", a: false },
          { t: "mc", q: "What should Elif bring for Jonas?", o: ["butter", "cheese", "eggs"], a: 0 },
          { t: "fill", q: "Marta needs two packs of ___ .", a: ["Hafermilch", "oat milk", "Hafer milch", "Hafermilch."] },
          { t: "mc", q: "Where will Jonas buy rolls tomorrow?", o: ["at the supermarket", "at the baker's", "at the market"], a: 1 },
          { t: "write", q: "When will Jonas be at home?", a: ["6", "sechs", "18", "six"], sample: "Um sechs Uhr (at six o'clock)." }
        ] },
        { t: "Auf dem Wochenmarkt", en: "At the farmers' market", lines: [
          ["narr", "Teil drei. Auf dem Wochenmarkt.", "Part three. At the farmers' market."],
          ["sofia", "Elif, schau mal! Der Wochenmarkt ist jeden Samstag hier auf dem Platz.", "Elif, look! The farmers' market is here on the square every Saturday."],
          ["elif", "Toll! Das Obst sieht so frisch aus.", "Great! The fruit looks so fresh."],
          ["maier", "Grüß Gott, die Damen! Was darf es sein?", "Good morning, ladies! What can I get you?"],
          ["elif", "Guten Tag! Ich hätte gern ein Kilo Äpfel, bitte.", "Hello! I'd like a kilo of apples, please."],
          ["maier", "Rote oder grüne?", "Red ones or green ones?"],
          ["elif", "Grüne, bitte. Die sind nicht so süß.", "Green ones, please. They aren't so sweet."],
          ["maier", "Gern. Sonst noch etwas?", "Sure. Anything else?"],
          ["sofia", "Haben Sie auch Kirschen?", "Do you have cherries too?"],
          ["maier", "Nein, leider nicht. Kirschen gibt es erst im Juni. Aber die Birnen sind heute sehr gut.", "No, unfortunately not. There are no cherries until June. But the pears are very good today."],
          ["sofia", "Dann nehme ich vier Birnen.", "Then I'll take four pears."],
          ["maier", "Möchten Sie mal probieren? Hier, ein Stück Birne.", "Would you like to try one? Here, a piece of pear."],
          ["sofia", "Mmh, lecker! Die sind wirklich süß.", "Mmm, delicious! They really are sweet."],
          ["elif", "Was kostet das zusammen?", "How much is that all together?"],
          ["maier", "Ein Kilo Äpfel, drei Euro. Vier Birnen, zwei Euro fünfzig. Das macht fünf Euro fünfzig.", "A kilo of apples, three euros. Four pears, two euros fifty. That comes to five euros fifty."],
          ["elif", "Hier sind zehn Euro.", "Here's ten euros."],
          ["maier", "Und vier Euro fünfzig zurück. Brauchen Sie eine Tüte?", "And four euros fifty change. Do you need a bag?"],
          ["elif", "Nein, danke. Heute habe ich meine Stofftasche dabei!", "No, thanks. Today I've got my cloth bag with me!"],
          ["sofia", "Endlich!", "Finally!"],
          ["maier", "Schönes Wochenende!", "Have a nice weekend!"],
          ["elif", "Danke, Ihnen auch! Tschüss!", "Thanks, you too! Bye!"]
        ], qs: [
          { t: "tf", q: "The farmers' market is on the square every Saturday.", a: true },
          { t: "mc", q: "Which apples does Elif buy?", o: ["red ones", "green ones", "yellow ones"], a: 1 },
          { t: "write", q: "Why does Elif choose these apples?", a: ["nicht so süß", "nicht so suess", "not so sweet", "not as sweet", "less sweet", "not sweet", "nicht süß"], sample: "Die sind nicht so süß (they aren't so sweet)." },
          { t: "tf", q: "There are cherries at the market today.", a: false },
          { t: "fill", q: "Sofia buys four ___ .", a: ["Birnen", "pears"] },
          { t: "mc", q: "How much is everything together?", o: ["4,50 €", "5,50 €", "10 €"], a: 1 },
          { t: "write", q: "What does Elif have with her today?", a: ["Stofftasche", "cloth bag", "Tasche", "bag", "Stoff tasche"], sample: "Ihre Stofftasche (her cloth bag)." }
        ] }
      ]
    }
  };

  // ---------- Sesler (cihaz) ----------
  const FEM = /anna|petra|helena|katja|marlene|vicki|amala|seraphina|sandy|shelley|grandma|hedda|elke|louisa|tanja|google deutsch|female|weiblich|frau/i;
  const MALV = /markus|yannick|viktor|martin|daniel|hans|stefan|conrad|klaus|helmut|killian|florian|ralf|bernd|eddy|reed|rocko|grandpa|\bflo\b|\bmale\b|männlich/i;
  const NOVEL = /eddy|reed|rocko|grandpa|grandma|sandy|shelley|\bflo\b/i;
  const gender = v => FEM.test(v.name) ? "f" : MALV.test(v.name) ? "m" : "?";
  function cast() {
    const vs = A().voices();
    const vq = v => A().vscore(v) + (NOVEL.test(v.name) ? 45 : 0);
    const sorted = [...vs].sort((a, b) => vq(b) - vq(a));
    const m = sorted.filter(v => gender(v) === "m"), f = sorted.filter(v => gender(v) !== "m" && !/grandma/i.test(v.name));
    const out = { _noMale: !m.length };
    ["ansage", "jonas", "maier"].forEach((k, n) => out[k] = (m.length ? m : f)[n % Math.max(1, (m.length ? m : f).length)] || sorted[0]);
    ["elif", "sofia"].forEach((k, n) => out[k] = (f.length ? f : sorted)[n % Math.max(1, (f.length ? f : sorted).length)]);
    out.narr = f.find(v => !NOVEL.test(v.name)) || sorted[0];
    return out;
  }

  let L = null; // oynatıcı durumu
  const q = s => L.el.querySelector(s);
  const rate = () => A().S().meta.set.rate || .9;
  function mode() {
    if (A().tts()) return "claude";
    if ("speechSynthesis" in window && A().voices().length) return "device";
    return "silent";
  }
  function opts(k, de) {
    const c = SP[k], o = { rate: rate(), cv: c.cv, pitch: c.pitch };
    if (mode() === "device") {
      const v = (L.cast || (L.cast = cast()))[k];
      if (v) { o.vname = v.name; if (NOVEL.test(v.name)) o.pitch = 1; else if (c.male && gender(v) !== "m") o.pitch = .5; }
    }
    if (/!$/.test(de.trim())) { o.pitch *= 1.06; o.rate *= 1.04; }
    if (/\?$/.test(de.trim())) o.pitch *= 1.03;
    return o;
  }
  // Kısa ses efektleri: süpermarket anonsu "ding-dong", sesli mesaj "bip"
  function chime(kind) {
    try {
      const ac = L.ac || (L.ac = new (window.AudioContext || window.webkitAudioContext)());
      const t = ac.currentTime + .02;
      const tones = kind === "beep" ? [[880, 0, .35]] : [[784, 0, .7], [622, .45, .9]];
      tones.forEach(([f, d, len]) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = kind === "beep" ? "square" : "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(kind === "beep" ? .06 : .25, t + d + .02); g.gain.exponentialRampToValueAtTime(.001, t + d + len);
        o.connect(g); g.connect(ac.destination); o.start(t + d); o.stop(t + d + len + .05);
      });
      return kind === "beep" ? 600 : 1500;
    } catch (e) { return 0; }
  }

  // Tüm bölümleri tek bir satır listesine aç: [{p, k, de, en}]
  function flat(d) { const out = []; d.parts.forEach((pt, p) => pt.lines.forEach(([k, de, en], j) => out.push({ p, j, k, de, en }))); return out; }
  function timeline() {
    const r = rate();
    const pr = prate();
    L.d = L.flat.map((x, i) => (L.audio ? L.audio[i].ms / pr + (x.j === 0 ? 900 : 500) / pr : (900 + 72 * x.de.length) / r + 550 / r) + (x.j === 0 && !L.audio ? 1200 : 0) + (x.j === 1 && L.data.parts[x.p].chime ? 1400 : 0));
    L.t0 = []; let t = 0; L.d.forEach((d, i) => { L.t0[i] = t; t += d; }); L.total = t;
    L.ptot = L.data.parts.map((_, p) => L.flat.reduce((s, x, i) => s + (x.p === p ? L.d[i] : 0), 0));
    const sk = q("#lseek"); sk.max = Math.round(t); sk.step = 100;
    q("#lticks").innerHTML = L.flat.map((x, i) => i > 0 && x.j === 0 ? `<i style="left:${L.t0[i] / t * 100}%"></i>` : "").join("");
    q("#lparts").querySelectorAll("[data-p]").forEach(b => { const p = +b.dataset.p; b.querySelector("small").textContent = fmt(L.ptot[p]); });
  }
  const fmt = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  const lineAt = t => { let i = 0; while (i < L.flat.length - 1 && L.t0[i + 1] <= t) i++; return i; };
  function progress(t) {
    if (!L || L.drag) return;
    if (t === undefined) t = L.t0[L.i];
    const sk = q("#lseek"); sk.value = t; sk.style.setProperty("--p", (t / L.total * 100) + "%");
    q("#lcount").textContent = fmt(t) + " / " + fmt(L.total);
  }
  function tick() { if (!L) return; if (L.playing && L.lineT) { progress(L.t0[L.i] + Math.min(performance.now() - L.lineT, L.d[L.i] - 80)); wordTick(); } L.raf = requestAnimationFrame(tick); }
  function mark(i) {
    L.el.querySelectorAll(".ltr .s.on, .ltr .won").forEach(s => s.classList.remove("on", "won"));
    const x = L.flat[i]; if (!x) return;
    const s = q(`.ltr .s[data-i="${i}"]`); if (s) { s.classList.add("on"); follow(s); }
    L.wi = -1;
    L.el.querySelectorAll(".lpart").forEach(el => el.classList.toggle("now", +el.dataset.p === x.p));
    q("#lparts").querySelectorAll("[data-p]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.p === x.p));
    q("#lnow").textContent = (x.k !== "narr" ? SP[x.k].name + " · " : "") + "Part " + (x.p + 1) + ": " + L.data.parts[x.p].en;
  }
  function halt() { if (!L) return; L.tok++; L.timers.forEach(clearTimeout); L.timers = []; A().stopSpeak(); if (L.au) { L.au.onended = null; L.au.pause(); } }
  // Hazır ses kayıtları (yapay zekâ sesleri): varsa onları çal, yoksa cihaz sesine düş
  const prate = () => { const r = rate(); return r <= .7 ? .8 : r <= .9 ? .92 : 1; };
  async function loadAudio(id) {
    const base = "audio/l" + id + "/";
    const man = await (await fetch(base + "manifest.json")).json();
    if (man.length !== L.flat.length) throw new Error("manifest");
    const urls = await Promise.all(man.map(async ([f, ms]) => { const r = await fetch(base + f); if (!r.ok) throw new Error(f); return { url: URL.createObjectURL(await r.blob()), ms }; }));
    return urls;
  }
  function step() {
    if (!L || !L.playing) return;
    const x = L.flat[L.i], tok = L.tok, r = rate();
    L.lineT = performance.now(); mark(L.i);
    L.speakT = 0;
    const done = () => {
      if (tok !== L.tok) return;
      if (L.only) { L.only = false; pause(); return; }
      if (L.stopAt !== null && (L.i + 1 >= L.flat.length || L.flat[L.i + 1].p !== L.stopAt)) { pause(); L.i = Math.min(L.i + 1, L.flat.length - 1); if (L.flat[L.i].p !== L.stopAt) L.i = L.flat.findIndex(y => y.p === L.stopAt); progress(); A().toast("Part " + (L.stopAt + 1) + " finished. Check your answers or play it again."); return; }
      if (L.i >= L.flat.length - 1) { pause(); L.i = 0; progress(); A().toast("That's the end of the recording."); return; }
      L.i++; step();
    };
    const say = () => {
      if (tok !== L.tok) return;
      const est = (900 + 72 * x.de.length) / r;
      let fin = false, safety;
      const next = () => { if (fin || tok !== L.tok) return; fin = true; clearTimeout(safety); L.timers.push(setTimeout(done, (x.j === 0 ? 900 : 500) / r)); };
      if (L.audio) {
        const au = L.au || (L.au = new Audio()); au.onended = null; au.pause();
        au.src = L.audio[L.i].url; au.playbackRate = prate(); au.preservesPitch = true;
        safety = setTimeout(next, L.audio[L.i].ms / prate() + 4000); L.timers.push(safety);
        au.onended = next; au.onplaying = () => { if (tok === L.tok) L.speakT = performance.now(); };
        au.play().catch(() => { clearTimeout(safety); safety = setTimeout(next, est); L.timers.push(safety); A().toast("Ses çalınamadı. Bir kez oynat düğmesine bas."); });
        return;
      }
      L.speakT = performance.now();
      if (mode() === "silent") { safety = setTimeout(next, est + 600); L.timers.push(safety); return; }
      safety = setTimeout(next, est * 2.4 + 4000); L.timers.push(safety);
      A().speak(x.de, Object.assign(opts(x.k, x.de), { end: next, fail: () => { clearTimeout(safety); safety = setTimeout(next, est); L.timers.push(safety); } }));
    };
    const pt = L.data.parts[x.p];
    if (x.j === 1 && pt.chime) L.timers.push(setTimeout(say, chime(pt.chime) + 200)); else say();
  }
  function play(i, stopAt = null) {
    const only = L.only; halt(); L.only = only; if (i !== undefined) L.i = i; L.stopAt = stopAt; L.playing = true;
    ctl();
    if (L.loading) { // kayıtlar inerken bekle (en fazla 10 sn)
      const tok = L.tok; q("#lnow").textContent = "Loading the recordings…";
      Promise.race([L.loading, new Promise(r => setTimeout(r, 10000))]).then(() => { if (L && tok === L.tok && L.playing) start(); });
      return;
    }
    start();
  }
  function start() {
    if (!L.audio && mode() === "silent") A().voiceHelp();
    // iOS/Safari: ilk dokunuşta ses öğesinin kilidini aç
    if (L.audio && !L.au) { L.au = new Audio(); }
    step();
  }
  function pause() { if (!L) return; halt(); L.playing = false; L.only = false; ctl(); const w = L.el.querySelector(".won"); w && w.classList.remove("won"); }
  function go(i, keep) { const was = keep !== undefined ? keep : L.playing; pause(); L.i = Math.max(0, Math.min(L.flat.length - 1, i)); progress(); mark(L.i); if (was) play(undefined, L.stopAt); }
  function ctl() { const b = q("#lplay"); b.innerHTML = L.playing ? A().ICON.pause : A().ICON.play; b.setAttribute("aria-label", L.playing ? "Pause" : "Play"); }

  // ---------- Sorular ----------
  const norm = s => String(s).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[.,!?;:()"'„“]/g, " ").replace(/\s+/g, " ").trim();
  function check(x, v) {
    if (x.t === "fill") return x.a.some(a => norm(a) === norm(v));
    if (x.t === "write") { const n = " " + norm(v) + " "; return x.a.some(a => n.includes(" " + norm(a) + " ") || n.includes(norm(a))); }
    return false;
  }
  function qsHTML(pt, p, saved) {
    const e = A().esc;
    return pt.qs.map((x, i) => {
      const id = p + "_" + i, sv = saved[id] || {};
      let body;
      if (x.t === "tf") body = `<div class="opts">${[["Richtig (true)", true], ["Falsch (false)", false]].map(([n, val]) => `<button type="button" data-v="${val}">${n}</button>`).join("")}</div>`;
      else if (x.t === "mc") body = `<div class="opts">${x.o.map((o, j) => `<button type="button" data-v="${j}">${e(o)}</button>`).join("")}</div>`;
      else body = `<form class="row qf"><input autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Answer" placeholder="${x.t === "write" ? "Write a short answer (German or English)" : "Fill in the gap"}" value="${e(sv.v || "")}"><button class="btn sm" type="submit">Check</button></form>`;
      return `<div class="q" data-id="${id}"><p>${i + 1}. ${e(x.q)} <small class="muted">${{ tf: "true / false", mc: "multiple choice", fill: "fill in the gap", write: "short answer" }[x.t]}</small></p>${body}<div class="fb"></div></div>`;
    }).join("");
  }
  function score() {
    const sv = (A().S().meta.st["l" + L.id] || {}).a || {};
    const tot = L.data.parts.reduce((s, pt) => s + pt.qs.length, 0), ok = Object.values(sv).filter(z => z.ok).length;
    q("#lscore").textContent = ok + " / " + tot + " correct";
  }
  function feedback(el, x, ok, v, show) {
    const fb = el.querySelector(".fb");
    fb.className = "fb " + (ok ? "y" : "n");
    fb.textContent = ok ? "Correct!" + (x.sample ? " " + x.sample : "") : x.t === "fill" ? "Not quite. Listen again, or check: " + x.a[0] : x.t === "write" ? "Not quite. Listen to that part again." + (show ? " Sample answer: " + x.sample : "") : "Not quite. Listen again and try once more.";
    if (x.t === "tf" || x.t === "mc") el.querySelectorAll("[data-v]").forEach(b => { b.classList.toggle("good", ok && b.dataset.v === String(v)); b.classList.toggle("bad", !ok && b.dataset.v === String(v)); });
    else el.querySelector("input").classList.toggle("good", ok);
  }
  function answer(id, ok, v) {
    const st = A().S().meta.st, k = "l" + L.id, p = Object.assign({}, st[k] || {});
    const prev = (p.a || {})[id] || {};
    p.a = Object.assign({}, p.a || {}, { [id]: { ok, v: String(v), n: (prev.n || 0) + 1 } }); p.u = A().now();
    A().setSt(k, p); score();
    return p.a[id].n;
  }

  // ---------- Transkript ----------
  function renderTr() {
    const box = q("#ltr"); if (!box) return;
    const e = A().esc, notes = A().chNotes(L.id, "listen"), en = q("#ltren").checked;
    let h = "";
    L.data.parts.forEach((pt, p) => {
      h += `<h4>Part ${p + 1}: ${e(pt.t)}</h4>`;
      pt.lines.forEach(([k, de, tr], j) => {
        const i = L.flat.findIndex(x => x.p === p && x.j === j);
        if (k === "narr") return;
        h += `<p><b class="spk" style="color:${SP[k].col}">${e(SP[k].name)}:</b> <span class="s" data-i="${i}">${A().tokenize(de, i, notes)}</span>${en ? `<span class="tr">${e(tr)}</span>` : ""}</p>`;
      });
    });
    box.innerHTML = h;
    if (L.playing || L.i) { const s = box.querySelector(`.s[data-i="${L.i}"]`); s && s.classList.add("on"); }
  }
  function follow(s) {
    const box = q("#ltr"); if (!box || q("#ltrw").hidden || !q("#lfollow").checked) return;
    const top = s.offsetTop;
    if (top < box.scrollTop + 20 || top > box.scrollTop + box.clientHeight - 60) box.scrollTo({ top: Math.max(0, top - box.clientHeight / 3), behavior: "smooth" });
  }
  // okunan kelimeyi yaklaşık olarak işaretle (cümle içindeki harf sayısına göre)
  function wordTick() {
    if (!L.playing || !L.speakT || q("#ltrw").hidden) return;
    const s = q(`.ltr .s[data-i="${L.i}"]`); if (!s) return;
    const ws = [...s.querySelectorAll(".w")]; if (!ws.length) return;
    const dur = L.audio ? (L.audio[L.i].ms - 150) / prate() : (900 + 72 * L.flat[L.i].de.length) / rate();
    const f = Math.min(.999, Math.max(0, (performance.now() - L.speakT) / dur));
    const tot = ws.reduce((a, w) => a + w.textContent.length + 1.5, 0);
    let acc = 0, k = 0;
    for (; k < ws.length; k++) { acc += ws[k].textContent.length + 1.5; if (acc / tot > f) break; }
    k = Math.min(k, ws.length - 1);
    if (k !== L.wi) { s.querySelectorAll(".won").forEach(w => w.classList.remove("won")); ws[k].classList.add("won"); L.wi = k; }
  }
  function showTr(on) {
    q("#ltrw").hidden = !on; q("#ltrb").setAttribute("aria-pressed", on); q("#ltrb").textContent = on ? "📄 Hide transcript" : "📄 Show transcript";
    if (on) { renderTr(); const s = q(`.ltr .s[data-i="${L.i}"]`); s && follow(s); } else A().closeSel();
  }
  function focus(i) {
    if (!L) return; showTr(true);
    const s = q(`.ltr .s[data-i="${i}"]`); if (!s) return;
    const box = q("#ltr"); box.scrollTo({ top: Math.max(0, s.offsetTop - 40) });
    s.classList.add("flash"); setTimeout(() => s.classList.remove("flash"), 1600);
    q(".lplayer").scrollIntoView({ block: "start" });
  }
  const regSrc = () => A().registerSrc("listen", {
    box: "ltr", label: " (Listening)",
    flat: () => L ? L.flat.map(x => x.de) : [], en: () => L ? L.flat.map(x => x.en) : [],
    playing: () => !!L && L.playing, play: i => play(i, null),
    sayLine: i => { L.only = true; play(i, null); },
    refresh: () => { if (L) renderTr(); }
  });
  function mount(el, id) {
    stop();
    const d = LISTEN[id], e = A().esc, I = A().ICON;
    L = { id, data: d, el, flat: flat(d), i: 0, playing: false, tok: 0, timers: [], stopAt: null, cast: null };
    const saved = (A().S().meta.st["l" + id] || {}).a || {};
    el.innerHTML = `<div class="lwrap">
      <div class="card lhead"><h3 style="margin:0 0 4px">🎧 ${e(d.title)}</h3><p class="muted" style="margin:0">${e(d.intro)}</p></div>
      <div class="lplayer">
        <div class="row" style="gap:6px;flex-wrap:nowrap">
          <button class="icon" id="lprev" type="button" aria-label="Previous sentence">${I.prev}</button>
          <button class="icon lbig" id="lplay" type="button" aria-label="Play">${I.play}</button>
          <button class="icon" id="lnext" type="button" aria-label="Next sentence">${I.next}</button>
          <div class="vseekw" style="flex:1;margin:0 6px"><input type="range" class="vseek" id="lseek" min="0" value="0" aria-label="Seek"><div class="vticks" id="lticks"></div><output class="vtip" id="ltip" hidden></output></div>
          <span class="muted" id="lcount" style="font-size:13px;min-width:78px;font-variant-numeric:tabular-nums;text-align:right"></span>
        </div>
        <div class="row" style="gap:8px;margin-top:6px;flex-wrap:wrap">
          <span class="lnow" id="lnow"></span>
          <button class="chip" type="button" id="ltrb" aria-pressed="false">📄 Show transcript</button>
          <div class="chips" id="lrates" style="margin-left:auto">${[[0.65, "Slow"], [0.85, "Medium"], [1, "Normal"]].map(([r, n]) => `<button class="chip" type="button" data-r="${r}" aria-pressed="${Math.abs(rate() - r) < .08}">${n}</button>`).join("")}</div>
        </div>
        <div class="ltrw" id="ltrw" hidden>
          <div class="row" style="gap:12px;margin:8px 0 4px;font-size:14px;flex-wrap:wrap"><span class="muted" style="flex:1;min-width:200px">Tap a word, double-tap a sentence or drag across a phrase to add a note or put it in your word box. Tap a sentence while playing to jump there.</span>
            <label class="row" style="gap:6px"><input type="checkbox" id="lfollow" checked style="width:18px;height:18px"> Follow</label>
            <label class="row" style="gap:6px"><input type="checkbox" id="ltren" style="width:18px;height:18px"> English</label></div>
          <div class="story ltr" id="ltr" lang="de"></div>
        </div>
      </div>
      <div class="chips" id="lparts" style="margin:10px 0 4px">${d.parts.map((pt, p) => `<button class="chip" type="button" data-p="${p}">Part ${p + 1}: ${e(pt.en)} <small></small></button>`).join("")}</div>
      <p class="vhint" id="lhint" hidden></p>
      ${d.parts.map((pt, p) => `<section class="lpart" data-p="${p}">
        <div class="row" style="gap:8px;align-items:center"><h3 style="margin:0">Part ${p + 1}: ${e(pt.t)}</h3><span class="muted">${e(pt.en)}</span>
          <button class="btn sm" type="button" data-play="${p}" style="margin-left:auto">${I.play} Listen to part ${p + 1}</button></div>
        <div class="lqs">${qsHTML(pt, p, saved)}</div>
      </section>`).join("")}
      <div class="row" style="margin-top:14px;gap:10px"><span class="muted" id="lscore"></span><button class="btn ghost sm" type="button" id="lreset">Start the answers again</button></div>
    </div>`;
    timeline(); progress(); mark(0); score();
    L.loading = loadAudio(id).then(a => { if (!L || L.id !== id) return; L.audio = a; L.loading = null; timeline(); progress(); q("#lhint").hidden = false; q("#lhint").textContent = "🎙 These recordings use natural-sounding AI voices (XTTS), and they work offline once loaded."; })
      .catch(() => { if (L) L.loading = null; });
    // ses durumu notu
    const m = mode(), h = q("#lhint");
    if (m === "device" && cast()._noMale) { h.hidden = false; h.innerHTML = "Bu cihazda Almanca <b>erkek</b> sesi yok, bu yüzden erkek konuşmacılar kalınlaştırılmış bir kadın sesiyle konuşuyor. Mac'te: Sistem Ayarları → Erişilebilirlik → Sesli İçerik → Sistem sesi yanındaki ⓘ → Almanca → <b>Markus</b>, <b>Yannick</b> veya <b>Viktor</b>'u indir, sonra tarayıcıyı kapatıp aç."; }
    else if (m === "claude") { h.hidden = false; h.textContent = "Claude önizlemesinde Claude'un sesi kullanılıyor; Almancada konuşmacıların sesleri birbirine benzeyebilir. Asıl sitede her konuşmacının ayrı bir sesi var."; }
    L.raf = requestAnimationFrame(tick);
    regSrc(); A().bindSel("listen", id);
    q("#ltrb").addEventListener("click", () => showTr(q("#ltrw").hidden));
    q("#ltren").addEventListener("change", renderTr);
    q("#lplay").addEventListener("click", () => L.playing ? pause() : play(undefined, L.stopAt));
    q("#lprev").addEventListener("click", () => go(L.i - 1));
    q("#lnext").addEventListener("click", () => go(L.i + 1));
    el.querySelectorAll("[data-play]").forEach(b => b.addEventListener("click", () => { const p = +b.dataset.play; play(L.flat.findIndex(x => x.p === p), p); }));
    q("#lparts").querySelectorAll("[data-p]").forEach(b => b.addEventListener("click", () => { const p = +b.dataset.p; el.querySelector(`.lpart[data-p="${p}"]`).scrollIntoView({ behavior: "smooth", block: "start" }); play(L.flat.findIndex(x => x.p === p), p); }));
    q("#lrates").querySelectorAll("button").forEach(b => b.addEventListener("click", () => { A().setRate(+b.dataset.r); q("#lrates").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); if (L.au) L.au.playbackRate = prate(); timeline(); progress(); }));
    // sardırma
    const sk = q("#lseek"), tip = q("#ltip");
    sk.addEventListener("pointerdown", () => { L.was = L.playing; });
    sk.addEventListener("input", () => { L.drag = true; const t = +sk.value, x = L.flat[lineAt(t)]; sk.style.setProperty("--p", (t / L.total * 100) + "%"); tip.hidden = false; tip.style.left = (t / L.total * 100) + "%"; tip.textContent = fmt(t) + " · Part " + (x.p + 1); q("#lcount").textContent = fmt(t) + " / " + fmt(L.total); });
    const commit = () => { if (!L.drag) return; L.drag = false; tip.hidden = true; L.stopAt = null; go(lineAt(+sk.value), L.playing || L.was); L.was = false; };
    sk.addEventListener("change", commit); sk.addEventListener("pointerup", () => setTimeout(commit, 0)); sk.addEventListener("keyup", commit);
    // sorular
    d.parts.forEach((pt, p) => pt.qs.forEach((x, i) => {
      const qid = p + "_" + i, qel = el.querySelector(`.q[data-id="${qid}"]`), sv = saved[qid];
      if (x.t === "tf" || x.t === "mc") qel.querySelectorAll("[data-v]").forEach(b => b.addEventListener("click", () => {
        const v = x.t === "tf" ? b.dataset.v === "true" : +b.dataset.v, ok = v === x.a;
        answer(qid, ok, v); feedback(qel, x, ok, b.dataset.v);
      }));
      else qel.querySelector("form").addEventListener("submit", ev => {
        ev.preventDefault(); const v = qel.querySelector("input").value; if (!v.trim()) return;
        const ok = check(x, v), n = answer(qid, ok, v); feedback(qel, x, ok, v, n >= 2);
      });
      if (sv && sv.ok) feedback(qel, x, true, x.t === "tf" || x.t === "mc" ? sv.v : sv.v);
    }));
    q("#lreset").addEventListener("click", () => { const st = A().S().meta.st, k = "l" + id; A().setSt(k, Object.assign({}, st[k] || {}, { a: {}, u: A().now() })); mount(el, id); });
  }
  function stop() { if (!L) return; halt(); (L.audio || []).forEach(a => URL.revokeObjectURL(a.url)); if (L.au) L.au.removeAttribute("src"); cancelAnimationFrame(L.raf); try { L.ac && L.ac.close(); } catch (e) {} L = null; }
  const lineText = (ch, i) => { const d = LISTEN[ch]; if (!d) return ""; const f = flat(d)[i]; return f ? f.de : ""; };
  return { has: id => !!LISTEN[id], mount, stop, focus, lineText, _data: LISTEN };
})();
