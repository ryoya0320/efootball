import fs from "node:fs";
import path from "node:path";

const ROOT = "/workspace";
const OUT_DIR = path.join(ROOT, "public/players");
const META_PATH = path.join(ROOT, "src/data/photoCredits.json");
const UA = "OrbitElevenPhotoBot/1.0 (https://github.com/ryoya0320/efootball; license verification for a personal game)";

const footballers = [
  ["neuer", "Manuel Neuer"],
  ["buffon", "Gianluigi Buffon"],
  ["casillas", "Iker Casillas"],
  ["courtois", "Thibaut Courtois"],
  ["alisson", "Alisson Becker"],
  ["terstegen", "Marc-André ter Stegen"],
  ["oblak", "Jan Oblak"],
  ["ederson", "Ederson (footballer, born 1993)"],
  ["donnarumma", "Gianluigi Donnarumma"],
  ["lloris", "Hugo Lloris"],
  ["navas", "Keylor Navas"],
  ["degea", "David de Gea"],
  ["pickford", "Jordan Pickford"],
  ["sommer", "Yann Sommer"],
  ["martinez-emi", "Emiliano Martínez"],
  ["vandijk", "Virgil van Dijk"],
  ["maldini", "Paolo Maldini"],
  ["ramos", "Sergio Ramos"],
  ["pique", "Gerard Piqué"],
  ["dias", "Rúben Dias"],
  ["marquinhos", "Marquinhos"],
  ["rudiger", "Antonio Rüdiger"],
  ["saliba", "William Saliba"],
  ["chiellini", "Giorgio Chiellini"],
  ["thiago-silva", "Thiago Silva"],
  ["varane", "Raphaël Varane"],
  ["maguire", "Harry Maguire"],
  ["stones", "John Stones"],
  ["laporte", "Aymeric Laporte"],
  ["roberto-carlos", "Roberto Carlos"],
  ["cafu", "Cafu"],
  ["davies", "Alphonso Davies"],
  ["robertson", "Andrew Robertson"],
  ["theo", "Theo Hernández"],
  ["cancelo", "João Cancelo"],
  ["hakimi", "Achraf Hakimi"],
  ["taa", "Trent Alexander-Arnold"],
  ["walker", "Kyle Walker"],
  ["alba", "Jordi Alba"],
  ["carvajal", "Dani Carvajal"],
  ["shaw", "Luke Shaw"],
  ["james", "Reece James (footballer, born 1999)"],
  ["hernandez-lucas", "Lucas Hernández"],
  ["rodri", "Rodri (footballer, born 1996)"],
  ["makelele", "Claude Makélélé"],
  ["casemiro", "Casemiro"],
  ["rice", "Declan Rice"],
  ["kante", "N'Golo Kanté"],
  ["busquets", "Sergio Busquets"],
  ["fabinho", "Fabinho (footballer, born 1993)"],
  ["partey", "Thomas Partey"],
  ["zidane", "Zinedine Zidane"],
  ["iniesta", "Andrés Iniesta"],
  ["xavi", "Xavi"],
  ["modric", "Luka Modrić"],
  ["kroos", "Toni Kroos"],
  ["debruyne", "Kevin De Bruyne"],
  ["bellingham", "Jude Bellingham"],
  ["pedri", "Pedri"],
  ["gavi", "Gavi (footballer)"],
  ["odegaard", "Martin Ødegaard"],
  ["bruno", "Bruno Fernandes"],
  ["pogba", "Paul Pogba"],
  ["thiago", "Thiago Alcântara"],
  ["gundogan", "İlkay Gündoğan"],
  ["valverde", "Federico Valverde"],
  ["barella", "Nicolò Barella"],
  ["mount", "Mason Mount"],
  ["kovacic", "Mateo Kovačić"],
  ["ronaldinho", "Ronaldinho"],
  ["henry", "Thierry Henry"],
  ["ronaldo-nazario", "Ronaldo (Brazilian footballer)"],
  ["messi", "Lionel Messi"],
  ["c-ronaldo", "Cristiano Ronaldo"],
  ["neymar", "Neymar"],
  ["mbappe", "Kylian Mbappé"],
  ["haaland", "Erling Haaland"],
  ["salah", "Mohamed Salah"],
  ["mane", "Sadio Mané"],
  ["vinicius", "Vinícius Júnior"],
  ["saka", "Bukayo Saka"],
  ["son", "Son Heung-min"],
  ["leao", "Rafael Leão"],
  ["dembele", "Ousmane Dembélé"],
  ["kane", "Harry Kane"],
  ["lewa", "Robert Lewandowski"],
  ["benzema", "Karim Benzema"],
  ["suarez", "Luis Suárez"],
  ["lautaro", "Lautaro Martínez"],
  ["osimhen", "Victor Osimhen"],
  ["griezmann", "Antoine Griezmann"],
  ["hazard", "Eden Hazard"],
  ["bale", "Gareth Bale"],
  ["robben", "Arjen Robben"],
  ["ribery", "Franck Ribéry"],
  ["sterling", "Raheem Sterling"],
  ["foden", "Phil Foden"],
  ["musiala", "Jamal Musiala"],
  ["wirtz", "Florian Wirtz"],
  ["rashford", "Marcus Rashford"],
  ["jesus", "Gabriel Jesus"],
  ["firmino", "Roberto Firmino"],
  ["giroud", "Olivier Giroud"],
  ["werner", "Timo Werner"],
  ["pulisic", "Christian Pulisic"],
  ["diaz", "Luis Díaz (footballer, born 1997)"],
  ["martinelli", "Gabriel Martinelli"],
  ["kvara", "Khvicha Kvaratskhelia"],
  ["osimhen2", "Dušan Vlahović"],
  ["lukaku", "Romelu Lukaku"],
  ["icardi", "Mauro Icardi"],
  ["morata", "Álvaro Morata"],
  ["grealish", "Jack Grealish"],
  ["mahrez", "Riyad Mahrez"],
  ["di-maria", "Ángel Di María"],
  ["bernardo", "Bernardo Silva"],
  ["kimmich", "Joshua Kimmich"],
  ["alaba", "David Alaba"],
  ["kounde", "Jules Koundé"],
  ["dias2", "Joško Gvardiol"],
  ["bastoni", "Alessandro Bastoni"],
  ["hakimi2", "Noussair Mazraoui"],
  ["dimarco", "Federico Dimarco"],
  ["trippier", "Kieran Trippier"],
];

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchRetry(url, asJson = true) {
  for (let i = 0; i < 6; i++) {
    const res = await fetch(url, { headers: { "User-Agent": UA, Accept: asJson ? "application/json" : "*/*" } });
    if (res.status === 429 || res.status >= 500) {
      await sleep(1500 * (i + 1));
      continue;
    }
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    return asJson ? res.json() : res;
  }
  throw new Error(`retry failed ${url}`);
}

function stripHtml(s) {
  return String(s || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#\d+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function licenseOk(shortName, usage) {
  const text = `${shortName} ${usage}`.toLowerCase();
  if (/cc[- ]by[- ]nc|cc[- ]by[- ]nd|noncommercial|non-commercial|no derivatives|fair use|all rights reserved/.test(text)) {
    return false;
  }
  return (
    /cc[- ]?by[- ]sa/.test(text) ||
    /cc[- ]?by(?![- ]nc)(?![- ]nd)/.test(text) ||
    /cc0/.test(text) ||
    /public domain/.test(text) ||
    /^pd/.test(shortName.toLowerCase())
  );
}

function licenseUrl(shortName, url) {
  if (url) return url;
  const s = shortName.toLowerCase();
  if (s.includes("cc0")) return "https://creativecommons.org/publicdomain/zero/1.0/";
  if (s.includes("public domain") || s.startsWith("pd")) return "https://creativecommons.org/publicdomain/mark/1.0/";
  if (s.includes("by-sa 4")) return "https://creativecommons.org/licenses/by-sa/4.0/";
  if (s.includes("by-sa 3")) return "https://creativecommons.org/licenses/by-sa/3.0/";
  if (s.includes("by-sa 2.5")) return "https://creativecommons.org/licenses/by-sa/2.5/";
  if (s.includes("by-sa 2")) return "https://creativecommons.org/licenses/by-sa/2.0/";
  if (s.includes("by 4")) return "https://creativecommons.org/licenses/by/4.0/";
  if (s.includes("by 3")) return "https://creativecommons.org/licenses/by/3.0/";
  if (s.includes("by 2.0")) return "https://creativecommons.org/licenses/by/2.0/";
  if (s.includes("by 2")) return "https://creativecommons.org/licenses/by/2.0/";
  return "";
}

async function wikiPageImages(titles) {
  const map = new Map();
  for (let i = 0; i < titles.length; i += 40) {
    const chunk = titles.slice(i, i + 40);
    const url =
      "https://en.wikipedia.org/w/api.php?" +
      new URLSearchParams({
        action: "query",
        titles: chunk.join("|"),
        prop: "pageimages",
        piprop: "name",
        format: "json",
        redirects: "1",
      });
    const data = await fetchRetry(url);
    const normalized = new Map((data.query.normalized || []).map((n) => [n.to, n.from]));
    const redirects = new Map((data.query.redirects || []).map((n) => [n.to, n.from]));
    for (const page of Object.values(data.query.pages)) {
      if (!page.pageimage) continue;
      const original = redirects.get(page.title) || normalized.get(page.title) || page.title;
      map.set(original, page.pageimage);
      map.set(page.title, page.pageimage);
    }
    await sleep(400);
  }
  return map;
}

async function commonsSearch(query) {
  const url =
    "https://commons.wikimedia.org/w/api.php?" +
    new URLSearchParams({
      action: "query",
      list: "search",
      srsearch: `${query} filetype:bitmap`,
      srnamespace: "6",
      srlimit: "6",
      format: "json",
    });
  const data = await fetchRetry(url);
  return (data.query?.search || []).map((s) => s.title.replace(/^File:/, ""));
}

async function commonsInfo(fileName) {
  const url =
    "https://commons.wikimedia.org/w/api.php?" +
    new URLSearchParams({
      action: "query",
      titles: `File:${fileName}`,
      prop: "imageinfo",
      iiprop: "url|mime|extmetadata|size",
      iiurlwidth: "480",
      format: "json",
    });
  const data = await fetchRetry(url);
  const page = Object.values(data.query.pages)[0];
  const info = page?.imageinfo?.[0];
  if (!info) return null;
  const meta = info.extmetadata || {};
  const license = stripHtml(meta.LicenseShortName?.value || meta.License?.value || "");
  const usage = stripHtml(meta.UsageTerms?.value || "");
  const author = stripHtml(meta.Artist?.value || meta.Credit?.value || "Unknown");
  return {
    fileName,
    mime: info.mime || "",
    thumbUrl: info.thumburl || info.url,
    fileUrl: info.url,
    descriptionUrl: info.descriptionurl,
    license,
    usage,
    author,
    licenseUrl: licenseUrl(license, meta.LicenseUrl?.value || ""),
  };
}

async function verifyFilePage(descriptionUrl, expectedLicense) {
  const res = await fetchRetry(descriptionUrl, false);
  const html = await res.text();
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const lower = text.toLowerCase();
  const expected = expectedLicense.toLowerCase();
  const found =
    lower.includes(expected) ||
    lower.includes(expected.replace("cc ", "creative commons ")) ||
    (expected.includes("by-sa") && lower.includes("share alike")) ||
    (expected.includes("cc0") && lower.includes("cc0")) ||
    (expected.includes("public domain") && lower.includes("public domain"));
  return { ok: found, shareAlike: /share.?alike|by-sa/i.test(text) };
}

async function download(url, dest) {
  const res = await fetchRetry(url, false);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
}

async function evaluateCandidate(fileName) {
  if (!/\.(jpe?g|png|webp)$/i.test(fileName)) return null;
  const info = await commonsInfo(fileName);
  await sleep(250);
  if (!info) return null;
  if (!licenseOk(info.license, info.usage)) return null;
  if (!info.licenseUrl) return null;
  const verified = await verifyFilePage(info.descriptionUrl, info.license);
  await sleep(250);
  if (!verified.ok) return null;
  return { info, verified };
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const credits = {};
const fallback = [];
const pageImages = await wikiPageImages(footballers.map(([, title]) => title));

for (const [id, title] of footballers) {
  process.stdout.write(`Looking up ${id}... `);
  try {
    const candidates = [];
    const pageImage = pageImages.get(title);
    if (pageImage) candidates.push(pageImage);
    let picked = null;
    for (const fileName of candidates) {
      picked = await evaluateCandidate(fileName);
      if (picked) break;
    }
    if (!picked) {
      const searched = await commonsSearch(title);
      await sleep(300);
      for (const fileName of searched) {
        if (candidates.includes(fileName)) continue;
        picked = await evaluateCandidate(fileName);
        if (picked) break;
      }
    }
    if (!picked) {
      console.log("fallback");
      fallback.push({ id, title, reason: "no suitably licensed Commons photo verified" });
      continue;
    }
    const ext = picked.info.mime.includes("png") ? "png" : "jpg";
    const dest = path.join(OUT_DIR, `${id}.${ext}`);
    await download(picked.info.thumbUrl, dest);
    credits[id] = {
      file: `players/${id}.${ext}`,
      author: picked.info.author,
      license: picked.info.license,
      licenseUrl: picked.info.licenseUrl,
      sourceFileUrl: picked.info.descriptionUrl,
      originalUrl: picked.info.fileUrl,
      shareAlike: /sa/i.test(picked.info.license) || picked.verified.shareAlike,
      changes: "Resized thumbnail from Wikimedia Commons for in-game display.",
    };
    console.log(`${picked.info.license} | ${picked.info.fileName}`);
  } catch (err) {
    console.log(`error ${err.message}`);
    fallback.push({ id, title, reason: String(err.message) });
  }
}

fs.writeFileSync(META_PATH, JSON.stringify({ credits, fallback }, null, 2));
console.log(`\nPhotos: ${Object.keys(credits).length}, fallback: ${fallback.length}`);
