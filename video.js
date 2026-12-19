// ================= Bölüm videoları =================
// Her bölüm için SVG çizgi animasyon: karakterler, sahneler, konuşma balonları ve karakter sesleri.
// Sahneler ve replikler aşağıdaki VIDEOS nesnesinde; app.js'teki A().speak() ile seslendirilir.
const VID = (() => {
  const A = () => window.VAPI; // app.js içindeki yardımcılar
  const GY = 850; // zemin çizgisi
  // ---------- Karakterler ----------
  const CH = {
    elif:  { name: "Elif", skin: "#e5b08a", hair: "#2a1912", hs: "long", top: "#e0a526", pants: "#33475b", shoe: "#5b3a29", sc: 1, coat: 1, scarf: "#d6337a", col: "#d6337a", cv: "airy", pitch: 1.12 },
    jonas: { name: "Jonas", skin: "#f1c9a5", hair: "#8a5a2b", hs: "short", top: "#3f8f5a", pants: "#2f4a6d", shoe: "#2b2b2b", sc: 1.1, hood: 1, col: "#2f7d4f", cv: "rounded", pitch: .78, male: 1 },
    marta: { name: "Marta", skin: "#d39c76", hair: "#1a1414", hs: "curly", top: "#3a8ec9", pants: "#3a8ec9", shoe: "#f2f2f2", sc: 1.02, badge: 1, col: "#2a6fa8", cv: "glassy", pitch: 1.02 },
    huber: { name: "Frau Huber", skin: "#f0cdb4", hair: "#bdbdbd", hs: "bun", top: "#7b4f9d", pants: "#5a5560", shoe: "#3b2a22", sc: .95, skirt: 1, glasses: 1, col: "#6d3f91", cv: "buttery", pitch: .92 },
    mit:   { name: "Mitarbeiter", skin: "#c48a62", hair: "#1d1d1d", hs: "crop", top: "#f4f4f4", pants: "#3b3b3b", shoe: "#222", sc: 1.06, apron: "#2e7d32", col: "#2e7d32", cv: "rounded", pitch: .7, male: 1 },
    kasse: { name: "Kassiererin", skin: "#f3d0b5", hair: "#d9ad55", hs: "bun", top: "#c0392b", pants: "#333", shoe: "#222", sc: 1, tag: 1, col: "#b03a2e", cv: "glassy", pitch: 1.2 },
    mann:  { name: "Mann", skin: "#dcae8c", hair: "#5b4636", hs: "bald", top: "#6d4c41", pants: "#3e3e4e", shoe: "#222", sc: 1.08, beard: 1, col: "#6d4c41", cv: "rounded", pitch: .65, male: 1 },
    frau:  { name: "Frau", skin: "#f0c8a0", hair: "#a0522d", hs: "bob", top: "#5d8aa8", pants: "#444", shoe: "#333", sc: .98, coat: 1, col: "#5d8aa8", cv: "airy", pitch: 1.05 },
    narr:  { name: "", col: "#3d1f5c", cv: "buttery", pitch: 1 }
  };
  function hair(c, part) {
    const h = c.hair;
    switch (c.hs) {
      case "long": return part === "back"
        ? `<path d="M-56,-372 Q-66,-300 -60,-232 Q-30,-218 0,-224 Q30,-218 60,-232 Q66,-300 56,-372Z" fill="${h}"/>`
        : `<path d="M-52,-350 Q-56,-404 -4,-406 Q50,-404 53,-350 Q44,-376 22,-382 Q-6,-366 -38,-360 Q-46,-356 -52,-350Z" fill="${h}"/>`;
      case "short": return part === "back" ? "" :
        `<path d="M-50,-352 Q-58,-398 -20,-410 Q-6,-424 12,-410 Q40,-418 54,-388 Q58,-366 50,-350 Q44,-378 22,-384 Q14,-372 -4,-382 Q-22,-374 -36,-380 Q-46,-370 -50,-352Z" fill="${h}"/>`;
      case "curly": return part === "back"
        ? `<g fill="${h}">${[[-54, -360], [-60, -320], [-56, -280], [-44, -250], [54, -360], [60, -320], [56, -280], [44, -250], [-30, -246], [30, -246]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="22"/>`).join("")}<ellipse cx="0" cy="-350" rx="62" ry="64"/></g>`
        : `<g fill="${h}">${[[-44, -378], [-24, -398], [0, -404], [24, -398], [44, -378]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20"/>`).join("")}</g>`;
      case "bun": return part === "back" ? `<circle cx="0" cy="-404" r="24" fill="${h}"/>` :
        `<path d="M-50,-350 Q-54,-400 0,-402 Q54,-400 50,-350 Q40,-382 0,-384 Q-40,-382 -50,-350Z" fill="${h}"/>`;
      case "bob": return part === "back"
        ? `<path d="M-56,-366 Q-62,-310 -52,-296 L52,-296 Q62,-310 56,-366Z" fill="${h}"/>`
        : `<path d="M-52,-348 Q-54,-404 0,-404 Q54,-404 52,-348 Q30,-372 -10,-376 Q-36,-370 -52,-348Z" fill="${h}"/>`;
      case "crop": return part === "back" ? "" : `<path d="M-49,-356 Q-50,-402 0,-402 Q50,-402 49,-356 Q40,-380 0,-382 Q-40,-380 -49,-356Z" fill="${h}"/>`;
      case "bald": return part === "back" ? "" : `<path d="M-50,-350 Q-50,-372 -40,-382 L-36,-352Z M50,-350 Q50,-372 40,-382 L36,-352Z" fill="${h}"/>`;
    }
    return "";
  }
  function fig(k) {
    const c = CH[k];
    // Eklem noktaları: kalça (y -150), diz (-75), omuz (-284), dirsek, boyun (-300). Her eklem kendi (0,0) noktası etrafında döner.
    const lc = c.skirt ? "#d8b8a0" : c.pants;
    const leg = (x, cls) => `<g transform="translate(${x},-150)"><g class="thigh ${cls}"><rect x="-10" y="-4" width="20" height="84" rx="9" fill="${lc}"/>
      <g transform="translate(0,76)"><g class="shin"><rect x="-10" y="-6" width="20" height="82" rx="9" fill="${lc}"/><g transform="translate(0,72)"><g class="foot"><path d="M-14,-6 Q-14,-14 0,-14 Q22,-14 24,-2 L24,4 L-14,4Z" fill="${c.shoe}"/></g></g></g></g></g></g>`;
    const legs = leg(-15, "legL") + leg(15, "legR");
    const bottom = c.coat ? -96 : c.skirt ? -80 : -128;
    const body = `<path d="M-42,-292 Q-54,-200 -${c.coat ? 52 : 46},${bottom} L${c.coat ? 52 : 46},${bottom} Q54,-200 42,-292 Q0,-306 -42,-292Z" fill="${c.skirt ? c.top : c.top}"/>`
      + (c.skirt ? `<path d="M-46,-150 L-58,-78 L58,-78 L46,-150Z" fill="${c.pants}"/>` : "")
      + (c.coat ? `<line x1="0" y1="-290" x2="0" y2="${bottom}" stroke="rgba(0,0,0,.18)" stroke-width="3"/><circle cx="-8" cy="-240" r="4" fill="rgba(0,0,0,.25)"/><circle cx="-8" cy="-200" r="4" fill="rgba(0,0,0,.25)"/><circle cx="-8" cy="-160" r="4" fill="rgba(0,0,0,.25)"/>` : "")
      + (c.hood ? `<path d="M-30,-296 Q0,-270 30,-296" stroke="rgba(0,0,0,.2)" stroke-width="6" fill="none"/><line x1="-10" y1="-282" x2="-12" y2="-240" stroke="#fff" stroke-width="3"/><line x1="10" y1="-282" x2="12" y2="-240" stroke="#fff" stroke-width="3"/><rect x="-28" y="-196" width="56" height="34" rx="8" fill="rgba(0,0,0,.12)"/>` : "")
      + (c.apron ? `<path d="M-34,-270 L34,-270 L40,-110 L-40,-110Z" fill="${c.apron}"/><rect x="-14" y="-230" width="28" height="18" rx="3" fill="#fff" opacity=".9"/>` : "")
      + (c.badge ? `<rect x="14" y="-262" width="22" height="14" rx="2" fill="#fff"/><path d="M-20,-296 L0,-270 L20,-296" stroke="rgba(0,0,0,.25)" stroke-width="3" fill="none"/>` : "")
      + (c.tag ? `<rect x="10" y="-258" width="28" height="12" rx="2" fill="#fff"/><path d="M-24,-296 L0,-276 L24,-296" fill="#fff"/>` : "")
      + (c.skirt ? `<path d="M-14,-296 L-10,-160 M14,-296 L10,-160" stroke="rgba(0,0,0,.18)" stroke-width="3"/><circle cx="-6" cy="-250" r="3" fill="#e8d2f2"/><circle cx="-6" cy="-215" r="3" fill="#e8d2f2"/>` : "");
    const arm = (x, cls) => `<g transform="translate(${x},-282)"><g class="${cls}"><rect x="-10" y="-6" width="20" height="78" rx="10" fill="${c.top}"/>
      <g transform="translate(0,66)"><g class="fore"><rect x="-9" y="-4" width="18" height="66" rx="9" fill="${c.top}"/><circle cx="0" cy="64" r="11" fill="${c.skin}"/></g></g></g></g>`;
    const face = `<g class="look"><g class="eyes"><ellipse cx="-17" cy="-352" rx="5.5" ry="7.5" fill="#2a1d1d"/><ellipse cx="17" cy="-352" rx="5.5" ry="7.5" fill="#2a1d1d"/><circle cx="-15" cy="-355" r="2" fill="#fff"/><circle cx="19" cy="-355" r="2" fill="#fff"/></g>
      <path d="M-27,-368 Q-17,-374 -8,-368 M8,-368 Q17,-374 27,-368" stroke="${c.hs === "bald" || c.hs === "bun" && c.hair === "#bdbdbd" ? "#888" : c.hair}" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${c.glasses ? `<g fill="none" stroke="#555" stroke-width="3"><circle cx="-17" cy="-352" r="13"/><circle cx="17" cy="-352" r="13"/><line x1="-4" y1="-352" x2="4" y2="-352"/></g>` : ""}
      <circle cx="-28" cy="-332" r="8" fill="#ff8f8f" opacity=".35"/><circle cx="28" cy="-332" r="8" fill="#ff8f8f" opacity=".35"/>
      <path class="mS" d="M-12,-326 Q0,-314 12,-326" stroke="#7a2a2a" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path class="mF" d="M-11,-318 Q0,-328 11,-318" stroke="#7a2a2a" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g class="mL"><path d="M-14,-328 Q0,-306 14,-328Z" fill="#7a2a2a"/></g>
      <ellipse class="mO" cx="0" cy="-322" rx="9" ry="8" fill="#7a2a2a"/></g>`;
    return `<g class="ch" id="ch-${k}"><ellipse class="shadow" cx="0" cy="0" rx="62" ry="12" fill="rgba(0,0,0,.18)"/><g class="flip"><g class="lean"><g class="bob">
      ${arm(-50, "armL")}${legs}<g class="breath">${body}
      <rect x="-10" y="-314" width="20" height="26" fill="${c.skin}"/>
      ${c.scarf ? `<path d="M-30,-300 Q0,-284 30,-300 L28,-288 Q0,-272 -28,-288Z" fill="${c.scarf}"/><rect x="10" y="-292" width="16" height="56" rx="5" fill="${c.scarf}"/>` : ""}
      <g transform="translate(0,-300)"><g class="head"><g transform="translate(0,300)">
      ${hair(c, "back")}
      <circle cx="-49" cy="-346" r="10" fill="${c.skin}"/><circle cx="49" cy="-346" r="10" fill="${c.skin}"/>
      <ellipse cx="0" cy="-350" rx="49" ry="52" fill="${c.skin}"/>
      ${c.beard ? `<path d="M-42,-340 Q-40,-292 0,-290 Q40,-292 42,-340 Q30,-312 0,-312 Q-30,-312 -42,-340Z" fill="${c.hair}"/>` : ""}
      ${face}${hair(c, "front")}
      ${k === "elif" ? `<circle cx="-48" cy="-328" r="4" fill="#ffd54f"/>` : ""}
      </g></g></g></g>${arm(50, "armR")}
    </g></g></g></g>`;
  }
  const dog = `<g class="ch" id="ch-bello"><ellipse cx="0" cy="0" rx="46" ry="8" fill="rgba(0,0,0,.18)"/><g class="bob">
    <g class="legL"><rect x="-30" y="-46" width="11" height="46" rx="5" fill="#a0703f"/></g><g class="legR"><rect x="18" y="-46" width="11" height="46" rx="5" fill="#a0703f"/></g>
    <ellipse cx="0" cy="-58" rx="44" ry="24" fill="#b98250"/><path d="M-42,-64 Q-66,-84 -58,-98" stroke="#b98250" stroke-width="9" fill="none" stroke-linecap="round" class="tail"/>
    <circle cx="44" cy="-86" r="24" fill="#b98250"/><ellipse cx="34" cy="-96" rx="10" ry="18" fill="#7a4f2a" transform="rotate(-20 34 -96)"/><circle cx="52" cy="-90" r="4" fill="#222"/><ellipse cx="66" cy="-80" rx="7" ry="5" fill="#222"/>
    <rect x="22" y="-70" width="30" height="7" rx="3" fill="#d6337a"/></g></g>`;
  const cart = `<g class="ch cart" id="ch-wagen"><ellipse cx="0" cy="0" rx="110" ry="10" fill="rgba(0,0,0,.15)"/>
    <g class="items">
      <g class="i1"><circle cx="-60" cy="-150" r="16" fill="#e53935"/><circle cx="-34" cy="-156" r="16" fill="#e53935"/><path d="M-6,-150 q10,-30 22,0 q-10,10 -22,0Z" fill="#fbc02d"/><path d="M14,-150 q10,-30 22,0 q-10,10 -22,0Z" fill="#43a047"/><circle cx="48" cy="-152" r="15" fill="#c8955a"/></g>
      <g class="i2"><rect x="-80" y="-220" width="36" height="70" rx="4" fill="#fff" stroke="#90a4ae" stroke-width="3"/><rect x="-80" y="-196" width="36" height="14" fill="#42a5f5"/><rect x="-38" y="-214" width="36" height="64" rx="4" fill="#f5f0e1" stroke="#a1887f" stroke-width="3"/><rect x="-38" y="-192" width="36" height="12" fill="#8d6e63"/><path d="M6,-160 l40,0 l-6,-26 l-34,8Z" fill="#ffca28"/><rect x="50" y="-186" width="40" height="30" rx="3" fill="#e3f2fd" stroke="#1e88e5" stroke-width="3"/></g>
      <g class="i3"><rect x="-96" y="-236" width="120" height="90" rx="6" fill="#1e5fa8"/>${[-84, -56, -28, 0].map(x => `<rect x="${x}" y="-262" width="16" height="40" rx="6" fill="#81d4fa" opacity=".9"/>`).join("")}</g>
    </g>
    <path d="M-110,-150 L110,-150 L92,-70 L-92,-70Z" fill="rgba(180,190,200,.35)" stroke="#78909c" stroke-width="5"/>
    ${[-70, -30, 10, 50, 90].map(x => `<line x1="${x}" y1="-150" x2="${x - 8}" y2="-70" stroke="#90a4ae" stroke-width="3"/>`).join("")}
    <line x1="-104" y1="-120" x2="104" y2="-120" stroke="#90a4ae" stroke-width="3"/><line x1="-98" y1="-95" x2="98" y2="-95" stroke="#90a4ae" stroke-width="3"/>
    <path d="M-110,-150 L-140,-200 L-170,-200" stroke="#78909c" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="-186" y="-208" width="24" height="16" rx="6" fill="#e53935"/>
    <line x1="-92" y1="-70" x2="-84" y2="-22" stroke="#78909c" stroke-width="6"/><line x1="92" y1="-70" x2="84" y2="-22" stroke="#78909c" stroke-width="6"/><line x1="-90" y1="-30" x2="90" y2="-30" stroke="#78909c" stroke-width="5"/>
    <circle cx="-80" cy="-12" r="12" fill="#333"/><circle cx="80" cy="-12" r="12" fill="#333"/></g>`;

  // ---------- Sahneler ----------
  const T = (x, y, s, t, o = "") => `<text x="${x}" y="${y}" font-size="${s}" font-family="Outfit,Inter,sans-serif" font-weight="700" ${o}>${t}</text>`;
  function kitchen(day) {
    const sky = day ? `<rect x="610" y="130" width="320" height="270" fill="#a9dcf7"/><circle cx="860" cy="190" r="34" fill="#ffd54f"/><g fill="#fff"><ellipse cx="700" cy="230" rx="50" ry="20"/><ellipse cx="740" cy="215" rx="34" ry="22"/></g>`
      : `<rect x="610" y="130" width="320" height="270" fill="#1d2a5a"/><circle cx="860" cy="190" r="26" fill="#fff4c4"/><circle cx="872" cy="182" r="24" fill="#1d2a5a"/><g fill="#fff">${[[660, 170], [720, 230], [780, 160], [690, 300], [820, 280], [900, 340]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join("")}</g>`;
    return `<rect width="1600" height="900" fill="${day ? "#fbeedd" : "#e8d3bb"}"/>
      <rect y="700" width="1600" height="200" fill="#c4935f"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<line x1="${i * 230}" y1="700" x2="${i * 230 - 60}" y2="900" stroke="#ad7f4f" stroke-width="3"/>`).join("")}<rect y="690" width="1600" height="14" fill="#a5774b"/>
      ${sky}<rect x="600" y="120" width="340" height="290" fill="none" stroke="#fff" stroke-width="18"/><line x1="770" y1="130" x2="770" y2="400" stroke="#fff" stroke-width="10"/><line x1="610" y1="265" x2="930" y2="265" stroke="#fff" stroke-width="10"/>
      <path d="M580,110 Q600,260 570,420 L620,420 Q640,260 620,110Z" fill="#e48aa9"/><path d="M960,110 Q940,260 970,420 L920,420 Q900,260 920,110Z" fill="#e48aa9"/>
      <g class="fr-closed"><rect x="60" y="250" width="210" height="450" rx="16" fill="#eef2f5" stroke="#b7c2ca" stroke-width="4"/><line x1="60" y1="400" x2="270" y2="400" stroke="#b7c2ca" stroke-width="4"/><rect x="244" y="290" width="10" height="80" rx="5" fill="#9aa6ae"/><rect x="244" y="430" width="10" height="120" rx="5" fill="#9aa6ae"/><rect x="100" y="300" width="40" height="30" fill="#ffe082" transform="rotate(-6 120 315)"/></g>
      <g class="fr-open"><rect x="60" y="250" width="210" height="450" rx="16" fill="#f7fbff" stroke="#b7c2ca" stroke-width="4"/><rect x="76" y="266" width="178" height="418" fill="#e3f2fd"/>${[360, 460, 560].map(y => `<line x1="76" y1="${y}" x2="254" y2="${y}" stroke="#b0c4d0" stroke-width="4"/>`).join("")}<rect x="196" y="526" width="26" height="34" rx="3" fill="#fff" stroke="#999" stroke-width="2"/><circle cx="160" cy="300" r="40" fill="#fffde7" opacity=".7"/>
        <path d="M60,250 L20,270 L20,690 L60,700Z" fill="#dde4ea" stroke="#b7c2ca" stroke-width="4"/>${T(110, 240, 30, "leer!", 'fill="#d6337a"')}</g>
      <rect x="1150" y="150" width="250" height="170" rx="8" fill="#f3d9b1" stroke="#c9a77a" stroke-width="4"/><line x1="1275" y1="150" x2="1275" y2="320" stroke="#c9a77a" stroke-width="4"/><circle cx="1260" cy="240" r="6" fill="#8d6e63"/><circle cx="1290" cy="240" r="6" fill="#8d6e63"/>
      <g class="cup-open"><rect x="1156" y="156" width="238" height="158" fill="#fff8ec"/><line x1="1156" y1="235" x2="1394" y2="235" stroke="#c9a77a" stroke-width="4"/><rect x="1180" y="185" width="40" height="50" rx="4" fill="#795548"/>${T(1186, 222, 14, "Tee", 'fill="#fff"')}${T(1250, 290, 26, "kein Kaffee!", 'fill="#d6337a"')}</g>
      <rect x="1150" y="470" width="250" height="230" fill="#f3d9b1" stroke="#c9a77a" stroke-width="4"/><rect x="1136" y="455" width="278" height="20" rx="4" fill="#8d6e63"/>
      ${day ? `<rect x="1170" y="436" width="160" height="22" rx="4" fill="#424242"/><g class="pan-stove"><ellipse cx="1240" cy="430" rx="70" ry="16" fill="#333"/><ellipse cx="1240" cy="426" rx="58" ry="10" fill="#e8633a"/><circle cx="1220" cy="424" r="8" fill="#ffd54f"/><circle cx="1260" cy="426" r="7" fill="#ffd54f"/><circle cx="1240" cy="422" r="5" fill="#66bb6a"/><rect x="1310" y="422" width="70" height="10" rx="5" fill="#222"/>
        <g class="steam" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"><path d="M1215,400 q-14,-20 0,-40 q14,-20 0,-40"/><path d="M1250,400 q-14,-20 0,-40 q14,-20 0,-40"/></g></g>` : ""}
      <rect x="1420" y="250" width="160" height="450" fill="#9c6b3f" stroke="#7a5230" stroke-width="5"/><circle cx="1444" cy="480" r="9" fill="#ffca28"/><rect x="1450" y="300" width="100" height="120" rx="6" fill="none" stroke="#7a5230" stroke-width="4"/>
      <g class="bell">${T(1495, 225, 34, "Ding-dong!", 'text-anchor="middle" ' + 'fill="#d6337a"')}</g>
      <line x1="770" y1="0" x2="770" y2="70" stroke="#555" stroke-width="3"/><path d="M720,110 L820,110 L795,68 L745,68Z" fill="${day ? "#7b4f9d" : "#ffcc80"}"/>${day ? "" : `<circle cx="770" cy="200" r="190" fill="#ffd27f" opacity=".14"/>`}`;
  }
  function kitchenFg(day) {
    return `<rect x="280" y="636" width="860" height="26" rx="8" fill="#a86f3c"/><rect x="300" y="660" width="22" height="200" fill="#8a5a2f"/><rect x="1098" y="660" width="22" height="200" fill="#8a5a2f"/><path d="M290,662 L1130,662 L1110,720 L310,720Z" fill="${day ? "#f8bbd0" : "#c5e1a5"}" opacity=".9"/>
      ${day ? `<g class="pan-table"><ellipse cx="710" cy="634" rx="86" ry="18" fill="#333"/><ellipse cx="710" cy="628" rx="72" ry="12" fill="#e8633a"/><circle cx="690" cy="626" r="9" fill="#ffd54f"/><circle cx="735" cy="628" r="8" fill="#ffd54f"/><circle cx="712" cy="624" r="5" fill="#66bb6a"/><rect x="796" y="624" width="80" height="10" rx="5" fill="#222"/></g>
        <g class="bread"><path d="M440,636 Q470,600 520,610 Q560,616 556,636Z" fill="#d7a35a"/><path class="b1" d="M560,636 Q575,618 596,624 Q606,630 602,636Z" fill="#e0b070"/><path class="b2" d="M500,636 Q512,622 530,626 Q538,630 536,636Z" fill="#e0b070"/></g>
        <ellipse cx="930" cy="630" rx="38" ry="10" fill="#fff"/><g fill="#33691e"><circle cx="918" cy="624" r="7"/><circle cx="934" cy="622" r="7"/><circle cx="946" cy="626" r="7"/></g>
        ${[1000, 1050].map(x => `<path d="M${x - 10},600 Q${x - 16},618 ${x - 8},634 L${x + 8},634 Q${x + 16},618 ${x + 10},600Z" fill="#c62828" opacity=".85" stroke="#fff" stroke-width="2"/>`).join("")}
        <rect x="830" y="618" width="60" height="18" rx="3" fill="#fff" stroke="#bbb"/>${T(838, 632, 12, "FETA", 'fill="#1e88e5"')}`
      : `<rect x="430" y="602" width="34" height="34" rx="6" fill="#fff" stroke="#999" stroke-width="3"/><rect x="900" y="604" width="32" height="32" rx="6" fill="#ef9a9a" stroke="#c62828" stroke-width="3"/>
        <g class="listpaper"><rect x="620" y="560" width="150" height="76" fill="#fffde7" stroke="#bdb76b" stroke-width="2" transform="rotate(-4 695 598)"/>${[580, 596, 612, 626].map((y, i) => `<line x1="636" y1="${y}" x2="${740 - i * 12}" y2="${y - 4}" stroke="#3949ab" stroke-width="3"/>`).join("")}<rect x="780" y="590" width="80" height="8" rx="4" fill="#3949ab" transform="rotate(30 780 594)"/></g>`}`;
  }
  function market(sign, extra) {
    return `<rect width="1600" height="900" fill="#f4f1ea"/><rect width="1600" height="60" fill="#2e8b57"/><rect y="60" width="1600" height="10" fill="#f9a825"/>
      ${[200, 600, 1000, 1400].map(x => `<rect x="${x - 90}" y="0" width="180" height="16" fill="#fffde7"/>`).join("")}
      <rect y="700" width="1600" height="200" fill="#e0dbcf"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<line x1="${i * 200}" y1="700" x2="${i * 200 - 80}" y2="900" stroke="#cfc8b9" stroke-width="3"/>`).join("")}<line x1="0" y1="790" x2="1600" y2="790" stroke="#cfc8b9" stroke-width="3"/>
      <rect y="694" width="1600" height="10" fill="#bdb6a6"/>
      <g><line x1="${sign[0] - 60}" y1="70" x2="${sign[0] - 60}" y2="110" stroke="#777" stroke-width="3"/><line x1="${sign[0] + 60}" y1="70" x2="${sign[0] + 60}" y2="110" stroke="#777" stroke-width="3"/><rect x="${sign[0] - 130}" y="106" width="260" height="56" rx="10" fill="#2e8b57"/>${T(sign[0], 145, 30, sign[1], 'fill="#fff" text-anchor="middle"')}</g>${extra}`;
  }
  const produce = () => {
    const crate = (x, y, w, items) => `<path d="M${x},${y} L${x + w},${y} L${x + w - 14},${y + 70} L${x + 14},${y + 70}Z" fill="#c28b52" stroke="#9c6b3c" stroke-width="4"/>${items}<line x1="${x + 10}" y1="${y + 35}" x2="${x + w - 10}" y2="${y + 35}" stroke="#9c6b3c" stroke-width="3"/>`;
    const dots = (x0, y0, n, col, r) => Array.from({ length: n }, (_, i) => `<circle cx="${x0 + (i % 6) * (r * 2 - 2) + (Math.floor(i / 6) % 2) * r}" cy="${y0 - Math.floor(i / 6) * (r * 1.4)}" r="${r}" fill="${col}"/>`).join("");
    const pep = (x, y, c) => `<path d="M${x},${y} q14,-40 30,0 q-15,14 -30,0Z" fill="${c}"/><rect x="${x + 12}" y="${y - 34}" width="6" height="10" fill="#33691e"/>`;
    const tag = (x, y, t, p) => `<rect x="${x}" y="${y}" width="120" height="44" rx="6" fill="#fff" stroke="#ccc"/>${T(x + 8, y + 19, 16, t, 'fill="#333"')}${T(x + 8, y + 38, 16, p, 'fill="#d32f2f"')}`;
    return market([380, "Obst & Gemüse"], `
      ${crate(60, 360, 260, dots(90, 370, 18, "#e53935", 17))}${crate(340, 360, 260, pep(370, 372, "#e53935") + pep(410, 372, "#fbc02d") + pep(450, 372, "#43a047") + pep(490, 372, "#e53935") + pep(530, 372, "#fbc02d") + pep(410, 350, "#43a047") + pep(470, 350, "#e53935"))}
      ${crate(60, 480, 260, dots(90, 492, 18, "#c8955a", 17))}${crate(340, 480, 260, dots(370, 492, 18, "#d9b77e", 17))}
      ${crate(60, 600, 260, dots(90, 612, 12, "#7cb342", 18))}${crate(340, 600, 260, `<g fill="none" stroke="#fdd835" stroke-width="16" stroke-linecap="round"><path d="M380,610 q40,26 80,0"/><path d="M400,600 q40,26 80,0"/><path d="M460,612 q40,26 80,0"/></g>`)}
      ${tag(70, 300, "Tomaten", "2,49 €/kg")}${tag(350, 300, "Paprika", "0,79 €/St.")}${tag(70, 430, "Zwiebeln", "1,29 €/kg")}${tag(350, 430, "Kartoffeln", "1,99 €/kg")}
      <g><rect x="1000" y="450" width="16" height="250" fill="#9e9e9e"/><rect x="940" y="680" width="136" height="20" rx="6" fill="#9e9e9e"/><rect x="930" y="430" width="156" height="24" rx="6" fill="#cfd8dc" stroke="#90a4ae" stroke-width="3"/>
        <rect x="950" y="330" width="116" height="70" rx="8" fill="#263238"/><rect x="960" y="340" width="96" height="40" rx="4" fill="#b2ff59"/>${T(1008, 372, 26, "0 g", 'class="sc0" text-anchor="middle" fill="#263238"')}${T(1008, 372, 24, "1200 g", 'class="sc1" text-anchor="middle" fill="#263238"')}
        <g class="scbag"><path d="M960,430 Q950,380 980,370 L1036,370 Q1066,380 1056,430Z" fill="rgba(255,255,255,.6)" stroke="#bbb" stroke-width="2"/>${dots(978, 412, 6, "#e53935", 10)}</g>${T(1008, 320, 22, "Waage", 'text-anchor="middle" fill="#555"')}</g>
      <rect x="1240" y="520" width="300" height="180" fill="#c28b52" stroke="#9c6b3c" stroke-width="4"/>${dots(1262, 520, 18, "#d9b77e", 20)}${tag(1330, 460, "Kartoffeln", "Bio")}`);
  };
  const fridgeShelf = () => {
    const cols = ["#42a5f5", "#ef5350", "#ffca28", "#8d6e63", "#66bb6a", "#ab47bc", "#26c6da", "#ffa726", "#42a5f5", "#ec407a", "#9ccc65", "#ffca28", "#8d6e63", "#5c6bc0", "#26a69a", "#ef5350", "#42a5f5", "#ffa726", "#ab47bc", "#66bb6a", "#ffca28", "#26c6da"];
    const names = ["Voll", "Fettarm", "Hafer", "Soja", "Mandel", "Laktosefrei"];
    const milk = cols.map((c, i) => `<g><path d="M${130 + i * 62},300 l44,0 l0,-70 l-22,-16 l-22,16Z" fill="#fff" stroke="#b0bec5" stroke-width="2"/><rect x="${130 + i * 62}" y="248" width="44" height="22" fill="${c}"/></g>`).join("");
    const lbl = names.map((n, i) => `<rect x="${140 + i * 230}" y="304" width="120" height="22" rx="4" fill="#fff"/>${T(200 + i * 230, 321, 15, n, 'text-anchor="middle" fill="#333"')}`).join("");
    const yog = Array.from({ length: 26 }, (_, i) => `<path d="M${130 + i * 52},420 l40,0 l-5,-44 l-30,0Z" fill="${["#fff", "#f8bbd0", "#fff9c4", "#e1f5fe"][i % 4]}" stroke="#b0bec5" stroke-width="2"/><rect x="${125 + i * 52}" y="372" width="40" height="8" fill="${["#e53935", "#8e24aa", "#fdd835", "#1e88e5"][i % 4]}"/>`).join("");
    const chz = Array.from({ length: 14 }, (_, i) => i === 9 ? `<g class="feta"><circle cx="${130 + i * 95 + 45}" cy="510" r="70" fill="#fff59d" class="fglow" opacity=".0"/><rect x="${130 + i * 95}" y="490" width="90" height="50" rx="5" fill="#fff" stroke="#1e88e5" stroke-width="3"/>${T(130 + i * 95 + 45, 524, 22, "FETA", 'text-anchor="middle" fill="#1e88e5"')}</g>`
      : `<path d="M${130 + i * 95},540 l84,0 l0,-36 l-84,-22Z" fill="${["#ffe082", "#ffd54f", "#fff3e0", "#ffcc80"][i % 4]}" stroke="#c8a44c" stroke-width="2"/>${i % 3 === 0 ? `<circle cx="${160 + i * 95}" cy="520" r="5" fill="#e6c25a"/>` : ""}`).join("");
    const lbl2 = ["Gouda", "Emmentaler", "Camembert", "Bergkäse"].map((n, i) => `<rect x="${150 + i * 260}" y="546" width="140" height="22" rx="4" fill="#fff"/>${T(220 + i * 260, 563, 15, n, 'text-anchor="middle" fill="#333"')}`).join("");
    return market([800, "Kühlregal"], `<rect x="90" y="180" width="1420" height="520" rx="12" fill="#cfd8dc"/><rect x="110" y="200" width="1380" height="490" fill="#e3f2fd"/>
      ${milk}${lbl}<rect x="110" y="330" width="1380" height="10" fill="#90a4ae"/>${yog}<rect x="110" y="440" width="1380" height="10" fill="#90a4ae"/>${chz}${lbl2}<rect x="110" y="570" width="1380" height="10" fill="#90a4ae"/>
      ${Array.from({ length: 20 }, (_, i) => `<rect x="${130 + i * 68}" y="600" width="56" height="34" rx="4" fill="#fff59d" stroke="#c8a44c" stroke-width="2"/>`).join("")}${T(150, 660, 16, "Butter", 'fill="#555"')}<rect x="110" y="680" width="1380" height="14" fill="#90a4ae"/>
      <g fill="#fff" opacity=".35"><path d="M110,200 L260,200 L110,420Z"/><path d="M700,200 L780,200 L560,690 L480,690Z"/></g>`);
  };
  const pfand = () => {
    const bot = (x, y, c) => `<rect x="${x}" y="${y}" width="22" height="60" rx="7" fill="${c}" opacity=".9"/><rect x="${x + 6}" y="${y - 18}" width="10" height="20" fill="${c}"/><rect x="${x + 5}" y="${y - 22}" width="12" height="6" fill="#1e88e5"/>`;
    const shelf = [250, 400, 550].map((y, r) => `<rect x="60" y="${y + 64}" width="760" height="12" fill="#8d8d8d"/>${Array.from({ length: 22 }, (_, i) => bot(80 + i * 33, y, ["#81d4fa", "#a5d6a7", "#ffe082", "#81d4fa"][(i + r) % 4])).join("")}`).join("");
    const crates = [[70, 620], [240, 620], [70, 540], [410, 620]].map(([x, y]) => `<rect x="${x}" y="${y}" width="150" height="80" rx="6" fill="#1e5fa8"/>${[0, 1, 2, 3].map(i => `<rect x="${x + 12 + i * 34}" y="${y - 26}" width="18" height="34" rx="6" fill="#b3e5fc"/>`).join("")}<rect x="${x + 50}" y="${y + 20}" width="50" height="16" rx="8" fill="#16487f"/>`).join("");
    return market([440, "Getränke"], `${shelf}${crates}
      <g><rect x="1150" y="220" width="290" height="480" rx="16" fill="#cfd8dc" stroke="#90a4ae" stroke-width="5"/><rect x="1150" y="220" width="290" height="70" rx="16" fill="#2e8b57"/>${T(1295, 268, 32, "LEERGUT", 'text-anchor="middle" fill="#fff"')}
        <circle cx="1295" cy="400" r="62" fill="#37474f"/><circle cx="1295" cy="400" r="40" fill="#111"/><circle cx="1295" cy="400" r="62" fill="none" stroke="#4caf50" stroke-width="6" class="ring"/>
        <rect x="1190" y="500" width="210" height="70" rx="8" fill="#263238"/><rect x="1200" y="510" width="190" height="50" rx="4" fill="#b2ff59"/>${T(1295, 545, 28, "+ 0,25 €", 'text-anchor="middle" fill="#263238"')}
        <rect x="1250" y="600" width="90" height="10" rx="4" fill="#333"/><rect x="1360" y="590" width="40" height="30" rx="8" fill="#43a047"/></g>
      <g class="bottle">${bot(0, 0, "#81d4fa")}</g>${T(1460, 180, 22, "Pfand: 0,25 €", 'fill="#2e8b57"')}`);
  };
  const checkout = () => market([1200, "Kasse 3"], `
      ${Array.from({ length: 3 }, (_, r) => `<rect x="80" y="${280 + r * 110}" width="420" height="10" fill="#8d8d8d"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${92 + i * 40}" y="${236 + r * 110}" width="30" height="44" rx="4" fill="${["#e53935", "#fdd835", "#8e24aa", "#43a047", "#1e88e5"][(i + r) % 5]}"/>`).join("")}`).join("")}
      ${T(110, 230, 20, "Süßigkeiten", 'fill="#555"')}<rect x="720" y="180" width="160" height="110" rx="10" fill="#fff" stroke="#ddd" stroke-width="3"/>${T(800, 230, 22, "PAYBACK", 'text-anchor="middle" fill="#1565c0"')}${T(800, 262, 16, "Punkte sammeln!", 'text-anchor="middle" fill="#555"')}`);
  const checkoutFg = () => `<rect x="120" y="610" width="760" height="60" rx="6" fill="#455a64"/><rect x="130" y="618" width="740" height="40" rx="4" fill="#263238"/>
      <g class="beltlines">${Array.from({ length: 19 }, (_, i) => `<line x1="${140 + i * 40}" y1="620" x2="${140 + i * 40}" y2="656" stroke="#37474f" stroke-width="4"/>`).join("")}</g>
      <rect x="120" y="670" width="760" height="190" fill="#b0bec5"/><rect x="880" y="580" width="300" height="280" fill="#cfd8dc" stroke="#90a4ae" stroke-width="4"/><rect x="900" y="590" width="120" height="30" rx="4" fill="#90caf9" opacity=".8"/>
      <g class="beep"><rect x="900" y="590" width="120" height="30" rx="4" fill="#ff5252" opacity=".85"/>${T(960, 560, 36, "Piep!", 'text-anchor="middle" fill="#ff1744"')}</g>
      <rect x="1060" y="470" width="110" height="80" rx="8" fill="#263238"/><rect x="1068" y="478" width="94" height="56" rx="4" fill="#4dd0e1"/><g class="price">${T(1115, 516, 22, "32,40 €", 'text-anchor="middle" fill="#0d1b2a"')}</g><rect x="1108" y="550" width="14" height="32" fill="#455a64"/>
      <rect x="1180" y="640" width="360" height="40" rx="6" fill="#90a4ae"/><rect x="1180" y="680" width="360" height="180" fill="#b0bec5"/>
      <g class="bitems"><circle cx="200" cy="604" r="15" fill="#e53935"/><circle cx="226" cy="604" r="15" fill="#e53935"/><rect x="250" y="566" width="34" height="52" rx="4" fill="#fff" stroke="#90a4ae" stroke-width="3"/><rect x="250" y="584" width="34" height="12" fill="#42a5f5"/><path d="M296,618 l46,0 l-6,-28 l-40,10Z" fill="#ffca28"/><rect x="350" y="586" width="50" height="32" rx="4" fill="#fff" stroke="#1e88e5" stroke-width="3"/><path d="M410,618 Q430,578 480,586 Q510,592 506,618Z" fill="#d7a35a"/><rect x="520" y="582" width="30" height="36" rx="4" fill="#f5f0e1" stroke="#8d6e63" stroke-width="3"/></g>
      <g class="pile"><circle cx="1260" cy="626" r="15" fill="#e53935"/><rect x="1280" y="584" width="34" height="52" rx="4" fill="#fff" stroke="#90a4ae" stroke-width="3" transform="rotate(20 1297 610)"/><path d="M1310,640 l46,0 l-6,-28 l-40,10Z" fill="#ffca28"/><rect x="1330" y="600" width="50" height="32" rx="4" fill="#fff" stroke="#1e88e5" stroke-width="3" transform="rotate(-12 1355 616)"/><path d="M1376,640 Q1396,600 1446,608 Q1476,614 1472,640Z" fill="#d7a35a"/><circle cx="1236" cy="630" r="14" fill="#e53935"/><rect x="1420" y="590" width="30" height="36" rx="4" fill="#f5f0e1" stroke="#8d6e63" stroke-width="3" transform="rotate(30 1435 608)"/></g>
      <g class="bag"><path d="M1440,640 L1450,520 L1530,520 L1540,640Z" fill="#fff" stroke="#bbb" stroke-width="3"/><path d="M1464,520 q26,-40 52,0" stroke="#bbb" stroke-width="5" fill="none"/>${T(1490, 590, 16, "0,20 €", 'text-anchor="middle" fill="#2e8b57"')}</g>`;
  const room = () => `<rect width="1600" height="900" fill="#e4dcf0"/><rect y="700" width="1600" height="200" fill="#9b7a5f"/><rect y="690" width="1600" height="14" fill="#7d604a"/>
      <rect x="200" y="130" width="300" height="280" fill="#1d2a5a"/><circle cx="420" cy="200" r="28" fill="#fff4c4"/><circle cx="432" cy="192" r="26" fill="#1d2a5a"/><rect x="190" y="120" width="320" height="300" fill="none" stroke="#fff" stroke-width="16"/><line x1="350" y1="130" x2="350" y2="410" stroke="#fff" stroke-width="8"/>
      <rect x="640" y="180" width="200" height="140" fill="#fff" stroke="#bbb" stroke-width="6"/><path d="M660,300 L720,230 L760,270 L790,240 L830,300Z" fill="#4fc3f7"/><circle cx="800" cy="215" r="16" fill="#ffca28"/>${T(670, 345, 18, "İzmir ❤", 'fill="#7b4f9d"')}
      <rect x="980" y="560" width="480" height="24" rx="6" fill="#8d6e63"/><rect x="1000" y="584" width="20" height="280" fill="#6d4c41"/><rect x="1420" y="584" width="20" height="280" fill="#6d4c41"/>
      <path d="M1360,560 L1360,420 L1300,400" stroke="#555" stroke-width="8" fill="none"/><path d="M1260,420 L1340,380 L1350,420Z" fill="#ffca28"/><circle cx="1300" cy="470" r="150" fill="#ffe082" opacity=".22"/>
      <rect x="1080" y="536" width="160" height="26" rx="3" fill="#d6337a"/><rect x="1086" y="530" width="150" height="8" fill="#fff"/>`;

  const SCENES = {
    kueche: { t: "Freitagabend", st: "In der WG-Küche", bg: () => kitchen(false), fg: () => kitchenFg(false), cast: { elif: [460, "r"], jonas: [700, "l"], marta: [950, "l"] } },
    obst: { t: "Samstagmorgen", st: "Im Supermarkt: Obst und Gemüse", bg: produce, fg: () => "", cast: { elif: [-200, "r"], jonas: [-420, "r"], wagen: [-250, "r"], mit: [1420, "l"] } },
    kuehl: { t: "Das Kühlregal", st: "Milch, Käse und die Qual der Wahl", bg: fridgeShelf, fg: () => "", cast: { elif: [-200, "r"], jonas: [-430, "r"], wagen: [-260, "r"] } },
    pfand: { t: "Die Getränke", st: "Was ist ein Pfandautomat?", bg: pfand, fg: () => "", cast: { elif: [500, "r"], jonas: [300, "r"], wagen: [700, "r"], frau: [1060, "r"] } },
    kasse: { t: "An der Kasse", st: "Schnell, schnell!", bg: checkout, fg: checkoutFg, cast: { kasse: [1000, "l", "b"], jonas: [420, "r"], elif: [620, "r"], mann: [140, "r"], wagen: [-260, "r"] } },
    sonntag: { t: "Sonntag", st: "Menemen für alle", bg: () => kitchen(true), fg: () => kitchenFg(true), cast: { elif: [1240, "l"], jonas: [-250, "r"], marta: [1800, "l"], huber: [1800, "l", "b"], bello: [1900, "l", "b"] } },
    tagebuch: { t: "Am Abend", st: "Elifs Tagebuch", bg: room, fg: () => "", cast: { elif: [760, "r"] } }
  };

  // ---------- Senaryo ----------
  // s: sahne, w: konuşan, p: hareketler {kişi:[x,yön]}, fx: sahne efekti, fill: alışveriş arabası, m: yüz ifadesi
  const L = (s, w, de, en, o = {}) => Object.assign({ s, w, de, en }, o);
  const VIDEOS = {
    3: [
      L("kueche", "narr", "Es ist Freitagabend. Elif, Jonas und Marta sitzen in der Küche.", "It is Friday evening. Elif, Jonas and Marta are sitting in the kitchen."),
      L("kueche", "narr", "Der Kühlschrank ist fast leer.", "The fridge is almost empty.", { p: { marta: [330, "l"] }, fx: "fridge" }),
      L("kueche", "marta", "Wir brauchen alles!", "We need everything!", { m: "sad" }),
      L("kueche", "jonas", "Morgen kaufen wir ein. Wer kommt mit?", "Tomorrow we'll go shopping. Who's coming along?", { p: { marta: [950, "l"] }, unfx: "fridge" }),
      L("kueche", "elif", "Ich! Ich kenne den Supermarkt noch nicht.", "Me! I don't know the supermarket yet.", { m: "laugh" }),
      L("kueche", "narr", "Marta muss morgen arbeiten. Also gehen Elif und Jonas zusammen.", "Marta has to work tomorrow. So Elif and Jonas are going together."),
      L("kueche", "jonas", "Okay, wir schreiben eine Einkaufsliste. Was brauchen wir?", "Okay, let's write a shopping list. What do we need?", { fx: "list" }),
      L("kueche", "elif", "Wir brauchen Milch und Brot. Und Eier!", "We need milk and bread. And eggs!"),
      L("kueche", "jonas", "Ich brauche einen Joghurt und einen Käse. Haben wir noch Kaffee?", "I need a yoghurt and a cheese. Do we still have coffee?"),
      L("kueche", "elif", "Nein, wir haben keinen Kaffee mehr.", "No, we don't have any coffee left.", { p: { elif: [1200, "r"] }, fx: "cup" }),
      L("kueche", "jonas", "Oh nein! Ohne Kaffee lebe ich nicht!", "Oh no! I can't live without coffee!", { m: "sad" }),
      L("kueche", "elif", "Am Sonntag koche ich ein türkisches Essen für euch.", "On Sunday I'll cook a Turkish meal for you.", { p: { elif: [460, "r"] }, unfx: "cup" }),
      L("kueche", "jonas", "Wirklich? Was kochst du?", "Really? What are you going to cook?"),
      L("kueche", "elif", "Menemen. Das ist ein Gericht mit Eiern, Tomaten und Paprika.", "Menemen. It's a dish with eggs, tomatoes and peppers."),
      L("kueche", "jonas", "Super! Dann schreiben wir auch Tomaten und Paprika auf die Liste.", "Great! Then we'll put tomatoes and peppers on the list too.", { m: "laugh" }),

      L("obst", "narr", "Am Samstagmorgen gehen Elif und Jonas zum Supermarkt.", "On Saturday morning, Elif and Jonas go to the supermarket.", { p: { elif: [420, "r"], jonas: [700, "r"], wagen: [880, "r"] } }),
      L("obst", "narr", "Zuerst kommt das Obst und Gemüse. Elif nimmt eine Tüte und legt die Tomaten hinein.", "First comes the fruit and vegetables. Elif takes a bag and puts the tomatoes in.", { p: { jonas: [640, "l"] } }),
      L("obst", "elif", "Wie viel ist ein Kilo?", "How much is a kilo?", { p: { elif: [300, "r"] } }),
      L("obst", "jonas", "Dort ist eine Waage.", "There's a scale over there.", { p: { jonas: [640, "r"] } }),
      L("obst", "narr", "Eintausendzweihundert Gramm.", "One thousand two hundred grams.", { p: { elif: [860, "r"] }, fx: "scale" }),
      L("obst", "elif", "Ein bisschen zu viel. Egal!", "A little too much. Never mind!", { m: "laugh" }),
      L("obst", "jonas", "Eine rote, eine gelbe und eine grüne Paprika. Wie eine Ampel!", "A red, a yellow and a green pepper. Like a traffic light!", { p: { jonas: [520, "r"], wagen: [700, "r"] }, fill: 1, unfx: "scale", m: "laugh" }),
      L("obst", "elif", "Entschuldigung, wo finde ich die Zwiebeln?", "Excuse me, where can I find the onions?", { p: { elif: [1200, "r"] } }),
      L("obst", "mit", "Die Zwiebeln sind dort hinten, neben den Kartoffeln.", "The onions are back there, next to the potatoes."),
      L("obst", "elif", "Danke schön!", "Thank you very much!", { m: "laugh" }),
      L("obst", "mit", "Bitte schön!", "You're welcome!", { m: "laugh" }),

      L("kuehl", "narr", "Jetzt gehen sie zum Kühlregal. Es gibt so viele Sorten!", "Now they go to the chilled shelf. There are so many kinds!", { p: { elif: [560, "r"], jonas: [880, "l"], wagen: [1110, "r"] }, fill: 1 }),
      L("kuehl", "elif", "Vollmilch, fettarme Milch, Hafermilch, Sojamilch … Welche Milch nehmen wir?", "Whole milk, low-fat milk, oat milk, soya milk … Which milk shall we take?", { p: { elif: [400, "l"] }, m: "sad" }),
      L("kuehl", "jonas", "Marta trinkt nur Hafermilch. Ich nehme normale Milch.", "Marta only drinks oat milk. I take normal milk."),
      L("kuehl", "elif", "Okay, dann nehmen wir eine Hafermilch und eine Vollmilch.", "Okay, then let's take one oat milk and one whole milk.", { p: { elif: [560, "r"] }, fill: 2 }),
      L("kuehl", "jonas", "In Deutschland gibt es hundert Käsesorten.", "In Germany there are a hundred types of cheese."),
      L("kuehl", "elif", "Und keinen Weißkäse.", "And no white cheese.", { m: "sad" }),
      L("kuehl", "elif", "Da! Den nehme ich!", "There! I'll take that one!", { p: { elif: [1000, "r"], jonas: [700, "r"] }, fx: "feta", m: "laugh" }),
      L("kuehl", "jonas", "Brauchst du auch einen Joghurt?", "Do you need a yoghurt too?", { unfx: "feta" }),
      L("kuehl", "elif", "Ja, ich nehme einen Naturjoghurt. Den esse ich mit Honig.", "Yes, I'll take a plain yoghurt. I eat it with honey.", { p: { elif: [900, "l"] } }),
      L("kuehl", "jonas", "Honig steht nicht auf der Liste.", "Honey isn't on the list."),
      L("kuehl", "elif", "Jetzt schon!", "It is now!", { m: "laugh" }),

      L("pfand", "narr", "Zum Schluss kommen die Getränke. Jonas nimmt einen Kasten Wasser.", "Finally come the drinks. Jonas takes a crate of water.", { fill: 3 }),
      L("pfand", "elif", "Warum kaufst du Wasser? Das Wasser aus dem Hahn ist doch gut.", "Why are you buying water? The tap water is good, isn't it?", { p: { elif: [500, "l"] } }),
      L("pfand", "jonas", "Ja, aber ich trinke gern Sprudelwasser.", "Yes, but I like drinking sparkling water.", { m: "laugh" }),
      L("pfand", "narr", "Eine Frau steckt leere Flaschen in einen großen Automaten.", "A woman is putting empty bottles into a big machine.", { fx: "bottle" }),
      L("pfand", "elif", "Was ist das?", "What's that?", { p: { elif: [860, "r"] } }),
      L("pfand", "jonas", "Das ist der Pfandautomat. Für eine Plastikflasche zahlst du fünfundzwanzig Cent extra.", "That's the deposit machine. For a plastic bottle you pay twenty-five cents extra.", { p: { jonas: [620, "r"], wagen: [380, "r"] } }),
      L("pfand", "jonas", "Bringst du die Flasche zurück, bekommst du das Geld wieder.", "If you bring the bottle back, you get the money back."),
      L("pfand", "elif", "Das ist ja praktisch!", "That's really practical!", { p: { elif: [860, "l"] }, m: "laugh" }),
      L("pfand", "jonas", "Ja. Und gut für die Umwelt.", "Yes. And good for the environment."),

      L("kasse", "narr", "Jetzt ist der Wagen voll. Sie gehen zur Kasse.", "Now the trolley is full. They go to the checkout.", { fill: 3 }),
      L("kasse", "jonas", "Schnell, Elif! Hier ist alles schnell!", "Quick, Elif! Everything is fast here!", { p: { elif: [1300, "l"] }, fx: "belt" }),
      L("kasse", "narr", "Piep, piep, piep!", "Beep, beep, beep!", { fx: "beep" }),
      L("kasse", "elif", "Hilfe!", "Help!", { fx: "pile", unfx: "beep", m: "sad" }),
      L("kasse", "mann", "Keine Sorge. Das passiert allen.", "Don't worry. It happens to everyone.", { m: "laugh" }),
      L("kasse", "kasse", "Das macht zweiunddreißig Euro vierzig. Haben Sie eine Payback-Karte?", "That comes to thirty-two euros forty. Do you have a Payback card?", { fx: "price" }),
      L("kasse", "elif", "Nein, leider nicht.", "No, unfortunately not."),
      L("kasse", "kasse", "Brauchen Sie eine Tüte?", "Do you need a bag?"),
      L("kasse", "elif", "Oh nein! Meine Stofftasche ist zu Hause. Ja, bitte. Eine große Tüte.", "Oh no! My cloth bag is at home. Yes, please. A big bag.", { m: "sad" }),
      L("kasse", "kasse", "Die kostet zwanzig Cent.", "That costs twenty cents.", { fx: "bag" }),
      L("kasse", "jonas", "Ich zahle mit Karte. Wir teilen das später mit der WG-Kasse.", "I'll pay by card. We'll split it later with the WG kitty.", { p: { jonas: [800, "r"] } }),

      L("sonntag", "narr", "Am Sonntag steht Elif in der Küche. Sie kocht Menemen.", "On Sunday, Elif is standing in the kitchen. She's cooking menemen."),
      L("sonntag", "marta", "Mmh! Was ist das?", "Mmm! What's that?", { p: { marta: [960, "l"] }, m: "laugh" }),
      L("sonntag", "elif", "Das ist Menemen. Gleich ist es fertig!", "That's menemen. It'll be ready soon!"),
      L("sonntag", "narr", "Es klingelt. Frau Huber steht vor der Tür.", "The doorbell rings. Mrs Huber is standing at the door.", { fx: "bell", p: { huber: [1490, "l", "b"], bello: [1555, "l", "b"] } }),
      L("sonntag", "huber", "Grüß Gott! Hier riecht es so gut. Was kochen Sie denn?", "Grüß Gott! It smells so good here. What are you cooking?", { p: { elif: [1260, "r"] }, unfx: "bell" }),
      L("sonntag", "elif", "Ein türkisches Frühstück. Möchten Sie mitessen?", "A Turkish breakfast. Would you like to eat with us?", { m: "laugh" }),
      L("sonntag", "huber", "Gern! Aber nur ein bisschen.", "I'd love to! But only a little."),
      L("sonntag", "narr", "Dazu gibt es Brot, Feta, Oliven und türkischen Tee.", "With it there is bread, feta, olives and Turkish tea.", { p: { elif: [480, "r"], marta: [1200, "l"], huber: [1000, "l", "b"], bello: [1440, "l", "b"], jonas: [720, "r"] }, fx: "pan" }),
      L("sonntag", "jonas", "Das ist fantastisch!", "This is fantastic!", { m: "laugh" }),
      L("sonntag", "marta", "Viel besser als mein Müsli.", "Much better than my muesli."),
      L("sonntag", "narr", "Frau Huber nimmt noch ein Stück Brot. Und noch eins.", "Mrs Huber takes another piece of bread. And another one.", { fx: "bread" }),
      L("sonntag", "elif", "Nur ein bisschen, Frau Huber?", "Only a little, Mrs Huber?", { m: "laugh" }),
      L("sonntag", "narr", "Alle lachen.", "Everyone laughs.", { all: "laugh" }),

      L("tagebuch", "elif", "Heute war ein schöner Tag.", "Today was a lovely day.", { diary: 1 }),
      L("tagebuch", "elif", "Ich kenne jetzt den Supermarkt, das Pfand und den Pfandautomaten.", "I now know the supermarket, the deposit and the deposit machine.", { diary: 1 }),
      L("tagebuch", "elif", "An der Kasse muss ich schneller werden.", "At the checkout I have to get faster.", { diary: 1 }),
      L("tagebuch", "elif", "Und nächstes Mal nehme ich meine Tasche mit!", "And next time I'll take my bag with me!", { diary: 1, m: "laugh" })
    ]
  };

  // ---------- Oynatıcı ----------
  let V = null;
  const FX_ALL = ["fridge", "cup", "list", "scale", "feta", "bottle", "belt", "beep", "pile", "price", "bag", "pan", "bell", "bread"];
  const q = s => V.el.querySelector(s);
  const rate = () => A().S().meta.set.rate || .9;
  const PEOPLE = k => k !== "wagen" && k !== "bello";
  function audioMode() {
    if (V.mute) return "silent";
    if (A().tts()) return "claude";
    if ("speechSynthesis" in window && A().voices().length) return "device";
    return "silent";
  }

  // ---------- Karakter sesleri (cihaz sesleri) ----------
  const FEM = /anna|petra|helena|katja|marlene|vicki|amala|seraphina|sandy|shelley|grandma|hedda|elke|louisa|tanja|google deutsch|female|weiblich|frau/i;
  const MALV = /markus|yannick|viktor|martin|daniel|hans|stefan|conrad|klaus|helmut|killian|florian|ralf|bernd|eddy|reed|rocko|grandpa|\bflo\b|\bmale\b|männlich/i;
  const NOVEL = /eddy|reed|rocko|grandpa|grandma|sandy|shelley|\bflo\b/i;
  const gender = v => FEM.test(v.name) ? "f" : MALV.test(v.name) ? "m" : "?";
  const MCH = ["jonas", "mit", "mann"], FCH = ["elif", "marta", "kasse", "huber", "frau"];
  const savedCV = () => { try { return JSON.parse(localStorage.getItem("ak.cv") || "{}"); } catch (e) { return {}; } };
  function cast() {
    const vs = A().voices(), sv = savedCV();
    const vq = v => A().vscore(v) + (NOVEL.test(v.name) ? 45 : 0);
    const sorted = [...vs].sort((a, b) => vq(b) - vq(a));
    const m = sorted.filter(v => gender(v) === "m"), f = sorted.filter(v => gender(v) !== "m");
    const out = {};
    const pick = (k, pool, n) => { const s = sv[k] && vs.find(v => v.name === sv[k]); return s || pool[n % Math.max(1, pool.length)] || sorted[0] || null; };
    MCH.forEach((k, n) => out[k] = pick(k, m.length ? m : f, n));
    const OLD = /grandma/i, fy = f.filter(v => !OLD.test(v.name));
    FCH.forEach((k, n) => out[k] = pick(k, k === "huber" && f.some(v => OLD.test(v.name)) ? f.filter(v => OLD.test(v.name)) : fy.length ? fy : f.length ? f : sorted, n));
    out.narr = pick("narr", f.filter(v => !NOVEL.test(v.name)).concat(sorted), 0);
    out._noMale = !m.length;
    return out;
  }
  function voiceOpt(k, l) {
    const c = CH[k], o = { rate: rate(), cv: c.cv };
    if (audioMode() === "device") {
      const v = (V.cast || (V.cast = cast()))[k];
      if (v) o.vname = v.name;
      const isM = v && gender(v) === "m";
      o.pitch = v && NOVEL.test(v.name) ? 1 : c.male ? (isM ? { jonas: 1, mit: .92, mann: .85 }[k] : .5) : c.pitch;
    } else o.pitch = c.pitch;
    // tonlama: heyecan, hüzün, soru
    if (/!$/.test(l.de.trim()) || l.m === "laugh") { o.pitch *= 1.07; o.rate *= 1.05; }
    if (l.m === "sad") { o.pitch *= .93; o.rate *= .88; }
    if (/\?$/.test(l.de.trim())) o.pitch *= 1.03;
    o.pitch = Math.max(.1, Math.min(2, o.pitch));
    return o;
  }

  // ---------- Hareket ----------
  function tf(g) {
    const s = g._sc || 1, flipSelf = !PEOPLE(g.id.slice(3));
    g.style.transform = `translate(${g._x}px,${GY}px) scale(${flipSelf && g._f === "l" ? -s : s},${s})`;
  }
  function setFace(g, f) {
    g._f = f;
    if (PEOPLE(g.id.slice(3))) g.classList.toggle("fl", f === "l"); else tf(g);
  }
  function place(k, x, face, layer, instant) {
    const g = q("#ch-" + k); if (!g) return 0;
    g._sc = (CH[k] || {}).sc || 1;
    const lay = q(layer === "b" ? "#v-back" : "#v-front");
    if (g.parentNode !== lay) lay.appendChild(g);
    const old = g._x, dist = old === undefined ? 0 : Math.abs(x - old);
    const walking = !instant && dist > 4;
    clearTimeout(g._wt);
    g.classList.remove("hide");
    if (!walking) {
      g.classList.add("jump"); g._x = x; setFace(g, face); tf(g); g.getBoundingClientRect(); g.classList.remove("jump", "walk");
      return 0;
    }
    const dur = Math.max(.8, dist / (k === "bello" ? 340 : 250)) / Math.max(.8, rate() / .9);
    g.style.transitionDuration = dur + "s, .35s";
    setFace(g, x < old ? "l" : "r");
    g._x = x; g.classList.add("walk"); tf(g);
    g._wt = setTimeout(() => { g.classList.remove("walk"); setFace(g, face); }, dur * 1000);
    return dur;
  }
  function applyMoves(l, instant) {
    let d = 0;
    Object.entries(l.p || {}).forEach(([k, [x, f, lay]]) => { const g = q("#ch-" + k); const isBack = g && g.parentNode && g.parentNode.id === "v-back"; d = Math.max(d, place(k, x, f, lay || (isBack ? "b" : "f"), instant)); });
    return d;
  }
  // Konuşana dönsünler; konuşan da en yakın kişiye baksın
  function faceSpeaker(l) {
    if (l.w === "narr") return;
    const sp = q("#ch-" + l.w); if (!sp || sp._x === undefined) return;
    const vis = [...q("#v-chars").querySelectorAll(".ch")].filter(g => !g.classList.contains("hide") && g._x > -100 && g._x < 1700 && PEOPLE(g.id.slice(3)) && !g.classList.contains("walk"));
    const moved = l.p || {};
    vis.forEach(g => { if (g === sp || moved[g.id.slice(3)]) return; if (Math.abs(g._x - sp._x) > 8) setFace(g, sp._x < g._x ? "l" : "r"); });
    if (!moved[l.w]) {
      const others = vis.filter(g => g !== sp).sort((a, b) => Math.abs(a._x - sp._x) - Math.abs(b._x - sp._x));
      if (others[0] && Math.abs(others[0]._x - sp._x) > 8) setFace(sp, others[0]._x < sp._x ? "l" : "r");
    }
  }

  // ---------- Sahne ----------
  function setScene(sid) {
    const sc = SCENES[sid];
    q("#v-bg").innerHTML = sc.bg(); q("#v-fg").innerHTML = sc.fg();
    const stg = q(".vstage"); FX_ALL.forEach(f => stg.classList.remove("fx-" + f));
    for (let n = 1; n <= 3; n++) stg.classList.remove("fill" + n);
    q("#v-chars").querySelectorAll(".ch").forEach(g => { clearTimeout(g._wt); g._x = undefined; g.setAttribute("class", "ch hide" + (g.id === "ch-wagen" ? " cart" : "")); g.style.transitionDuration = ""; });
    Object.entries(sc.cast).forEach(([k, [x, f, l]]) => place(k, x, f, l, true));
    q("#v-diary").hidden = true; q("#v-diary").innerHTML = "";
    V.scene = sid;
    q("#vchips").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.s === sid));
  }
  function applyFx(l) {
    const stg = q(".vstage");
    (l.unfx || "").split(" ").filter(Boolean).forEach(f => stg.classList.remove("fx-" + f));
    (l.fx || "").split(" ").filter(Boolean).forEach(f => stg.classList.add("fx-" + f));
    if (l.fill) for (let n = 1; n <= 3; n++) stg.classList.toggle("fill" + n, n <= l.fill);
  }
  function seek(i) {
    const lines = V.lines; i = Math.max(0, Math.min(lines.length - 1, i));
    const sid = lines[i].s; let st = i; while (st > 0 && lines[st - 1].s === sid) st--;
    setScene(sid);
    for (let j = st; j < i; j++) { applyMoves(lines[j], true); applyFx(lines[j]); if (lines[j].diary) addDiary(lines[j]); }
    V.i = i; V.lineT = null; showLine(null); progress();
  }
  function addDiary(l) { const d = q("#v-diary"); d.hidden = false; const p = document.createElement("p"); p.textContent = l.de; d.appendChild(p); }

  // ---------- Zaman çizelgesi (sardırma) ----------
  function timeline() {
    const r = rate();
    V.d = V.lines.map((l, i) => (900 + 75 * l.de.length) / r + 650 / r + (l.p ? 900 : 0) + (i === 0 || V.lines[i - 1].s !== l.s ? 2300 : 0));
    V.t0 = []; let t = 0; V.d.forEach((d, i) => { V.t0[i] = t; t += d; }); V.total = t;
    const sk = q("#vseek"); sk.max = Math.round(t); sk.step = 100;
    q("#vticks").innerHTML = V.lines.map((l, i) => i > 0 && V.lines[i - 1].s !== l.s ? `<i style="left:${V.t0[i] / t * 100}%"></i>` : "").join("");
  }
  const fmt = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  const lineAt = t => { let i = 0; while (i < V.lines.length - 1 && V.t0[i + 1] <= t) i++; return i; };
  function progress(tms) {
    if (!V || V.drag) return;
    const t = tms !== undefined ? tms : V.t0[V.i];
    q("#vseek").value = t;
    q("#vseek").style.setProperty("--p", (t / V.total * 100) + "%");
    q("#vcount").textContent = fmt(t) + " / " + fmt(V.total);
  }
  function tick() {
    if (!V) return;
    if (V.playing && V.lineT) progress(V.t0[V.i] + Math.min(performance.now() - V.lineT, V.d[V.i] - 80));
    V.raf = requestAnimationFrame(tick);
  }

  // ---------- Konuşma ----------
  const GEST = ["g1", "g2", "g3", "g4"];
  function clearTalk() { q("#v-chars").querySelectorAll(".ch").forEach(g => g.classList.remove("talk", "sad", "laugh", ...GEST)); }
  function subHTML(l) { const c = CH[l.w], e = A().esc; return `<div class="de">${c.name ? `<b style="color:${c.col}">${e(c.name)}:</b> ` : ""}${e(l.de)}</div>` + (V.en ? `<div class="en">${e(l.en)}</div>` : ""); }
  function showLine(l) {
    clearTalk();
    const bub = q("#vbub"), cap = q("#vcap"), sub = q("#vsub");
    bub.hidden = true; cap.hidden = true;
    if (!l) { sub.innerHTML = ""; return; }
    const c = CH[l.w];
    sub.innerHTML = subHTML(l);
    if (l.all) q("#v-chars").querySelectorAll(".ch").forEach(g => g.classList.add("laugh"));
    if (l.w === "narr") { cap.textContent = l.de; cap.hidden = false; return; }
    const g = q("#ch-" + l.w); if (!g) return;
    g.classList.add("talk", GEST[(V.i * 7 + l.de.length) % 4]); if (l.m) g.classList.add(l.m);
    if (l.diary) addDiary(l);
    const x = g._x, top = GY - 430 * (c.sc || 1);
    bub.innerHTML = `<small style="color:${c.col}">${A().esc(c.name)}</small>${A().esc(l.de)}`;
    const left = Math.max(17, Math.min(83, x / 1600 * 100));
    bub.style.left = left + "%"; bub.style.bottom = ((900 - top) / 900 * 100 + 2) + "%";
    bub.style.setProperty("--tail", (50 + (x / 1600 * 100 - left) * 3) + "%");
    bub.style.borderColor = c.col;
    bub.hidden = !!l.diary;
  }
  function speakLine(l, done) {
    const tok = V.tok, r = rate();
    const est = (900 + 75 * l.de.length) / r;
    let fin = false, safety;
    const next = () => { if (fin || tok !== V.tok) return; fin = true; clearTimeout(safety); V.timers.push(setTimeout(() => { if (tok === V.tok) done(); }, 650 / r)); };
    if (audioMode() === "silent") { safety = setTimeout(next, est + 600); V.timers.push(safety); return; }
    safety = setTimeout(next, est * 2.4 + 4000); V.timers.push(safety);
    const o = voiceOpt(l.w, l);
    A().speak(l.de, Object.assign(o, { end: next, fail: () => { V.silentHint = true; hint(); clearTimeout(safety); safety = setTimeout(next, est); V.timers.push(safety); } }));
  }
  function step() {
    if (!V || !V.playing) return;
    const l = V.lines[V.i], tok = V.tok;
    V.lineT = performance.now();
    const go = () => {
      if (tok !== V.tok) return;
      const d = applyMoves(l, false); applyFx(l);
      const talk = () => {
        if (tok !== V.tok) return;
        faceSpeaker(l); showLine(l);
        speakLine(l, () => {
          if (V.i >= V.lines.length - 1) return finish();
          V.i++; step();
        });
      };
      if (d) V.timers.push(setTimeout(talk, d * 1000 + 120)); else talk();
    };
    if (V.scene !== l.s) {
      const cur = q("#vcurtain"); cur.classList.add("on");
      const sc = SCENES[l.s];
      cur.innerHTML = `<div><small>${A().esc(sc.t)}</small>${A().esc(sc.st)}</div>`;
      V.timers.push(setTimeout(() => { if (tok !== V.tok) return; setScene(l.s); }, 500));
      V.timers.push(setTimeout(() => { if (tok !== V.tok) return; cur.classList.remove("on"); go(); }, 2300));
    } else go();
  }
  function finish() {
    V.playing = false; showLine(null); clearTalk(); ctl(); progress(V.total);
    const cur = q("#vcurtain"); cur.classList.add("on");
    cur.innerHTML = `<div><small>Kapitel ${V.id}</small>Ende<div class="row" style="justify-content:center;margin-top:16px;gap:10px"><button class="btn" type="button" id="vagain">Watch again</button><button class="btn ghost" type="button" id="vread">Read the story</button></div></div>`;
    q("#vagain").addEventListener("click", () => { cur.classList.remove("on"); seek(0); play(); });
    q("#vread").addEventListener("click", () => { const id = V.id; stop(); A().toStory(id); });
  }
  function halt() { if (!V) return; V.tok++; V.timers.forEach(clearTimeout); V.timers = []; A().stopSpeak(); }
  function play() {
    if (!V) return; halt(); V.playing = true; q("#vbig").hidden = true;
    const cur = q("#vcurtain"); if (cur.querySelector("#vagain")) { cur.classList.remove("on"); seek(0); }
    hint(); ctl(); step();
  }
  function pause() {
    if (!V) return; halt(); V.playing = false; clearTalk();
    q("#v-chars").querySelectorAll(".walk").forEach(g => { g.classList.remove("walk"); clearTimeout(g._wt); });
    ctl();
  }
  function go(i, keep) {
    const was = keep !== undefined ? keep : V.playing; pause(); q("#vcurtain").classList.remove("on"); q("#vbig").hidden = true;
    seek(i); if (was) play(); else showLine(V.lines[V.i]);
  }
  function hint() {
    const h = q("#vhint"); if (!h) return;
    const mode = audioMode();
    let t = "";
    if (V.mute) t = "Sound is off: the video plays with subtitles only.";
    else if (mode === "silent" && V.playing) t = `Bu cihazda Almanca ses bulunamadı, video sadece altyazıyla oynuyor. <button type="button" class="linkb" id="vhelp">Almanca ses nasıl yüklenir?</button>`;
    else if (mode === "device" && cast()._noMale) t = `Bu cihazda Almanca <b>erkek</b> sesi yok, bu yüzden Jonas ve diğer erkekler kalınlaştırılmış bir kadın sesiyle konuşuyor. ${MALE_HELP}`;
    else if (mode === "claude") t = "Claude önizlemesinde Claude'un kendi sesleri kullanılıyor ve Almancada bu sesler birbirine çok benzeyebiliyor. Her karaktere ayrı erkek ve kadın sesi için videoyu asıl sitede aç.";
    h.hidden = !t; h.innerHTML = t;
    const b = q("#vhelp"); b && b.addEventListener("click", () => A().voiceHelp());
  }
  const MALE_HELP = "Mac'te eklemek için: Sistem Ayarları → Erişilebilirlik → Sesli İçerik → Sistem sesi yanındaki ⓘ → Sesleri Yönet → <b>Almanca</b> → <b>Markus</b>, <b>Yannick</b> veya <b>Viktor</b>'u indir (varsa Premium/Gelişmiş sürümünü). iPhone'da: Ayarlar → Erişilebilirlik → Sesli İçerik → Sesler → Almanca. Sonra tarayıcıyı tamamen kapatıp yeniden aç.";
  function ctl() {
    q("#vplay").innerHTML = V.playing ? A().ICON.pause : A().ICON.play;
    q("#vplay").setAttribute("aria-label", V.playing ? "Pause" : "Play");
  }
  // ---------- Ses seçme paneli ----------
  function voicePanel() {
    const box = q("#vvlist"), mode = audioMode();
    if (mode !== "device") { box.innerHTML = `<p class="muted" style="margin:6px 0">${mode === "claude" ? "Claude önizlemesinde ses seçilemiyor. Asıl sitede (cihazının sesleriyle) her karakter için ses seçebilirsin." : "Bu cihazda Almanca ses yok."}</p>`; return; }
    V.cast = cast(); const vs = A().voices(), sv = savedCV(), e = A().esc;
    const ks = ["narr", ...FCH, ...MCH];
    box.innerHTML = ks.map(k => { const c = CH[k], cur = V.cast[k];
      return `<div class="vvrow"><span style="color:${c.col}">${e(c.name || "Anlatıcı")}${c.male ? " ♂" : k === "narr" ? "" : " ♀"}</span>
        <select data-k="${k}" aria-label="${e(c.name || "Anlatıcı")} sesi"><option value="">Otomatik${cur ? " (" + e(cur.name) + ")" : ""}</option>${vs.map(v => `<option value="${e(v.name)}" ${sv[k] === v.name ? "selected" : ""}>${e(v.name)}${gender(v) === "m" ? " ♂" : gender(v) === "f" ? " ♀" : ""}</option>`).join("")}</select>
        <button class="icon" type="button" data-t="${k}" aria-label="Dene">${A().ICON.spk}</button></div>`; }).join("")
      + (V.cast._noMale ? `<p class="muted" style="margin:8px 0 0">${MALE_HELP}</p>` : "");
    box.querySelectorAll("select").forEach(sel => sel.addEventListener("change", () => { const o = savedCV(); if (sel.value) o[sel.dataset.k] = sel.value; else delete o[sel.dataset.k]; localStorage.setItem("ak.cv", JSON.stringify(o)); V.cast = null; voicePanel(); }));
    const SAMPLE = { narr: "Es ist Freitagabend.", elif: "Ich kenne den Supermarkt noch nicht.", marta: "Wir brauchen alles!", kasse: "Brauchen Sie eine Tüte?", huber: "Grüß Gott! Hier riecht es so gut.", frau: "Guten Morgen!", jonas: "Ohne Kaffee lebe ich nicht!", mit: "Die Zwiebeln sind dort hinten.", mann: "Keine Sorge. Das passiert allen." };
    box.querySelectorAll("[data-t]").forEach(b => b.addEventListener("click", () => { pause(); const k = b.dataset.t; A().speak(SAMPLE[k], voiceOpt(k, { de: SAMPLE[k] })); }));
  }
  function mount(el, id) {
    stop();
    const lines = VIDEOS[id];
    V = { id, lines, i: 0, playing: false, tok: 0, timers: [], el, en: false, mute: false, scene: null };
    const order = [...new Set(lines.map(l => l.s))];
    const chars = [...new Set(order.flatMap(s => Object.keys(SCENES[s].cast)))];
    const e = A().esc, I = A().ICON;
    el.innerHTML = `<div class="vwrap" id="vwrap">
      <div class="vstage" id="vstage">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g id="v-bg"></g><g id="v-chars"><g id="v-back">${chars.map(k => k === "wagen" ? cart : k === "bello" ? dog : fig(k)).join("")}</g><g id="v-fg"></g><g id="v-front"></g></g></svg>
        <div class="vcap" id="vcap" hidden></div><div class="vbub" id="vbub" hidden></div><div class="vdiary" id="v-diary" hidden></div>
        <div class="vcurtain" id="vcurtain"></div>
        <button class="vbig" id="vbig" type="button" aria-label="Play">${I.play}<span>Kapitel ${id} · ${e((STORIES.find(s => s.id === id) || {}).title || "")}</span></button>
      </div>
      <div class="vseekw"><input type="range" class="vseek" id="vseek" min="0" value="0" aria-label="Seek"><div class="vticks" id="vticks"></div><output class="vtip" id="vtip" hidden></output></div>
      <div class="vsub" id="vsub" aria-live="polite"></div>
      <div class="vctl">
        <button class="icon" id="vprev" type="button" aria-label="Previous line">${I.prev}</button>
        <button class="icon" id="vplay" type="button" aria-label="Play">${I.play}</button>
        <button class="icon" id="vnext" type="button" aria-label="Next line">${I.next}</button>
        <span class="muted" id="vcount" style="font-size:13px;min-width:78px;font-variant-numeric:tabular-nums"></span>
        <div class="chips" id="vrates">${[[0.65, "Slow"], [0.85, "Medium"], [1, "Normal"]].map(([r, n]) => `<button class="chip" type="button" data-r="${r}" aria-pressed="${Math.abs(rate() - r) < .08}">${n}</button>`).join("")}</div>
        <label class="row" style="gap:6px;font-size:14px"><input type="checkbox" id="ven" style="width:20px;height:20px"> English</label>
        <label class="row" style="gap:6px;font-size:14px"><input type="checkbox" id="vmute" style="width:20px;height:20px"> Mute</label>
        <button class="icon" id="vfs" type="button" aria-label="Full screen" style="margin-left:auto"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
      </div>
      <div class="chips vchips" id="vchips">${order.map((s, n) => `<button class="chip" type="button" data-s="${s}">${n + 1}. ${e(SCENES[s].st.split(":")[0])}</button>`).join("")}</div>
      <p class="vhint" id="vhint" hidden></p>
      <details class="vvoices" id="vvoices"><summary>Karakter sesleri</summary><div id="vvlist"></div></details>
    </div>`;
    timeline(); seek(0); showLine(null); hint();
    V.raf = requestAnimationFrame(tick);
    q("#vbig").addEventListener("click", play);
    q("#vplay").addEventListener("click", () => V.playing ? pause() : play());
    q("#vprev").addEventListener("click", () => go(V.i - 1));
    q("#vnext").addEventListener("click", () => go(V.i + 1));
    // Sardırma: sürüklerken önizleme, bırakınca o ana git
    const sk = q("#vseek"), tip = q("#vtip");
    const preview = () => {
      const t = +sk.value, i = lineAt(t), l = V.lines[i];
      V.drag = true; sk.style.setProperty("--p", (t / V.total * 100) + "%");
      q("#vcount").textContent = fmt(t) + " / " + fmt(V.total);
      tip.hidden = false; tip.style.left = (t / V.total * 100) + "%";
      tip.textContent = fmt(t) + " · " + SCENES[l.s].st.split(":")[0];
      q("#vsub").innerHTML = subHTML(l);
    };
    const commit = () => { if (!V.drag) return; V.drag = false; tip.hidden = true; const t = +sk.value, i = lineAt(t); go(i, V.playing || V.wasPlaying); V.wasPlaying = false; };
    sk.addEventListener("pointerdown", () => { V.wasPlaying = V.playing; });
    sk.addEventListener("input", preview);
    sk.addEventListener("change", commit);
    sk.addEventListener("pointerup", () => setTimeout(commit, 0));
    sk.addEventListener("keyup", commit);
    q("#vchips").querySelectorAll("button").forEach(b => b.addEventListener("click", () => go(V.lines.findIndex(l => l.s === b.dataset.s), true)));
    q("#vrates").querySelectorAll("button").forEach(b => b.addEventListener("click", () => { A().setRate(+b.dataset.r); q("#vrates").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); timeline(); progress(); }));
    q("#ven").addEventListener("change", ev => { V.en = ev.target.checked; if (q("#vsub").textContent) q("#vsub").innerHTML = subHTML(V.lines[V.i]); });
    q("#vmute").addEventListener("change", ev => { V.mute = ev.target.checked; if (V.mute) A().stopSpeak(); hint(); if (V.playing) { pause(); play(); } });
    q("#vvoices").addEventListener("toggle", () => { if (q("#vvoices").open) voicePanel(); });
    q("#vfs").addEventListener("click", () => {
      const w = q("#vwrap");
      if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else if (w.requestFullscreen) w.requestFullscreen().catch(() => w.classList.toggle("vfull"));
      else if (w.webkitRequestFullscreen) w.webkitRequestFullscreen(); else w.classList.toggle("vfull");
    });
    q("#vstage").addEventListener("click", ev => { if (ev.target.closest("button")) return; if (!q("#vbig").hidden) return; V.playing ? pause() : play(); });
  }
  function stop() { if (!V) return; halt(); cancelAnimationFrame(V.raf); V = null; }
  return { has: id => !!VIDEOS[id], mount, stop, _lines: VIDEOS };
})();
