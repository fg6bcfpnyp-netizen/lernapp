/* Englisch Unit 1 – Grammatik, Gegenteile, Lesen, Hören und Schreiben (Aufgaben-Erzeuger im Stil von mathe.js,
   ohne Bildschirm-Code, deshalb auch in Node testbar: node englisch-test.js).
   Stoff der Englischarbeit am 2. Dezember 2026 laut SEB („Englisch Arbeit/Scan_20261128-SEB.jpg“),
   Inhalte wie im Lernheft („Englisch Arbeit/Lernheft-Englisch.pdf“, 28. November 2026).
   Jede Fertigkeit hat Stufen von leicht nach schwer; die Aufgaben werden jedes Mal neu zusammengesetzt.
   Alle Namen in Sätzen, Lese- und Hörtexten sind erfunden. */
(function (G) {
"use strict";

/* ---------- Helfer ---------- */
const wahl = a => a[Math.floor(Math.random() * a.length)];
function mische(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const nimm = (a, n) => mische(a).slice(0, n);
const gross = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- Regeln (wie im Lernheft) ---------- */
const BE = { I: "am", you: "are", he: "is", she: "is", it: "is", we: "are", they: "are" };
const KURZ = { I: "I'm", you: "you're", he: "he's", she: "she's", it: "it's", we: "we're", they: "they're" };
const NEG = { am: "'m not", is: "isn't", are: "aren't" };
const POSS = { I: "my", you: "your", he: "his", she: "her", it: "its", we: "our", they: "their" };
const HAVE = p => ["he", "she", "it"].includes(p) ? "has" : "have";
const PRONOMEN = ["I", "you", "he", "she", "it", "we", "they"];
const VOKAL_AUSNAHMEN = { uniform: false, useful: false, university: false, european: false, one: false, hour: true, honest: true };
function aAn(wort) { const w = String(wort).trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z']/g, ""); return (w in VOKAL_AUSNAHMEN ? VOKAL_AUSNAHMEN[w] : /^[aeiou]/.test(w)) ? "an" : "a"; }
function kurzantwort(p, ja) { const f = BE[p]; return ja ? "Yes, " + p + " " + f + "." : p === "I" ? "No, I'm not." : "No, " + p + " " + NEG[f] + "."; }
function kurzantwortAlt(p, ja) { // weitere richtige Kurzantworten (No, she's not.)
  if (ja || p === "I") return [];
  return ["No, " + KURZ[p] + " not."];
}

/* ---------- Prüfen ---------- */
const APO = /[’´`‘]/g;
const glatt = s => String(s === null || s === undefined ? "" : s).replace(APO, "'").replace(/\s+/g, " ").trim();
const locker = s => glatt(s).toLowerCase().replace(/[.,!?;:]/g, " ").replace(/\s+/g, " ").trim();
const ohneApo = s => locker(s).replace(/'/g, "");
function schreibHinweise(e, soll) { // was beim „streng“-Vergleich noch fehlt
  const a = glatt(e), b = glatt(soll), out = [];
  if (a.charAt(0) !== b.charAt(0) && a.charAt(0).toLowerCase() === b.charAt(0).toLowerCase()) out.push("Großbuchstabe am Satzanfang");
  if (/[.!?]$/.test(b) && !/[.!?]$/.test(a)) out.push(b.slice(-1) === "?" ? "Fragezeichen am Ende" : "Punkt am Ende");
  if ((b.match(/'/g) || []).length > (a.match(/'/g) || []).length) out.push("Apostroph (zum Beispiel I'm, it's, isn't)");
  const wa = a.replace(/[.!?,]/g, "").split(" "), wb = b.replace(/[.!?,]/g, "").split(" ");
  const namen = wb.filter((w, i) => i > 0 && /^[A-Z]/.test(w) && !wa.includes(w));
  if (namen.length) out.push("großgeschrieben: " + namen.join(", "));
  return out;
}
function pruefe(T, e) {
  const E = T.eingabe;
  if (E.typ === "wahl") {
    if (typeof e !== "number") return { erg: "leer" };
    return e === T.loesung ? { erg: "ok" } : { erg: "no", text: T.diagnose ? T.diagnose(E.optionen[e]) : null };
  }
  if (E.typ === "reihe") {
    if (!Array.isArray(e) || e.length !== E.optionen.length) return { erg: "leer" };
    const ist = e.map(i => E.optionen[i]).join(" ").toLowerCase(), soll = T.loesungWorte.join(" ").toLowerCase();
    if (ist === soll) return { erg: "ok" };
    return { erg: "no", text: "Richtig ist: " + T.loesungText };
  }
  if (E.typ === "text") {
    const roh = glatt(e);
    if (!roh) return { erg: "leer" };
    const alle = T.loesung;
    if (T.streng) {
      if (alle.some(x => glatt(x) === roh)) return { erg: "ok" };
      if (alle.some(x => locker(x) === locker(roh) || ohneApo(x) === ohneApo(roh))) {
        const h = schreibHinweise(roh, alle[0]);
        return { erg: "no", knapp: true, text: "Fast! Die Wörter stimmen. Achte noch auf: " + (h.length ? h.join(" · ") : "Groß- und Kleinschreibung, Punkt und Apostroph") + "." };
      }
      return { erg: "no", text: T.diagnose ? T.diagnose(roh) : null };
    }
    if (alle.some(x => locker(x) === locker(roh))) return { erg: "ok" };
    if (T.schluessel && T.schluessel.some(gruppe => gruppe.every(k => (" " + locker(roh) + " ").includes(" " + k + " ") || locker(roh).includes(k)))) return { erg: "ok" };
    if (T.fast) { const f = T.fast.find(x => locker(x[0]) === locker(roh)); if (f) return { erg: "fast", text: f[1] }; }
    if (alle.some(x => ohneApo(x) === ohneApo(roh))) return { erg: "no", knapp: true, text: "So knapp! Es fehlt nur der Apostroph: " + alle[0] };
    return { erg: "no", text: T.diagnose ? T.diagnose(roh) : null };
  }
  return { erg: "leer" };
}

/* ---------- Bausteine (wie in mathe.js) ---------- */
function einsetzen(frage, wert) { // Lösungstext: Lücke füllen; sonst Frage und Antwort zusammen zeigen („Lucy lives in London. → wrong“)
  if (!frage) return wert;
  if (frage.includes("■")) return frage.replace("■", wert);
  return /:$/.test(frage) ? frage + " " + wert : frage + " → " + wert;
}
function tText(frage, loesung, x) {
  const acc = [].concat(loesung);
  return Object.assign({ frage, eingabe: { typ: "text" }, loesung: acc, loesungText: einsetzen(frage, acc[0]) }, x || {});
}
function tWahl(frage, richtig, falsche, x) {
  const opts = mische([richtig].concat(falsche.filter((f, i, a) => f !== richtig && a.indexOf(f) === i)));
  return Object.assign({ frage, eingabe: { typ: "wahl", optionen: opts }, loesung: opts.indexOf(richtig), loesungText: einsetzen(frage, richtig) }, x || {});
}
function tFest(frage, optionen, richtig, x) {
  return Object.assign({ frage, eingabe: { typ: "wahl", optionen }, loesung: richtig, loesungText: einsetzen(frage, optionen[richtig]) }, x || {});
}
function tReihe(frage, satz, x) {
  const worte = satz.replace(/[.?!]$/, "").split(" ");
  let misch = mische(worte); for (let k = 0; k < 8 && misch.join(" ") === worte.join(" "); k++) misch = mische(worte);
  const zeigen = misch.map(w => w === "I" || w === "I'm" || NAMEN.has(w) ? w : w.toLowerCase());
  return Object.assign({ frage, eingabe: { typ: "reihe", optionen: zeigen, trenner: " ", hinweis: "Tippe die Wörter der Reihe nach an." },
    loesung: null, loesungWorte: worte, loesungText: satz }, x || {});
}
function aufg(o) { return Object.assign({ teile: [], weg: [], tipp: "", bild: null, vorlage: null, schritte: null }, o); }
function schritte(intro, teile, bild) { return { intro, teile, bild: bild || null }; }
const NAMEN = new Set(["Emily", "Ben", "Max", "Grace", "Lucy", "Ruby", "Tom", "Amy", "Kate", "Mia", "Leeds", "England", "Ireland", "Germany", "Brighton",
  "Mr", "Brown", "Park", "School", "Hill", "Road", "Street", "London", "Luna", "Biscuit", "Tiger", "Scotland", "Manchester", "Class", "7B", "Monday", "English", "Lily"]);

/* ---------- Wörter und Sätze ---------- */
// Subjekte: s = so steht es im Satz, p = Pronomen, k = Art (kind / erw / raum / ding / mehr)
const SUBJ = [
  { s: "I", p: "I", k: "kind" }, { s: "you", p: "you", k: "kind" }, { s: "he", p: "he", k: "kind" }, { s: "she", p: "she", k: "kind" },
  { s: "we", p: "we", k: "kind" }, { s: "they", p: "they", k: "kind" }, { s: "it", p: "it", k: "ding" },
  { s: "my sister", p: "she", k: "kind" }, { s: "my brother", p: "he", k: "kind" }, { s: "Ben", p: "he", k: "kind" }, { s: "Emily", p: "she", k: "kind" },
  { s: "Max and Grace", p: "they", k: "kind" }, { s: "Max and I", p: "we", k: "kind" }, { s: "my friends", p: "they", k: "kind" },
  { s: "my mum", p: "she", k: "erw" }, { s: "my dad", p: "he", k: "erw" }, { s: "Mr Brown", p: "he", k: "erw" }, { s: "Grandma", p: "she", k: "erw" },
  { s: "my parents", p: "they", k: "erw" }, { s: "my grandparents", p: "they", k: "erw" },
  { s: "the kitchen", p: "it", k: "raum" }, { s: "our house", p: "it", k: "raum" }, { s: "the bathroom", p: "it", k: "raum" }, { s: "my room", p: "it", k: "raum" },
  { s: "the books", p: "they", k: "mehr" }];
const PRED = {
  kind: ["at home", "in the garden", "from Scotland", "in Class 7B", "really funny", "very tidy", "at school", "in Brighton", "late", "upstairs", "in the kitchen", "really nice", "quiet", "new here"],
  erw: ["at home", "in the garden", "from Scotland", "really funny", "very tidy", "in Brighton", "upstairs", "in the kitchen", "really nice"],
  raum: ["upstairs", "downstairs", "big", "small", "new", "really nice", "very tidy"],
  ding: ["big", "small", "new", "old", "really nice"],
  mehr: ["on the shelf", "under the bed", "new", "old"] };
function satzBe(sub, pred) { return gross(sub.s) + " " + BE[sub.p] + " " + pred + "."; }
function zufallsSatz(filter) { const sub = wahl(SUBJ.filter(filter || (() => true))); return { sub, pred: wahl(PRED[sub.k]) }; }

/* ========== 1 Gegenteile und „!“-Hinweise ========== */
const GEGEN = [["young", "old"], ["in front of", "behind"], ["behind", "in front of"], ["question", "answer"], ["answer", "question"], ["upstairs", "downstairs"],
  ["downstairs", "upstairs"], ["brother", "sister"], ["sister", "brother"], ["mother", "father"], ["father", "mother"], ["aunt", "uncle"], ["uncle", "aunt"],
  ["grandma", "grandpa"], ["grandpa", "grandma"], ["big", "small"], ["small", "big"], ["new", "old"], ["good", "bad"], ["bad", "good"], ["in English", "in German"], ["in German", "in English"]];
const GEGEN_BUCH = new Set(["young", "old", "in front of", "behind", "question", "answer"]);
const HINWEISE = [
  { f: "My clothes ■ on my bed.", r: "are", n: ["is", "am"], w: "clothes ist ein Pluralwort: My clothes are … (Buch S. 235)." },
  { f: "„Handy“ auf Englisch:", r: "phone", n: ["handy", "fon"], w: "„Handy“ ist kein englisches Wort! Man sagt phone oder mobile (phone)." },
  { f: "„auf dem Foto“ auf Englisch:", r: "in the photo", n: ["on the photo", "at the photo"], w: "English: in the photo – German: auf dem Foto." },
  { f: "Welcher Buchstabe ist in „know“ stumm?", r: "k", n: ["n", "w"], w: "know [nəʊ] – das k spricht man nicht." },
  { f: "Welcher Buchstabe ist in „write“ stumm?", r: "w", n: ["r", "t"], w: "write [raɪt] – das w spricht man nicht." },
  { f: "Welcher Buchstabe ist in „hour“ stumm?", r: "h", n: ["u", "r"], w: "hour [aʊə] – das h spricht man nicht. Darum: an hour." },
  { f: "„Es gibt einen Hund im Garten.“", r: "There's a dog in the garden.", n: ["It gives a dog in the garden.", "There are a dog in the garden."], w: "There's … = Es gibt … (eins). Nicht: „it gives“!" },
  { f: "„letter“ heißt …", r: "Buchstabe und Brief", n: ["nur Brief", "nur Buchstabe"], w: "letter = 1. Buchstabe, 2. Brief." },
  { f: "Wo betont man „cousin“?", r: "COU-sin (1. Silbe)", n: ["cou-SIN (2. Silbe)"], w: "Betonung auf der 1. Silbe: COUsin [ˈkʌzn]." },
  { f: "Wo betont man „compliment“?", r: "COM-pli-ment (1. Silbe)", n: ["com-PLI-ment (2. Silbe)", "com-pli-MENT (3. Silbe)"], w: "Betonung auf der 1. Silbe: COMpliment." },
  { f: "Wo betont man „toilet“?", r: "TOI-let (1. Silbe)", n: ["toi-LET (2. Silbe)"], w: "Betonung auf der 1. Silbe: TOIlet." },
  { f: "„Hey, you guys!“ sagt man …", r: "zu Jungen und Mädchen", n: ["nur zu Jungen", "nur zu Erwachsenen"], w: "guys sagt man auch zu Frauen und Mädchen (umgangssprachlich)." },
  { f: "Jake and ■ are at home. (Dad wie ein Name)", r: "Dad", n: ["dad"], w: "Mum und Dad schreibt man groß, wenn man sie wie einen Namen benutzt. Sonst klein: my dad." },
  { f: "„English“ schreibt man …", r: "immer groß", n: ["klein", "nur am Satzanfang groß"], w: "English schreibt man immer groß." },
  { f: "„Bis später!“", r: "See you later.", n: ["See you late.", "Later see you."], w: "See you later. – Bis später." },
  { f: "„Das bin ich.“", r: "That's me.", n: ["That's I.", "This am I."], w: "That's me. – Das bin ich." },
  { f: "„Gibt es Katzen in deinem Garten?“", r: "Are there any cats in your garden?", n: ["Is there any cats in your garden?", "Are there cats any in your garden?"], w: "Are there any …? – Gibt es (irgendwelche) …? (Buch S. 235)" },
  { f: "„Spaß haben“ auf Englisch:", r: "have fun", n: ["make fun", "be fun"], w: "(to) have fun = Spaß haben · (to) be fun = Spaß machen: Reading is fun." }];
function genGegenteile(st) {
  if (st <= 2) {
    const [a, b] = wahl(GEGEN.filter(x => x[0] !== "old")), andere = [...new Set(GEGEN.map(x => x[1]))].filter(x => x !== b && x !== a);
    const weg = [a + " ◄► " + b + (GEGEN_BUCH.has(a) ? " (steht so im Buch mit ◄►)" : "")];
    const T = st === 1 ? tWahl(a + " ◄► ■", b, nimm(andere, 3)) : tText(a + " ◄► ■", b);
    return aufg({ frage: "What's the opposite? " + a + " ◄► ?", teile: [T], weg, tipp: "Gegenteil heißt: das Wort, das genau andersherum ist. young ◄► old · upstairs ◄► downstairs." });
  }
  const H = wahl(HINWEISE);
  return aufg({ frage: H.f, teile: [tWahl(H.f.includes("■") ? H.f : "", H.r, H.n)], weg: ["❗ " + H.w], tipp: H.w.split(".")[0] + "." });
}

/* ========== 2 Personalpronomen ========== */
const PRON_NOMEN = [["Lily", "she", "kind"], ["Ben", "he", "kind"], ["Mr Brown", "he", "erw"], ["Mrs Jackson", "she", "erw"], ["my parents", "they", "erw"],
  ["the books", "they", "mehr"], ["the pencil", "it", "ding"], ["my phone", "it", "ding"], ["the kitchen", "it", "raum"], ["Max and I", "we", "kind"],
  ["you and Max", "you", "kind"], ["my grandma", "she", "erw"], ["my brother", "he", "kind"], ["my schoolbag", "it", "ding"], ["Emily and Grace", "they", "kind"],
  ["my sister and I", "we", "kind"], ["the ruler", "it", "ding"], ["my uncle", "he", "erw"], ["my aunt", "she", "erw"], ["the umbrella", "it", "ding"], ["Mum and Dad", "they", "erw"]];
const PRON_WEG = { he: "ein Junge, ein Mann → he", she: "ein Mädchen, eine Frau → she", it: "ein Ding, ein Zimmer, ein Tier ohne Namen → it",
  they: "mehrere → they", we: "ich und jemand anderes → we", you: "du und jemand anderes (ihr) → you", I: "ich → I" };
function genPronomen(st) {
  const [n, p, k] = wahl(PRON_NOMEN);
  const weg = [n + " → " + p, "Denk daran: " + PRON_WEG[p] + "."];
  if (st === 1) return aufg({ frage: n + " → ?", teile: [tWahl("", p, nimm(PRONOMEN.filter(x => x !== p), 3))], weg, tipp: "Ist es eine Person, ein Ding oder sind es mehrere?" });
  if (st === 2) return aufg({ frage: n + " → ?", teile: [tText("", p)], weg, tipp: "he = er, she = sie, it = es (Dinge), we = wir, they = sie (mehrere)." });
  const sub = { s: n, p, k }, a = wahl(PRED[k]), b = wahl(PRED[k].filter(x => x !== a));
  const vorn = satzBe(sub, a), f = "■ " + BE[p] + " " + b + ".";
  return aufg({ frage: vorn + " " + f, teile: [tText(f, gross(p))], weg: [vorn + " " + gross(p) + " " + BE[p] + " " + b + ".", n + " → " + p],
    tipp: "Für wen steht die Lücke? " + PRON_WEG[p] + "." });
}

/* ========== 3 be: positiv und negativ ========== */
const KL = [["I am", ["I'm"]], ["you are", ["you're"]], ["he is", ["he's"]], ["she is", ["she's"]], ["it is", ["it's"]], ["we are", ["we're"]], ["they are", ["they're"]],
  ["I am not", ["I'm not"]], ["you are not", ["you aren't", "you're not"]], ["he is not", ["he isn't", "he's not"]], ["she is not", ["she isn't", "she's not"]],
  ["it is not", ["it isn't", "it's not"]], ["we are not", ["we aren't", "we're not"]], ["they are not", ["they aren't", "they're not"]], ["is not", ["isn't"]], ["are not", ["aren't"]]];
function genBe(st) {
  const { sub, pred } = zufallsSatz(), f = BE[sub.p], vorn = gross(sub.s);
  const formWeg = sub.s + " → " + (sub.s === sub.p ? "" : sub.p + " → ") + f;
  if (st <= 2) {
    const fr = vorn + " ■ " + pred + ".";
    return aufg({ frage: fr, teile: [st === 1 ? tFest(fr, ["am", "is", "are"], ["am", "is", "are"].indexOf(f)) : tText(fr, f)],
      weg: [formWeg, "I am · he/she/it is · we/you/they are"], tipp: "Ersetze " + sub.s + " durch ein Pronomen: " + sub.p + ". Dann: I → am, he/she/it → is, sonst are." });
  }
  if (st === 3) {
    const fr = vorn + " ■ " + pred + ". (✘ nicht)", richtig = sub.p === "I" ? "am not" : NEG[f];
    return aufg({ frage: fr, teile: [tWahl(fr, richtig, ["am not", "isn't", "aren't"].filter(x => x !== richtig))],
      weg: [formWeg + " → " + (sub.p === "I" ? "am not (I'm not)" : f + " not → " + NEG[f])], tipp: "Erst die richtige Form von be, dann not: is not = isn't, are not = aren't, I am not = I'm not." });
  }
  if (st === 4) { // verneinter Satz in Lang- und Kurzform
    const pron = sub.s === sub.p, lang = vorn + " " + f + " not " + pred + ".";
    const kurz = pron ? kurzLangSaetze(sub.p, pred) : [vorn + (sub.p === "I" ? "'m not " : " " + NEG[f] + " ") + pred + "."];
    return aufg({ frage: "Verneine: " + satzBe(sub, pred), teile: [tText("Langform:", lang), tText("Kurzform:", kurz)],
      weg: ["Langform: " + lang, "Kurzform: " + kurz.join(" / ")], tipp: "Langform: be + not. Kurzform: isn't, aren't oder I'm not.",
      schritte: () => schritte("Wir machen den Satz Schritt für Schritt negativ.", [
        tFest("Welche Form von be passt zu " + sub.s + "?", ["am", "is", "are"], ["am", "is", "are"].indexOf(f)),
        tText("Langform: Schreibe den Satz mit not.", lang), tText("Kurzform: Jetzt mit Apostroph.", kurz)]) });
  }
  const [l, k] = wahl(KL), richtung = Math.random() < 0.6;
  return richtung ? aufg({ frage: l + " → Kurzform?", teile: [tText(l + " → ■", k)], weg: [l + " → " + k.join(" / ")], tipp: "Der Apostroph ersetzt den fehlenden Buchstaben: I am → I'm, is not → isn't." })
    : aufg({ frage: k[0] + " → Langform?", teile: [tText(k[0] + " → ■", l)], weg: [k[0] + " → " + l], tipp: "Schreib alle Buchstaben aus: 're = are, 's = is, n't = not, 'm = am." });
}
function kurzLangSaetze(p, pred) {
  if (p === "I") return ["I'm not " + pred + "."];
  return [gross(p) + " " + NEG[BE[p]] + " " + pred + ".", gross(KURZ[p]) + " not " + pred + "."];
}

/* ========== 4 Fragen mit be ========== */
function frageZu(sub, pred) { return gross(BE[sub.p]) + " " + sub.s + " " + pred + "?"; }
function genFragen(st) {
  const { sub, pred } = zufallsSatz(x => x.s !== "it"), aussage = satzBe(sub, pred), frage = frageZu(sub, pred), f = BE[sub.p];
  const weg = [aussage + " → " + frage, "be kommt nach vorn: " + gross(f) + " + " + sub.s + " + Rest + ?"];
  const tipp = "Bei einer Ja/Nein-Frage kommt am, is oder are an den Anfang. Der Rest bleibt gleich.";
  if (st === 1) {
    const andere = ["am", "is", "are"].filter(x => x !== f);
    const falsch = [gross(sub.s) + " " + f + " " + pred + "?", gross(wahl(andere)) + " " + sub.s + " " + pred + "?", gross(f) + " " + pred + " " + sub.s + "?"];
    return aufg({ frage: "Mach eine Frage: " + aussage, teile: [tWahl("", frage, falsch)], weg, tipp });
  }
  const ganz = schritte("Wir bauen die Frage Schritt für Schritt.", [
    tFest("Welches Wort kommt bei der Frage an den Anfang?", [gross(f), gross(sub.s.split(" ")[0])], 0),
    tText("Schreibe jetzt die ganze Frage:", frage)]);
  if (st === 2) return aufg({ frage: "Mach eine Frage: " + aussage + " (mit ? am Ende)", teile: [tReihe("", frage)], weg, tipp, schritte: () => ganz });
  return aufg({ frage: "Mach eine Frage: " + aussage, teile: [tText("", frage)], weg, tipp, schritte: () => ganz });
}

/* ========== 5 Short answers ========== */
function kaFrage() { // Frage, Pronomen der Antwort
  const { sub, pred } = zufallsSatz(x => x.s !== "it");
  if (sub.s === "you") { const name = wahl(["Ben", "Emily", "Lucy", "Max"]); return { frage: name + ", are you " + pred + "?", p: "I" }; }
  if (sub.s === "I") return { frage: "Am I " + pred + "?", p: "you" };
  if (sub.s === "we" || sub.s === "Max and I") return { frage: "Are " + sub.s + " " + pred + "?", p: "you" };
  return { frage: frageZu(sub, pred), p: sub.p };
}
function genKurz(st) {
  const { frage, p } = kaFrage(), ja = Math.random() < 0.5, r = kurzantwort(p, ja), f = BE[p];
  const zeichen = ja ? " (✔ yes)" : " (✘ no)";
  const weg = [frage + " – " + r, ja ? "Bei Yes keine Kurzform: Yes, " + p + " " + f + "." : "Bei No mit Kurzform: " + r];
  const tipp = "Die Person dreht sich um: you → I, Ben → he, my parents → they. Bei Yes keine Kurzform!";
  if (st === 1) {
    const anders = { I: "you", you: "I", he: "she", she: "he", it: "he", we: "they", they: "we" }[p];
    const falsch = ja ? ["Yes, " + KURZ[p] + ".", "Yes, " + anders + " " + BE[anders] + ".", "Yes."] : ["No, " + anders + " " + (anders === "I" ? "am not" : NEG[BE[anders]]) + ".", p === "I" ? "No, I isn't." : "No, " + p + " " + (f === "is" ? "aren't" : "isn't") + ".", "No."];
    return aufg({ frage: frage + zeichen, teile: [tWahl("", r, falsch)], weg, tipp });
  }
  const T = tText("", [r].concat(kurzantwortAlt(p, ja)), {
    fast: ja ? [] : [["No, " + p + " " + f + " not.", "Richtig, aber als Kurzantwort: " + r]],
    diagnose: x => /^yes, ?\w+'/i.test(x) ? "Bei Yes keine Kurzform: " + r : /^(yes|no)\.?$/i.test(x) ? "Nur „Yes“ oder „No“ ist unhöflich – sag die Kurzantwort: " + r : null });
  return aufg({ frage: frage + zeichen, teile: [T], weg, tipp, schritte: () => schritte("Wir bauen die Kurzantwort.", [
    tFest("Ja oder nein?", ["Yes", "No"], ja ? 0 : 1),
    tWahl("Welches Pronomen kommt in die Antwort?", p, PRONOMEN.filter(x => x !== p).slice(0, 3)),
    tText("Schreibe jetzt die Kurzantwort:", [r].concat(kurzantwortAlt(p, ja)))]) });
}

/* ========== 6 Fragewörter ========== */
const QW = [["■ is your name?", "What"], ["■'s your favourite colour?", "What"], ["■ is your favourite room? – The kitchen.", "What"], ["■ is in your bag? – My books.", "What"],
  ["■ is your best friend?", "Who"], ["■ is your English teacher? – Mr Brown.", "Who"], ["■'s that? – That's my aunt Kate.", "Who"], ["■ are your favourite teachers?", "Who"],
  ["■ is my book? – On the shelf.", "Where"], ["■ are you from? – I'm from Brighton.", "Where"], ["■ is the bathroom? – It's upstairs.", "Where"],
  ["■ is the cat? – Under the bed.", "Where"], ["■ are my clothes? – On your bed.", "Where"],
  ["■ old is your brother? – He's seven.", "How"], ["■ old are you? – I'm eleven.", "How"], ["■ are you? – I'm fine, thanks.", "How"],
  ["■ are you in Brighton? – My family lives here now.", "Why"], ["■ are you late? – My bus is late.", "Why"]];
const QW_DE = { Who: "wer?", What: "was? welche(r, s)?", Where: "wo? wohin?", How: "wie? (how old = wie alt)", Why: "warum?" };
const QW_ANTWORT = [["Her name is Luna.", "What's her name?", ["Who's her name?", "Where's her name?", "How old is her name?"]],
  ["I'm eleven.", "How old are you?", ["What are you?", "Where are you?", "Who are you?"]],
  ["The bathroom is upstairs.", "Where's the bathroom?", ["What's the bathroom?", "Who's the bathroom?", "How old is the bathroom?"]],
  ["That's my aunt Kate.", "Who's that?", ["Where's that?", "How old is that?", "Why is that?"]],
  ["I'm from Manchester.", "Where are you from?", ["Who are you from?", "What are you from?", "How are you from?"]],
  ["My favourite colour is blue.", "What's your favourite colour?", ["Who's your favourite colour?", "Where's your favourite colour?", "How's your favourite colour?"]],
  ["Mr Brown is our English teacher.", "Who's your English teacher?", ["What's your English teacher?", "Where's your English teacher?", "How old is your English teacher?"]],
  ["Luna is two.", "How old is Luna?", ["Who is Luna?", "Where is Luna?", "Why is Luna?"]],
  ["My book is on the shelf.", "Where's your book?", ["What's your book?", "Who's your book?", "How old is your book?"]]];
function genFragewoerter(st) {
  if (st === 3) {
    const [a, r, n] = wahl(QW_ANTWORT);
    return aufg({ frage: "Antwort: „" + a + "“ – Welche Frage passt?", teile: [tWahl("", r, n)], weg: [r + " – " + a], tipp: "Worum geht es in der Antwort? Name → What, Person → Who, Ort → Where, Alter → How old." });
  }
  const [fr, r] = wahl(QW), opts = ["Who", "What", "Where", "How", "Why"];
  const weg = [einsetzen(fr, r), r + " = " + QW_DE[r]];
  const T = st === 1 ? tFest(fr, opts, opts.indexOf(r)) : tText(fr, fr.startsWith("■'s") ? [r, r + "'s"] : r);
  return aufg({ frage: fr, teile: [T], weg, tipp: "who = wer · what = was · where = wo · how old = wie alt · why = warum. Schau auf die Antwort hinter dem Strich." });
}

/* ========== 7 a oder an ========== */
const AAN_WORTE = ["umbrella", "hour", "uniform", "aunt", "uncle", "house", "animal", "exercise", "message", "armchair", "answer", "question", "cousin", "orange", "photo", "English teacher"];
const AAN_PHRASEN = ["old house", "new house", "orange bag", "blue bag", "useful phrase", "interesting book", "awesome friend", "big kitchen", "English song", "old guitar",
  "new phone", "Irish grandma", "nice uncle", "old armchair", "funny cousin", "umbrella", "hour", "uniform"];
const AAN_SAETZE = ["I need ■ umbrella today.", "We meet in ■ hour.", "My sister has ■ old guitar.", "Is there ■ bin in the kitchen?", "Grace is ■ awesome sister.",
  "We have ■ English lesson today.", "Ben is ■ nice boy.", "We don't have ■ uniform at my school.", "That's ■ useful phrase.", "Max has ■ new phone.",
  "My aunt has ■ old house.", "I have ■ question.", "That's ■ interesting book.", "There's ■ armchair in my room.", "I have ■ uncle in London."];
function aanWeg(wort) {
  const w = wort.split(" ")[0].toLowerCase(), a = aAn(wort);
  const grund = w in VOKAL_AUSNAHMEN ? (a === "a" ? "„" + w + "“ fängt mit dem Laut [j] an – ein Konsonanten-Laut." : "Das h in „" + w + "“ ist stumm – es fängt mit einem Vokal-Laut an.")
    : a === "an" ? "„" + w + "“ fängt mit einem Vokal-Laut an (a, e, i, o, u)." : "„" + w + "“ fängt mit einem Konsonanten-Laut an.";
  return [a + " " + wort, grund];
}
function genAan(st) {
  if (st === 3) {
    const s = wahl(AAN_SAETZE), danach = s.split("■ ")[1], r = aAn(danach);
    return aufg({ frage: s, teile: [tText(s, r)], weg: [einsetzen(s, r)].concat(aanWeg(danach.replace(/[.?]$/, "").split(" ").slice(0, 2).join(" ")).slice(1)),
      tipp: "Hör auf den ersten Laut des nächsten Wortes – nicht auf den Buchstaben." });
  }
  const wort = st === 1 ? wahl(AAN_WORTE) : wahl(AAN_PHRASEN), r = aAn(wort);
  return aufg({ frage: "■ " + wort, teile: [st === 1 ? tFest("■ " + wort, ["a", "an"], r === "a" ? 0 : 1) : tText("■ " + wort, r)], weg: aanWeg(wort),
    tipp: "an vor einem Vokal-Laut (an aunt), a vor einem Konsonanten-Laut (a boy). Achtung: a uniform, an hour!" });
}

/* ========== 8 Possessivbegleiter ========== */
const POS_SAETZE = [["Emily", "she", "dog", "called Biscuit"], ["Ben", "he", "cat", "black and white"], ["We", "we", "house", "small"], ["I", "I", "guitar", "behind the door"],
  ["You", "you", "room", "really nice"], ["The cat", "it", "ball", "under the sofa"], ["My parents", "they", "car", "new"], ["Mr Brown", "he", "classroom", "upstairs"],
  ["Grandma", "she", "garden", "big"], ["The house", "it", "garden", "really nice"], ["Max and Grace", "they", "teacher", "Mr Brown"], ["My sister", "she", "phone", "on the table"]];
const TRICKY = [["■ a nice dog.", "It's", ["Its"]], ["That's a nice dog. What's ■ name?", "its", ["it's"]], ["■ my friends.", "They're", ["Their", "There"]],
  ["Max and Grace are here. ■ house is big.", "Their", ["They're", "There"]], ["■ is a cat in the garden.", "There", ["Their", "They're"]],
  ["■ lucky!", "You're", ["Your"]], ["Is this ■ phone?", "your", ["you're"]], ["■ from Scotland.", "They're", ["Their", "There"]],
  ["The cat is in ■ basket.", "its", ["it's"]], ["■ a big clock on the wall.", "There's", ["Their", "They're"]]];
function genPossessiv(st) {
  if (st === 1) {
    const p = wahl(PRONOMEN), r = POSS[p];
    return aufg({ frage: p + " → ?", teile: [tWahl("", r, nimm(Object.values(POSS).filter(x => x !== r), 3))], weg: [p + " → " + r],
      tipp: "I → my · you → your · he → his · she → her · it → its · we → our · they → their" });
  }
  if (st === 4) {
    const [s, r, n] = wahl(TRICKY);
    return aufg({ frage: s, teile: [tWahl(s, r, n)], weg: [einsetzen(s, r), "it's = it is · its = sein/ihr · they're = they are · their = ihr · there = dort/es gibt · you're = you are · your = dein"],
      tipp: "Kannst Du „it is“, „they are“ oder „you are“ einsetzen? Dann mit Apostroph. Sonst ohne." });
  }
  const [o, p, ding, pred] = wahl(POS_SAETZE), vorn = o + " " + HAVE(p) + " a " + ding + ".", fr = vorn + " ■ " + ding + " is " + pred + ".", r = gross(POSS[p]);
  const weg = [vorn + " " + r + " " + ding + " is " + pred + ".", o + " → " + p + " → " + POSS[p]];
  const T = st === 2 ? tWahl(fr, r, nimm(Object.values(POSS).filter(x => x !== POSS[p]).map(gross), 3)) : tText(fr, r);
  return aufg({ frage: fr, teile: [T], weg, tipp: "Wem gehört es? " + o + " → " + p + ". Dann: he → his, she → her, it → its, they → their." });
}

/* ========== 9 have / has ========== */
const HV_DINGE_P = ["a big room", "a small kitchen", "a cat", "a dog", "two sisters", "a guitar", "a lot of books", "a nice garden", "three cousins", "a new phone", "a little brother"];
const HV_DINGE_R = ["a nice kitchen", "two bedrooms", "a big garden", "three rooms upstairs"];
function hvSatz() {
  let sub = wahl(SUBJ.filter(x => x.k !== "mehr" && x.s !== "it"));
  if (sub.k === "raum") sub = { s: wahl(["our house", "the flat", "Grandma's house"]), p: "it", k: "raum" };
  const obj = wahl(sub.k === "raum" ? HV_DINGE_R : HV_DINGE_P);
  return { sub, obj, fr: gross(sub.s) + " ■ " + obj + ".", r: HAVE(sub.p) };
}
function genHave(st) {
  if (st === 3) {
    const a = hvSatz(), b = hvSatz(), fr = gross(a.sub.s) + " ■ " + a.obj.replace(/\.$/, "") + " and " + b.sub.s.replace(/^I$/, "I") + " ■ " + b.obj + ".";
    return aufg({ frage: fr, teile: [tText("1. Lücke:", a.r), tText("2. Lücke:", b.r)], weg: [gross(a.sub.s) + " " + a.r + " " + a.obj + " and " + b.sub.s + " " + b.r + " " + b.obj + "."],
      tipp: "he, she, it → has. Alle anderen → have." });
  }
  const { sub, fr, r } = hvSatz();
  return aufg({ frage: fr, teile: [st === 1 ? tFest(fr, ["have", "has"], r === "have" ? 0 : 1) : tText(fr, r)], weg: [einsetzen(fr, r), sub.s + " → " + sub.p + " → " + r],
    tipp: "„He, she, it – das s muss mit!“ – he/she/it has, sonst have." });
}

/* ========== 10 Adjektive ========== */
const ADJ_SG = [["I live in", "nice", "street"], ["We have", "big", "kitchen"], ["The garden has", "old", "tree"], ["My sister has", "new", "phone"], ["Ben has", "funny", "cat"],
  ["They have", "small", "flat"], ["I have", "tidy", "room"], ["Lucy has", "awesome", "sister"], ["We have", "quiet", "street"], ["My aunt has", "old", "house"]];
const ADJ_PL = [["We have", "two", "big", "rooms"], ["There are", "three", "old", "chairs"], ["I have", "two", "funny", "brothers"], ["My parents have", "two", "new", "phones"],
  ["There are", "two", "small", "bedrooms"], ["Grandma has", "three", "nice", "cats"]];
const ADJ_ORDNEN = ["We live in a nice street.", "The garden has an old tree.", "My sister is really funny.", "I have a big room.", "Our kitchen is small.", "Ben has a funny cat.", "My room isn't very tidy."];
function genAdjektive(st) {
  const tipp = "Das Adjektiv steht vor dem Nomen (a big room) oder nach be (The room is big). Adjektive bekommen kein -s.";
  if (st === 1) {
    const [v, adj, n] = wahl(ADJ_SG), r = v + " " + aAn(adj) + " " + adj + " " + n + ".";
    return aufg({ frage: "Welcher Satz ist richtig?", teile: [tWahl("", r, [v + " " + aAn(n) + " " + n + " " + adj + ".", v + " " + adj + " " + aAn(n) + " " + n + ".", v + " " + aAn(adj) + " " + adj + "s " + n + "."])],
      weg: [r, "Adjektiv vor dem Nomen: " + aAn(adj) + " " + adj + " " + n], tipp });
  }
  if (st === 2) {
    const [v, z, adj, n] = wahl(ADJ_PL), r = v + " " + z + " " + adj + " " + n + ".";
    return aufg({ frage: "Welcher Satz ist richtig?", teile: [tWahl("", r, [v + " " + z + " " + adj + "s " + n + ".", v + " " + z + " " + n + " " + adj + ".", v + " " + z + " " + n + " " + adj + "s."])],
      weg: [r, "Das Nomen bekommt das -s (" + n + "), das Adjektiv nicht (" + adj + ")."], tipp });
  }
  const s = wahl(ADJ_ORDNEN);
  return aufg({ frage: "Bring die Wörter in die richtige Reihenfolge.", teile: [tReihe("", s)], weg: [s], tipp: "Satzbau: Subjekt – Verb – Rest. Das Adjektiv steht vor dem Nomen oder nach be." });
}

/* ========== 11 there is / there are + Präpositionen ========== */
const DINGE = [["a lamp", 1, "", ["next to my bed", "on the table", "in the living room"]], ["two armchairs", 2, "armchairs", ["in the living room", "in front of the window"]],
  ["a clock", 1, "", ["on the wall", "in the kitchen"]], ["books", 2, "books", ["on the shelf", "under the bed"]], ["a cat", 1, "", ["under the table", "on the sofa", "in the garden"]],
  ["three chairs", 2, "chairs", ["in the kitchen", "next to the table"]], ["a bin", 1, "", ["in the kitchen", "next to the door"]], ["a guitar", 1, "", ["behind the door", "next to the sofa"]],
  ["two beds", 2, "beds", ["in my bedroom"]], ["a TV", 1, "", ["in the living room", "in my bedroom"]], ["lots of clothes", 2, "clothes", ["on my bed", "in the cupboard"]],
  ["four rooms", 2, "rooms", ["upstairs", "downstairs"]], ["a glass", 1, "", ["on the table"]], ["two cups", 2, "cups", ["on the table"]]];
const PRAEP = ["in", "on", "under", "next to", "behind", "in front of"];
const PRAEP_DE = { in: "in", on: "auf", under: "unter", "next to": "neben", behind: "hinter", "in front of": "vor", upstairs: "oben", downstairs: "unten" };
function thereForm(n, art) { return { pos: n === 1 ? "There's" : "There are", neg: n === 1 ? "There isn't" : "There aren't any", frage: n === 1 ? "Is there" : "Are there any" }[art]; }
function praepSvg(p) {
  const ball = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="11" fill="#FF8A3D" stroke="#B4541A" stroke-width="2"/>';
  const karton = (x) => '<rect x="' + (x || 30) + '" y="40" width="50" height="38" rx="3" fill="#E9C98E" stroke="#8A6A2E" stroke-width="2"/>';
  const innen = { in: karton() + ball(55, 54) + '<path d="M30 58 H80 V78 H30 Z" fill="#E9C98E" stroke="#8A6A2E" stroke-width="2"/>', on: karton() + ball(55, 28),
    under: '<rect x="18" y="28" width="74" height="8" fill="#A0785A"/><rect x="22" y="36" width="6" height="44" fill="#A0785A"/><rect x="82" y="36" width="6" height="44" fill="#A0785A"/>' + ball(55, 68),
    "next to": karton(15) + ball(84, 66), behind: ball(62, 42) + karton(), "in front of": karton() + ball(55, 70) }[p];
  return '<svg viewBox="0 0 110 90" width="150" height="122" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ball und Karton">' + innen + "</svg>";
}
function ortDeutsch(ort) {
  for (const p of ["in front of", "next to", "behind", "under", "on", "in"]) if (ort.startsWith(p + " ")) return "(" + PRAEP_DE[p] + ") " + ort.slice(p.length + 1);
  return "(" + PRAEP_DE[ort] + ")";
}
function genThere(st) {
  const [ding, n, nackt, orte] = wahl(DINGE), ort = wahl(orte);
  const tipp = "There's (There is) + eins · There are + mehrere · Frage: Is there …? / Are there any …? · Nicht: „it gives“!";
  if (st === 1) {
    const fr = "■ " + ding + " " + ort + ".", r = thereForm(n, "pos");
    return aufg({ frage: fr, teile: [tFest(fr, ["There's", "There are"], n === 1 ? 0 : 1)], weg: [einsetzen(fr, r), n === 1 ? "eins → There's" : "mehrere → There are"], tipp });
  }
  if (st === 2) {
    const art = wahl(["neg", "frage"]), wort = n === 1 ? ding : nackt, r = thereForm(n, art);
    const fr = "■ " + wort + " " + ort + (art === "frage" ? "?" : ". (✘)");
    const alle = ["There's", "There are", "Is there", "Are there any", "There isn't", "There aren't any"];
    return aufg({ frage: fr, teile: [tWahl(fr, r, nimm(alle.filter(x => x !== r), 3))], weg: [einsetzen(fr, r).replace(" (✘)", ""), (art === "frage" ? "Frage" : "Verneinung") + ", " + (n === 1 ? "eins" : "mehrere") + " → " + r], tipp });
  }
  if (st === 3) {
    const p = wahl(PRAEP), was = p === "under" ? "the table" : "the box", fr = "The ball is ■ " + was + ".";
    return aufg({ frage: "Where is the ball?", vorlage: { art: "svg", svg: praepSvg(p) }, teile: [tFest(fr, PRAEP, PRAEP.indexOf(p))],
      weg: [einsetzen(fr, p), p + " = " + PRAEP_DE[p]], tipp: "in = in · on = auf · under = unter · next to = neben · behind = hinter · in front of = vor" });
  }
  const r = thereForm(n, "pos") + " " + ding + " " + ort + ".", lang = r.replace("There's", "There is");
  return aufg({ frage: "Schreibe auf Englisch: (Es gibt) " + ding + " " + ortDeutsch(ort) + ".", teile: [tText("", [r, lang])], weg: [r, n === 1 ? "eins → There's (There is)" : "mehrere → There are"],
    tipp, schritte: () => schritte("Wir bauen den Satz Schritt für Schritt.", [
      tFest("Eins oder mehrere – was passt?", ["There's", "There are"], n === 1 ? 0 : 1),
      tText("Schreibe jetzt den ganzen Satz:", [r, lang])]) });
}

/* ========== 12 Schreiben: Großbuchstaben, Punkt, Apostroph ========== */
const SCHREIB = ["My name is Tom.", "I'm from Leeds in England.", "We live in Brighton.", "Her name is Amy.", "My best friend is called Ben.", "It's a big school.",
  "They're my parents.", "My mum is from Ireland.", "I go to Park School.", "We're in Class 7B.", "My favourite day is Monday.", "I like English.",
  "She isn't at home.", "You're my best friend.", "Our house is in Hill Road.", "I have two sisters.", "My dad isn't from Germany.", "Lucy and I are in Class 7B."];
function schreibFehler(s) { // falsche Schreibweisen eines Satzes
  const v = [s.charAt(0).toLowerCase() + s.slice(1), s.replace(/\.$/, ""), s.replace(/'/g, "")];
  const worte = s.replace(/\.$/, "").split(" ");
  const k = worte.findIndex((w, i) => i > 0 && /^[A-Z]/.test(w));
  if (k > 0) { const w = worte.slice(); w[k] = w[k].toLowerCase(); v.push(w.join(" ") + "."); }
  return [...new Set(v)].filter(x => x !== s);
}
function genSchreiben(st) {
  const s = wahl(SCHREIB), regeln = "Groß: Satzanfang, I, Namen, Länder, Städte, Schulen, Straßen, Wochentage, English. Punkt am Ende. Apostroph für den fehlenden Buchstaben.";
  if (st === 1) return aufg({ frage: "Welcher Satz ist richtig geschrieben?", teile: [tWahl("", s, nimm(schreibFehler(s), 3))], weg: [s], tipp: regeln });
  if (st === 2) {
    const schlange = s.replace(/[ '.]/g, "").toLowerCase();
    return aufg({ frage: "Word snake: " + schlange, teile: [tText("", s, { streng: true })], weg: [s], tipp: "Finde die Wörter, setze Leerzeichen, Großbuchstaben, Apostroph und Punkt." });
  }
  if (st === 3) {
    const roh = s.toLowerCase().replace(/\.$/, "");
    return aufg({ frage: "Schreibe richtig: " + roh, teile: [tText("", s, { streng: true })], weg: [s], tipp: regeln });
  }
  const worte = s.replace(/\.$/, "").split(" "), misch = mische(worte).map(w => w === "I" || w === "I'm" ? w : w.toLowerCase());
  return aufg({ frage: "Ordne und schreibe richtig: " + misch.join(" · "), teile: [tText("", s, { streng: true })], weg: [s], tipp: "Satzbau S – V – O. Dann: großer Anfang, Namen groß, Punkt am Ende." });
}

/* ========== 13 Reading: Lucy's new home ========== */
const LESETEXT = ["Hi, I'm Lucy. I'm twelve years old and I'm in Year 7. My family is from London, but now we live in Brighton. Our new home is a flat in Hill Street. It isn't very big, but it's really nice.",
  "There are four rooms: a kitchen, a living room, a bathroom and a bedroom. Oh no, there are two bedrooms – that's five rooms! My little sister Ruby and I have a bedroom together. Ruby is six and she isn't very quiet!",
  "In our bedroom, there are two beds and a big cupboard for our clothes. My bed is next to the window. There's a shelf with my books, and there's a lamp on the wall. Ruby's clothes are on her bed. She isn't very tidy!",
  "My mum and dad have a small bedroom next to the bathroom. The living room is my favourite room. There's a big sofa, an old armchair and a TV. Our cat Tiger likes the armchair.",
  "My grandma and grandpa aren't in Brighton. They live in London, but they come to Brighton on Sundays."];
const LT = LESETEXT.join(" ");
const LESE_RW = [["Lucy is twelve years old.", true, "I'm twelve years old"], ["Lucy lives in London.", false, "now we live in Brighton"], ["Lucy's home is a flat.", true, "is a flat in Hill Street"],
  ["The flat is very big.", false, "It isn't very big"], ["There are five rooms.", true, "that's five rooms"], ["Ruby is twelve.", false, "Ruby is six"],
  ["Lucy and Ruby have a bedroom together.", true, "have a bedroom together"], ["Lucy's bed is next to the window.", true, "My bed is next to the window"],
  ["Ruby is very tidy.", false, "She isn't very tidy"], ["The cat's name is Tiger.", true, "Our cat Tiger"], ["Tiger likes the sofa.", false, "likes the armchair"],
  ["The grandparents live in Brighton.", false, "They live in London"]];
const LESE_KA = [["Is Lucy's home a house?", "it", false, "is a flat"], ["Is Ruby quiet?", "she", false, "she isn't very quiet"], ["Are the grandparents in Brighton?", "they", false, "aren't in Brighton"],
  ["Is the living room Lucy's favourite room?", "it", true, "The living room is my favourite room"], ["Is Lucy in Year 7?", "she", true, "I'm in Year 7"], ["Is the armchair old?", "it", true, "an old armchair"]];
const LESE_FW = [["Where is Lucy's family from?", [["london"]], "They're from London.", "My family is from London"], ["Where is the flat?", [["hill street"]], "It's in Hill Street.", "a flat in Hill Street"],
  ["How old is Ruby?", [["six"], ["6"]], "She's six.", "Ruby is six"], ["How many rooms are there?", [["five"], ["5"]], "There are five rooms.", "that's five rooms"],
  ["Where are Ruby's clothes?", [["bed"]], "They're on her bed.", "Ruby's clothes are on her bed"], ["What's the cat's name?", [["tiger"]], "Its name is Tiger.", "Our cat Tiger"],
  ["When do the grandparents come to Brighton?", [["sunday"]], "On Sundays.", "come to Brighton on Sundays"]];
function genLesen(st) {
  const vorlage = { art: "lesetext", titel: "📖 Lucy's new home", absaetze: LESETEXT };
  if (st === 1) return aufg({ frage: "Read the text. Right or wrong?", vorlage, teile: nimm(LESE_RW, 2).map(([s, r]) => tFest(s, ["right", "wrong"], r ? 0 : 1)),
    weg: ["Lies im Text nach – die Antwort steht immer drin."], tipp: "Lies den Satz und such die passende Stelle im Text." });
  if (st === 2) return aufg({ frage: "Read the text. Write short answers.", vorlage, teile: nimm(LESE_KA, 2).map(([f, p, ja]) => tText(f, [kurzantwort(p, ja)].concat(kurzantwortAlt(p, ja)))),
    weg: ["Kurzantworten: Yes, it is. / No, she isn't. / No, they aren't."], tipp: "Kurzantwort: Yes/No + Pronomen + be. Bei Yes keine Kurzform." });
  return aufg({ frage: "Read the text. Answer the questions.", vorlage, teile: nimm(LESE_FW, 2).map(([f, k, a]) => tText(f, a, { schluessel: k })),
    weg: ["Ein Wort aus dem Text reicht, ein ganzer Satz ist noch besser."], tipp: "Such die Antwort im Text: Wo? Wie alt? Wie heißt …?" });
}

/* ========== 14 Listening: Emily und Ben (Hör-Dateien in audio/) ========== */
const HOER1 = "Hi! My name is Emily and I'm eleven years old. I'm in Year 7 at Hillside School in Brighton. I live with my mum, my dad and my little brother Max. Max is seven. He's really funny, but he isn't very tidy. I have a big sister too. Her name is Grace and she's sixteen. My grandma and grandpa aren't from England. They're from Scotland. We live in a small house in Park Road. There are three rooms upstairs and two rooms downstairs. The kitchen and the living room are downstairs. In the living room, there's a big green sofa and there are two armchairs. Our TV is next to the window. My bedroom is upstairs. It's small, but I really like it. There's a bed, a desk and a shelf with lots of books. My guitar is behind the door. We have a dog. His name is Biscuit and he's three. My favourite colour is blue, and my favourite room is the kitchen. I like food!";
const HOER2 = "Emily: Hi! Are you new here? Ben: Yes, I am. My name's Ben. I'm in Class 7C. Emily: Oh, me too! I'm Emily. Are you from Brighton? Ben: No, I'm not. I'm from Manchester. My family and I are new here. Emily: Cool! Where's your house? Ben: It isn't a house. It's a flat in School Street, next to the park. Emily: Is your flat big? Ben: No, it isn't. It's small, but it has a really nice kitchen. And I have a cat. Her name is Luna. Emily: How old is she? Ben: She's two. She's black and white. Who's our English teacher? Emily: It's Mr Brown. He's really nice, and he's funny. Ben: Great! Where's our classroom? Emily: It's upstairs. Come with me! Ben: Thanks, Emily!";
const H1_MC = [["Emily is in", ["Year 6.", "Year 7.", "Year 8."], 1, "I'm in Year 7"], ["Max is Emily's", ["brother.", "cousin.", "friend."], 0, "my little brother Max"],
  ["Grace is", ["six.", "sixteen.", "sixty."], 1, "she's sixteen"], ["Emily's grandparents are from", ["England.", "Scotland.", "Ireland."], 1, "They're from Scotland"],
  ["The TV is next to", ["the window.", "the door.", "the sofa."], 0, "Our TV is next to the window"], ["The guitar is", ["behind the door.", "under the bed.", "on the shelf."], 0, "My guitar is behind the door"]];
const H1_RW = [["Emily lives in Brighton.", true, "School in Brighton"], ["Emily's family lives in a big house.", false, "We live in a small house"],
  ["There are three rooms upstairs.", true, "There are three rooms upstairs"], ["The kitchen is upstairs.", false, "The kitchen and the living room are downstairs"],
  ["The sofa is green.", true, "big green sofa"], ["Emily's bedroom is big.", false, "It's small"], ["Biscuit is a cat.", false, "We have a dog. His name is Biscuit"]];
const H1_LUE = [["I'm ■ years old.", "eleven", "11"], ["Max is ■.", "seven", "7"], ["We live in a small house in ■ Road.", "Park"], ["There's a bed, a desk and a ■ with lots of books.", "shelf"],
  ["We have a ■. His name is Biscuit.", "dog"], ["My favourite colour is ■.", "blue"]];
const H2_KA = [["Is Ben new at the school?", "he", true, "Yes, I am"], ["Is Ben from Brighton?", "he", false, "No, I'm not. I'm from Manchester"], ["Is Ben's home a house?", "it", false, "It isn't a house"],
  ["Is the flat big?", "it", false, "No, it isn't. It's small"], ["Is Emily in Class 7C too?", "she", true, "Oh, me too"], ["Is Mr Brown nice?", "he", true, "He's really nice"]];
const H2_FW = [["Where is Ben from?", [["manchester"]], "He's from Manchester.", "I'm from Manchester"], ["Where is the flat?", [["school street"], ["park"]], "It's in School Street, next to the park.", "in School Street, next to the park"],
  ["What's the cat's name?", [["luna"]], "Her name is Luna.", "Her name is Luna"], ["How old is Luna?", [["two"], ["2"]], "She's two.", "She's two"],
  ["Who is the English teacher?", [["brown"]], "Mr Brown.", "It's Mr Brown"], ["Where is the classroom?", [["upstairs"]], "It's upstairs.", "It's upstairs"]];
function genHoeren(st) {
  const v1 = { art: "audio", src: "audio/hoeren-teil1.mp3", titel: "Part 1: Emily's family", hinweis: "Hör Dir den Text an. Du darfst ihn zweimal hören." };
  const v2 = { art: "audio", src: "audio/hoeren-teil2.mp3", titel: "Part 2: A new friend (Ben and Emily)", hinweis: "Hör Dir das Gespräch an. Du darfst es zweimal hören." };
  const tipp = "Lies zuerst die Fragen, dann hör zu. Beim zweiten Hören prüfst Du Deine Antworten.";
  if (st === 1) return aufg({ frage: "Listen to Emily. Tick the correct answer.", vorlage: v1, teile: nimm(H1_MC, 4).map(([f, o, r]) => tFest(f, o, r)), weg: ["Im Hörtext: " + "„I'm in Year 7 … she's sixteen … They're from Scotland …“"], tipp });
  if (st === 2) return aufg({ frage: "Listen again. Right or wrong?", vorlage: v1, teile: nimm(H1_RW, 4).map(([s, r]) => tFest(s, ["right", "wrong"], r ? 0 : 1)), weg: ["Hör genau auf small/big, upstairs/downstairs und dog/cat."], tipp });
  if (st === 3) return aufg({ frage: "Listen again. Write the missing words. Write numbers as words.", vorlage: v1,
    teile: nimm(H1_LUE, 3).map(([f, w, ziffer]) => tText(f, w, { diagnose: x => ziffer && x.trim() === ziffer ? "Fast! Schreib die Zahl als Wort: " + w + "." : null })), weg: ["Zahlen als Wort: eleven, seven …"], tipp });
  if (st === 4) return aufg({ frage: "Listen to Ben and Emily. Write short answers.", vorlage: v2, teile: nimm(H2_KA, 3).map(([f, p, ja]) => tText(f, [kurzantwort(p, ja)].concat(kurzantwortAlt(p, ja)))),
    weg: ["Ben sagt „Yes, I am.“ – über ihn sagst Du: Yes, he is."], tipp: "In der Kurzantwort steht he/she/it – nicht I." });
  return aufg({ frage: "Listen again and answer the questions.", vorlage: v2, teile: nimm(H2_FW, 3).map(([f, k, a]) => tText(f, a, { schluessel: k })), weg: ["Ein Wort reicht, ein ganzer Satz ist noch besser."], tipp });
}

/* ---------- Die Themen (= Zeilen des SEB) ---------- */
const FERTIGKEITEN = [
  { id: "gegenteile", kurzEn: "Gegenteile und „!“-Hinweise", textEn: "[[Vocabulary Unit 1]]: Gegenteile, auf Englisch [[opposites]], und die roten Hinweise mit Ausrufezeichen.", ico: "↔️", kurz: "Gegenteile und „!“-Hinweise", text: "Vocabulary Unit 1: Gegenteile (opposites) und die roten Hinweise mit „!“.", hilfe: "Buch S. 231 bis 237", aehnlich: "Lernheft LE 1 und 2", testStufe: 2, gen: genGegenteile,
    stufen: [{ name: "Gegenteil auswählen", merke: "Gegenteile: young ◄► old · in front of ◄► behind · question ◄► answer · upstairs ◄► downstairs · big ◄► small." },
      { name: "Gegenteil schreiben", merke: "Schreib das Gegenteil auf Englisch – achte auf die Schreibweise." },
      { name: "Die roten „!“-Hinweise", merke: "clothes ist Plural · Handy = phone · in the photo = auf dem Foto · stumm: hour, know, write · Betonung: COUsin, COMpliment, TOIlet." }] },
  { id: "pronomen", kurzEn: "Personalpronomen", textEn: "[[Pronouns]]: [[Lily]] wird zu [[she]], [[my parents]] wird zu [[they]].", ico: "🙋", kurz: "Personalpronomen", text: "Pronouns: Lily → she, my parents → they.", hilfe: "Buch S. 192 (2.1)", aehnlich: "Lernheft LE 3", testStufe: 2, gen: genPronomen,
    stufen: [{ name: "Pronomen auswählen", merke: "I · you · he (er) · she (sie) · it (es, für Dinge) · we · you (ihr) · they (sie, mehrere)." },
      { name: "Pronomen schreiben", merke: "Lily → she · Mr Brown → he · the pencil → it · Max and I → we · my parents → they." },
      { name: "Pronomen im Satz", merke: "Im zweiten Satz steht statt des Namens das Pronomen: Lily is my friend. She is eleven." }] },
  { id: "be", kurzEn: "[[be]]: positiv und negativ", textEn: "[[Pronouns and the verb be]] – positive und negative Sätze, in Kurzform und Langform.", ico: "🟦", kurz: "be: positiv und negativ", text: "Pronouns and the verb be – positive and negative sentences (short form and long form).", hilfe: "Buch S. 190 (1.1)", aehnlich: "Lernheft LE 3", testStufe: 3, gen: genBe,
    stufen: [{ name: "am, is oder are? (auswählen)", merke: "I am · he/she/it is · we/you/they are. Merksatz: „I am, you are, he is, she is, it is – we are, you are, they are!“" },
      { name: "am, is oder are? (schreiben)", merke: "Erst das Pronomen finden (my sister → she), dann die Form: she → is." },
      { name: "Verneinung auswählen", merke: "is not = isn't · are not = aren't · I am not = I'm not." },
      { name: "Lang- und Kurzform", merke: "Langform: She is not here. Kurzform: She isn't here. (auch: She's not here.)" },
      { name: "Kurzform ↔ Langform", merke: "Der Apostroph ersetzt den fehlenden Buchstaben: I am → I'm (a fehlt), is not → isn't (o fehlt)." }] },
  { id: "fragen", kurzEn: "Fragen mit [[be]]", textEn: "[[Questions with be]] – Fragen, auf die man mit [[yes]] oder [[no]] antwortet.", ico: "❓", kurz: "Fragen mit be", text: "Questions with be (yes or no questions).", hilfe: "Buch S. 190 (1.2)", aehnlich: "Lernheft LE 4", testStufe: 2, gen: genFragen,
    stufen: [{ name: "Richtige Frage auswählen", merke: "Bei der Frage kommt be nach vorn: Your family is big. → Is your family big?" },
      { name: "Wörter ordnen", merke: "Erst am/is/are, dann das Subjekt, dann der Rest – und ein Fragezeichen." },
      { name: "Frage schreiben", merke: "Ben is from Manchester. → Is Ben from Manchester?" }] },
  { id: "kurzantworten", kurzEn: "[[Short answers]]", textEn: "[[Short answers]]: [[Yes, I am.]] oder [[No, I'm not.]]", ico: "💬", kurz: "Short answers", text: "Short answers: Yes, I am. / No, I'm not.", hilfe: "Buch S. 190 (1.3)", aehnlich: "Lernheft LE 4", testStufe: 2, gen: genKurz,
    stufen: [{ name: "Kurzantwort auswählen", merke: "Are you …? – Yes, I am. / No, I'm not. · Is she …? – Yes, she is. / No, she isn't. Bei Yes keine Kurzform!" },
      { name: "Kurzantwort schreiben", merke: "Die Person dreht sich um: you → I. Nur „Yes“ oder „No“ wäre unhöflich." }] },
  { id: "fragewoerter", kurzEn: "Fragewörter", textEn: "Fragen mit Fragewörtern: [[who]], [[what]], [[where]], [[how old]] und [[why]].", ico: "🔎", kurz: "Fragewörter", text: "Questions with question words: who, what, where, how old, why.", hilfe: "Buch S. 190 (1.2)", aehnlich: "Lernheft LE 4", testStufe: 2, gen: genFragewoerter,
    stufen: [{ name: "Fragewort auswählen", merke: "who = wer · what = was · where = wo · how old = wie alt · why = warum." },
      { name: "Fragewort schreiben", merke: "Schau auf die Antwort: Ort → Where, Person → Who, Alter → How old." },
      { name: "Passende Frage zur Antwort", merke: "Her name is Luna. → What's her name? · I'm eleven. → How old are you?" }] },
  { id: "aan", kurzEn: "[[a]] oder [[an]]?", textEn: "Der unbestimmte Artikel: [[a]] oder [[an]]?", ico: "🅰️", kurz: "a oder an?", text: "A or an? (the indefinite article)", hilfe: "Buch S. 194 (5)", aehnlich: "Lernheft LE 5", testStufe: 2, gen: genAan,
    stufen: [{ name: "a oder an auswählen", merke: "an vor einem Vokal-Laut: an aunt, an umbrella. a vor einem Konsonanten-Laut: a boy. Hör hin: a uniform, an hour!" },
      { name: "Mit Adjektiv", merke: "Das erste Wort entscheidet: a house – an old house · an orange bag – a blue bag." },
      { name: "Im Satz", merke: "I need an umbrella today. · We meet in an hour. · A dog isn't a cat." }] },
  { id: "possessiv", kurzEn: "[[my, your, his, her]] …", textEn: "Besitzanzeigende Begleiter: [[my, your, his, her, its, our, their]].", ico: "👜", kurz: "my, your, his, her …", text: "Possessive determiners: my, your, his, her, its, our, their.", hilfe: "Buch S. 192 (2.2)", aehnlich: "Lernheft LE 5", testStufe: 3, gen: genPossessiv,
    stufen: [{ name: "Zuordnen", merke: "I → my · you → your · he → his · she → her · it → its · we → our · they → their." },
      { name: "Im Satz auswählen", merke: "Ben has a cat. His cat … (Ben = he → his) · Emily has a dog. Her dog … (she → her)." },
      { name: "Im Satz schreiben", merke: "Erst: Wem gehört es? Dann den passenden Begleiter schreiben." },
      { name: "its/it's · your/you're · their/they're", merke: "Mit Apostroph nur, wenn man „it is“, „you are“ oder „they are“ einsetzen kann." }] },
  { id: "havehas", kurzEn: "[[have]] oder [[has]]", textEn: "[[have]] und [[has]]: [[I have a small room. Jake has a big room.]]", ico: "🏡", kurz: "have / has", text: "Have / has: I have a small room. Jake has a big room.", hilfe: "SEB-Beispiel", aehnlich: "Lernheft LE 6", testStufe: 2, gen: genHave,
    stufen: [{ name: "have oder has auswählen", merke: "I, you, we, they → have · he, she, it → has. „He, she, it – das s muss mit!“" },
      { name: "have oder has schreiben", merke: "My sister → she → has · My parents → they → have." },
      { name: "Zwei Lücken", merke: "I have a cat and my sister has a dog." }] },
  { id: "adjektive", kurzEn: "Adjektive", textEn: "Adjektive: [[I live in a nice street. The garden has an old tree.]]", ico: "🎨", kurz: "Adjektive", text: "Adjectives: I live in a nice street. The garden has an old tree.", hilfe: "SEB-Beispiel", aehnlich: "Lernheft LE 6", testStufe: 2, gen: genAdjektive,
    stufen: [{ name: "Wo steht das Adjektiv?", merke: "Das Adjektiv steht vor dem Nomen: a nice street – oder nach be: The street is nice." },
      { name: "Kein -s beim Adjektiv", merke: "two big rooms – nicht: two bigs rooms." },
      { name: "Satz ordnen", merke: "Subjekt – Verb – Rest: We live in a nice street." }] },
  { id: "there", kurzEn: "[[there is]] und [[there are]]", textEn: "Sagen, wo Dinge sind: [[there is]] und [[there are]] mit Präpositionen.", ico: "📦", kurz: "there is / there are", text: "Say where things are (there is / there are with prepositions).", hilfe: "Buch S. 234 bis 236", aehnlich: "Lernheft LE 6", testStufe: 3, gen: genThere,
    stufen: [{ name: "There's oder There are", merke: "There's (There is) + eins: There's a sandwich on the shelf. There are + mehrere: There are books behind the bed." },
      { name: "Frage und Verneinung", merke: "Is there a …? · Are there any …? · There isn't a … · There aren't any …" },
      { name: "Präpositionen", merke: "in · on (auf) · under (unter) · next to (neben) · behind (hinter) · in front of (vor)." },
      { name: "Satz schreiben", merke: "(Es gibt) a cat (unter) the table. → There's a cat under the table." }] },
  { id: "schreiben", kurzEn: "Schreiben: groß, Punkt, Apostroph", textEn: "Einen Text über Deine Familie schreiben – mit Großbuchstaben, Punkten und Apostrophen.", ico: "✍️", kurz: "Schreiben: groß, Punkt, Apostroph", text: "I can write a text about my family. I use capital letters, full stops and apostrophes.", hilfe: "Buch S. 30 und 31", aehnlich: "Lernheft LE 9", testStufe: 2, gen: genSchreiben,
    stufen: [{ name: "Richtigen Satz finden", merke: "Groß: Satzanfang, I, Namen, Länder, Städte, Schulen, Straßen, Wochentage, English. Punkt am Ende." },
      { name: "Word snakes", merke: "Finde die Wörter in der Schlange. Setze Apostroph und Punkt: We're friends." },
      { name: "Richtig abschreiben", merke: "my mum is from ireland → My mum is from Ireland." },
      { name: "Ordnen und schreiben", merke: "Erst die Reihenfolge (S – V – O), dann groß, Punkt und Apostroph." }] },
  { id: "lesen", kurzEn: "[[Reading]]", textEn: "Einen englischen Text lesen und verstehen.", ohneNochmal: true, ico: "📖", kurz: "Reading", text: "Understand a text (reading).", hilfe: "wie Klassenarbeit A", aehnlich: "Lernheft LE 7", testStufe: 2, gen: genLesen,
    stufen: [{ name: "Right or wrong", merke: "Lies den Satz und such die passende Stelle im Text. Die Antwort steht immer im Text." },
      { name: "Short answers zum Text", merke: "Is Ruby quiet? – No, she isn't." },
      { name: "Fragen zum Text", merke: "Ein Wort aus dem Text reicht, ein ganzer Satz ist noch besser." }] },
  { id: "hoeren", kurzEn: "[[Listening]]", textEn: "Einen englischen Hörtext verstehen.", ohneNochmal: true, ico: "🎧", kurz: "Listening", text: "Understand a text (listening).", hilfe: "Hör-Datei im Lernheft", aehnlich: "Lernheft LE 8", testStufe: 1, gen: genHoeren,
    stufen: [{ name: "Part 1: ankreuzen", merke: "Lies zuerst die Aufgaben. Dann hör zu und kreuze an." },
      { name: "Part 1: right or wrong", merke: "Hör genau auf kleine Wörter: small/big, upstairs/downstairs, dog/cat." },
      { name: "Part 1: Lücken", merke: "Zahlen als Wort schreiben: eleven, nicht 11." },
      { name: "Part 2: Kurzantworten", merke: "Ben sagt „Yes, I am.“ – Du sagst über ihn: Yes, he is." },
      { name: "Part 2: Fragen", merke: "Where is Ben from? – He's from Manchester." }] }];

function aufgabe(id, stufe) {
  const def = FERTIGKEITEN.find(d => d.id === id);
  const st = Math.max(1, Math.min(def.stufen.length, stufe || 1));
  const A = def.gen(st);
  A.skill = id; A.stufe = st; A.lbl = A.lbl || def.stufen[st - 1].name;
  return A;
}
function sekunden(id, stufe) {
  const S = { gegenteile: [8, 15, 10], pronomen: [7, 12, 18], be: [8, 12, 10, 45, 15], fragen: [12, 30, 30], kurzantworten: [10, 20], fragewoerter: [8, 12, 12],
    aan: [6, 10, 14], possessiv: [8, 12, 18, 10], havehas: [7, 12, 22], adjektive: [12, 12, 30], there: [10, 12, 10, 40], schreiben: [15, 35, 35, 45],
    lesen: [40, 45, 50], hoeren: [100, 90, 90, 90, 95] }[id] || [20];
  return S[Math.max(0, Math.min(S.length - 1, (stufe || 1) - 1))];
}
const TEXTE = {
  titel: "📘 Englisch Unit 1", runde: "Grammatik-Runde", gezielt: "Grammatik: Gezielt üben", gezieltTitel: "🎯 Unit 1 gezielt üben", probe: "Probe-Klassenarbeit",
  coach: ["Hello! Ready for Unit 1? 🇬🇧", "Merksatz: I am, you are, he is, she is, it is – we are, you are, they are!", "Bei Yes keine Kurzform: Yes, I am. – nicht: Yes, I'm.",
    "Hör hin, nicht hinschauen: an hour, a uniform. 👂", "There's + eins, There are + mehrere – und nie „it gives“!", "He, she, it – das s muss mit: she has."],
  lob: ["Richtig! Great job!", "Yes! Genau so.", "Super – das sitzt!", "Stark, Du bleibst dran!", "Well done!", "Prima, richtig!"],
  mut: ["💛 Nicht schlimm – Fehler gehören zum Lernen dazu. Schau Dir an, wie es richtig geht.", "🌱 Gut, dass Du es probiert hast! Jetzt siehst Du, wie es geht.", "💪 Das war schon ein Anfang. Lies Dir die Lösung genau durch."],
  wegOk: "So geht's:", wegNo: "So ist es richtig:", hilfe: "Hilfe: ", aehnlich: "Üben: ",
  gezieltLeer: "Gerade wackelt kein Thema – super! 🎉 Mach eine Grammatik-Runde oder eine Probe-Klassenarbeit. Danach weiß ich genau, was Du noch üben kannst.",
  probeText: "So wie in der Englischarbeit: Zu jedem Thema vom Bogen kommt eine Aufgabe – {n} Aufgaben, ohne Tipps und ohne Lernschritte. Danach siehst Du, welche Themen schon sitzen. You can do it! 💪",
  einstTitel: "⚙️ Einstellungen · Englisch Unit 1", einstHinweis: "Die Einstellungen für Wörter, Stimme und Vokabeltest findest Du auf der Englisch-Startseite unter ⚙️.",
  einstThemen: "Gilt für die Grammatik-Runde und für Gezielt üben. Die Probe-Klassenarbeit fragt immer alle Themen ab. Rechts lässt sich die Stufe ändern.",
  neuName: "Unit 1 (Grammatik, Lesen, Hören, Schreiben)", rundeLaenge: "⏱ Länge der Grammatik-Runde", aufwaermen: { ids: ["gegenteile", "pronomen", "aan"], titel: "Aufwärmen: Wörter und Pronomen", text: "Ein paar schnelle Aufgaben zum Warmwerden!" } };

G.GRAMMATIK = { ARBEIT: "Englischarbeit am 2. Dezember 2026", FERTIGKEITEN: FERTIGKEITEN.map(d => Object.assign({}, d, { gen: undefined })), TEXTE,
  aufgabe, pruefe, sekunden, aAn, kurzantwort, praepSvg, LESETEXT, HOER1, HOER2, _intern: { LT, LESE_RW, LESE_KA, LESE_FW, H1_MC, H1_RW, H1_LUE, H2_KA, H2_FW, AAN_SAETZE, HINWEISE, KL, SCHREIB, schreibFehler } };
if (typeof module !== "undefined" && module.exports) module.exports = G.GRAMMATIK;
})(typeof window !== "undefined" ? window : globalThis);
