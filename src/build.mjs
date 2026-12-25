// Run from the repository root. Serve the generated pages with any static host.
import { writeFileSync, existsSync } from "node:fs";
import {
  profile as me,
  socials,
  experience,
  education,
  skills,
  achievements,
  learning,
} from "./profile.mjs";
import { filters, projects } from "./projects.mjs";

const html = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const each = (items, render) => items.map(render).join("\n");
const icon = (name) =>
  `<svg aria-hidden="true" class="icon"><use href="/assets/icons.svg#${name}"/></svg>`;
const blank = 'target="_blank" rel="noopener noreferrer"';
const link = (url, label, cls = "btn") =>
  url
    ? `<a class="${cls}" href="${html(url)}" ${url.startsWith("https:") ? blank : ""}>${html(label)}</a>`
    : "";
const socialLinks = () =>
  `<div class="socials">${each(socials, ([label, id, url]) => `<a class="round ${id}" href="${html(url)}" title="${html(label)}" aria-label="${html(label)}" ${url.startsWith("https:") ? blank : ""}>${icon(id)}</a>`)}</div>`;
const place = [me.city, me.region, me.country].join(", ");
const tags = (items, cls = "") =>
  `<ul class="tags ${cls}">${each(items, (t) => `<li>${html(t)}</li>`)}</ul>`;
const certificate = (item) =>
  item.certificate
    ? `<a class="btn" href="${html(item.certificate)}" ${blank}>View certificate<span class="sr"> for ${html(item.title)} (new tab)</span> ↗</a>`
    : "";
const study = (p) => (p.study ? `/projects/${p.study}-case-study.html` : "");
const number = (i) => String(i + 1).padStart(2, "0");
const buttons = (p) =>
  link(p.live, p.demoLabel || "Live demo ↗") + link(p.repo, "GitHub ↗");
const cover = (p, eager = false) =>
  `<img width="960" height="960" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} alt="${html(p.alt)}" ${p.image ? `src="${html(p.image)}"` : `src="/img/web/${p.id}-960.webp" srcset="/img/web/${p.id}-480.webp 480w, /img/web/${p.id}-720.webp 720w, /img/web/${p.id}-960.webp 960w" sizes="${eager ? "(min-width: 50rem) 37vw, 92vw" : "auto, (min-width: 75rem) 30vw, (min-width: 48rem) 45vw, 92vw"}"`}>`;
const meta = (p) =>
  `<p class="eyebrow">${html(p.category)}${p.status ? " · " + html(p.status) : ""}</p>`;
function details(p, full = false) {
  const heading = full ? "h2" : "h3";
  function block(id, label, content, art) {
    const ill =
      full && art
        ? `<img loading="lazy" src="/img/web/${p.id}-${art}.webp" alt="" width="720" height="720">`
        : "";
    return `<section ${full ? `id="${id}"` : ""} class="part ${ill ? "split" : ""}"><div><${heading}>${label}</${heading}>${content}</div>${ill}</section>`;
  }
  return `${block("challenge", "The challenge", `<p>${html(p.problem)}</p>`, "challenge")}
    ${block("technical", "My approach", `<p>${html(p.solution)}</p>${p.tech ? tags(p.tech) : ""}`, "architecture")}
    ${block("features", p.status === "Concept" ? "Areas of exploration" : "Key features", `<ul>${each(p.features, (t) => `<li>${html(t)}</li>`)}</ul>`)}
    ${p.research ? block("research", "Research presentation", `<p>${html(p.research)}</p>`) : ""}
    ${p.screen ? `<figure><img width="1280" height="800" loading="lazy" src="${html(p.screen)}" alt="${html(p.screenAlt)}"><figcaption>${html(p.title)} · Application screenshot</figcaption></figure>` : ""}
    ${p.note ? `<p>${html(p.note)}</p>` : ""}
    <div class="row">${full ? link("/projects.html#portfolio", "All projects") : link(study(p), "Case study")}${buttons(p)}</div>`;
}
function card(p, i) {
  return `<article class="card project reveal ${p.featured ? "featured" : ""}" data-groups="${p.groups.map((g) => filters.indexOf(g)).join(" ")}">
  <div class="cover">${cover(p)}<span class="stamp">${number(i)}${p.featured ? " / Featured" : ""}</span></div>
  <div class="pad">${meta(p)}<h3>${html(p.title)}</h3><p>${html(p.summary)}</p>
    ${p.tech ? tags(p.tech) : ""}
    <div class="row"><button class="btn primary js" data-open="detail-${p.id}" aria-haspopup="dialog">Details<span class="sr"> for ${html(p.title)}</span></button>
      ${buttons(p)}
      ${p.study ? `<noscript>${link(study(p), "Case study")}</noscript>` : ""}</div>

  </div></article>`;
}
function projectDialog(p, i) {
  return `<dialog id="detail-${p.id}" aria-labelledby="title-${p.id}">
    ${closeBar("Project " + number(i))}<div class="pad">${meta(p)}<h2 id="title-${p.id}">${html(p.title)}</h2><p>${html(p.summary)}</p>${details(p)}</div></dialog>`;
}
function closeBar(title) {
  return `<div class="bar"><span class="eyebrow">[ ${title} ]</span><button data-close class="round" aria-label="Close" autofocus>${icon("close")}</button></div>`;
}
function portfolio(home) {
  return `<section class="section" id="${home ? "work" : "portfolio"}">
 <p class="eyebrow">[ ${home ? "Work" : "Portfolio"} ]</p>
 <h2>Selected Projects</h2>
 ${
   home
     ? `<div class="orbit js"><canvas id="planet" width="640" height="640" aria-hidden="true"></canvas>
 <div class="satellites">${each(projects.slice(0, 6), (p, i) => `<button class="btn" data-open="detail-${p.id}" aria-haspopup="dialog"><span>${number(i)}</span>${html(p.title)}</button>`)}</div></div>`
     : ""
 }
 <div class="filters row js" role="group" aria-label="Filter projects">${each(filters, (name, i) => `<button class="btn" data-filter="${i}" aria-pressed="${i === 0}">${html(name)}</button>`)}</div>
 <p class="sr" id="count" role="status"></p>
 <div class="grid">${each(projects, card)}</div>
 ${each(projects, projectDialog)}
 ${home ? link("/projects.html", "Project archive →", "text-link") : ""}</section>`;
}
function timeline(id, title, items) {
  return `<section id="${id}" class="section"><h2>${title}</h2>
 ${each(
   items,
   (
     item,
   ) => `<article class="timeline reveal"><p class="eyebrow">${html(item.dates)}${item.status ? " · " + html(item.status) : ""}</p>
 <h3>${html(item.title)}</h3><p class="sub">${html(item.org)}</p><p>${html(item.text)}</p></article>`,
 )}</section>`;
}
function awards() {
  return `<section id="achievements" class="section"><p class="eyebrow">[ Milestones ]</p><h2>Achievements &amp; Recognition</h2>
 <div class="awards">${each(
   achievements,
   (a) => `<article class="card pad reveal ${a.featured ? "prize" : ""}">
 ${icon(a.featured ? "trophy" : "medal")}<p class="eyebrow">${html(a.category)} · ${html(a.date)}</p><h3>${html(a.title)}</h3>
 <p class="sub">${html(a.detail)}</p><p>${html(a.text)}</p>
 <div class="row">${link(a.link, a.label, "text-link")}${certificate(a)}</div></article>`,
 )}</div>
 <h3 class="courses">Additional learning</h3>
 ${each(learning, (c) => `<div class="course"><div><h4>${html(c.title)}</h4><p>${html(c.detail)}</p></div>${certificate(c)}</div>`)}</section>`;
}
function homepage() {
  return `<section id="home" class="hero">
 <p class="eyebrow">[ ${html(me.title)} ]</p><h1>${me.name.split(" ").map(html).join("<br>")}</h1>
 <a class="btn hero-btn" href="#work">View My Work ↓</a>${socialLinks()}</section>
 ${portfolio(true)}
 <section class="section about split" id="about"><div class="reveal">
 <p class="eyebrow">[ About me ]</p><h2>Creating Intelligence,<br>Solving Problems.</h2>
 ${each(me.bio, (t) => `<p>${html(t)}</p>`)}
 ${me.resume ? `<a class="btn" href="${html(me.resume)}" download>Download résumé ↓</a>` : ""}</div>
 <figure><img src="/img/web/zahed.webp" alt="Portrait of ${html(me.name)}" width="480" height="480" loading="lazy"><figcaption>${html(me.status)}</figcaption></figure></section>
 ${timeline("experience-section", "Experience", experience)}
 ${awards()}
 ${timeline("learning-section", "Education", education)}
 <section id="skills-section" class="section"><h2>My Skills</h2>${tags(skills, "cloud")}</section>`;
}
function contact() {
  return `<section id="contact" class="section contact">
 <h2 class="reveal">Let’s build<br><span>the future</span></h2>
 <div class="row">${link(me.calendar, "Schedule a call ↗", "btn qr")}${link("mailto:" + me.email, "Email me")}</div>
 ${socialLinks()}
 <form action="mailto:${html(me.email)}" class="js">
 <h3>Write to me</h3>
 <p id="hint">Open a draft in your email app, then review and send it there.</p>
 <div class="fields">
 <label>Name<input required name="name" autocomplete="name" maxlength="80" pattern=".*\\S.*"></label>
 <label>Email<input required type="email" name="email" autocomplete="email" maxlength="180"></label></div>
 <label>Message<textarea required name="message" rows="4" maxlength="1000"></textarea></label>
 <button class="btn primary" aria-describedby="hint">Open email draft ↗</button>
 <p role="status"></p></form>${greetingStrip}</section>`;
}

const nav = [
  ["home", "Home", "home"],
  ["work", "Projects", "code"],
  ["about", "About", "user"],
  ["experience-section", "Experience"],
  ["achievements", "Achievements", "trophy"],
  ["learning-section", "Education"],
  ["skills-section", "Skills"],
  ["contact", "Contact", "contact"],
];
function header(home) {
  const dest = (id) =>
    id === "contact" || home
      ? "#" + id
      : id === "work"
        ? "/projects.html#portfolio"
        : "/#" + id;
  return `<a class="skip" href="#main">Skip to content</a>
 <div class="sky" aria-hidden="true"><canvas id="field"></canvas></div><div class="cursor"></div>
 <header><div class="wrap bar"><a class="logo" href="${dest("home")}">${html(me.name)}</a>
 <nav class="desktop" aria-label="Main">${each(
   nav.filter(([id]) =>
     ["work", "about", "achievements", "contact"].includes(id),
   ),
   ([id, label]) => link(dest(id), label, "navlink"),
 )}</nav>
 <div class="controls js"><button class="round" id="motion" aria-label="Pause animation" title="Pause animation">${icon("pause")}</button>
 <button class="round" data-open="menu" aria-haspopup="dialog" aria-label="Open navigation">${icon("menu")}</button></div></div></header>
 <dialog id="menu" aria-label="Navigation">${closeBar("Menu")}<nav aria-label="All sections">${each(nav, ([id, label]) => link(dest(id), label, "navlink"))}${link("/projects.html", "Project archive", "navlink")}</nav>${socialLinks()}</dialog>
 <aside aria-label="Shortcuts"><div class="tracker" aria-hidden="true">${icon("rocket")}</div>
 ${each(
   nav.filter(([, , icon]) => icon),
   ([id, label, key]) =>
     `<a class="round" href="${dest(id)}" aria-label="${label}" title="${label}">${icon(key)}</a>`,
 )}
 ${socialLinks()}</aside>`;
}
for (const p of projects) {
  if (!/^[a-z0-9-]+$/.test(p.id) || (p.study && !/^[a-z0-9-]+$/.test(p.study)))
    throw Error("Invalid project ID or case study slug");
  if (p.groups.some((group) => !filters.includes(group)))
    throw Error("Unknown filter on " + p.id);
}
const pages = [];
const greetings = [
  "Hello",
  "Hola",
  "Bonjour",
  "Namaste",
  "Ciao",
  "Konnichiwa",
  "Guten Tag",
  "Salam",
];
const greetingStrip =
  '<div class="greetings" aria-hidden="true"><span>' +
  greetings.concat(greetings).map(html).join(" · ") +
  " · </span></div>";
function page(path, title, description, body) {
  const home = path === "/";
  const canonical = new URL(path, me.url).href;
  const preview = me.url + "img/web/preview.jpg";
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: me.name,
    url: me.url,
    jobTitle: me.title,
    description: me.status,
    image: me.url + "img/web/zahed.webp",
    address: {
      "@type": "PostalAddress",
      addressLocality: me.city,
      addressRegion: me.region,
      addressCountry: "IN",
    },
    sameAs: socials.map((s) => s[2]).filter((u) => u.startsWith("https:")),
  };
  const head = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#050505">
${home ? '<meta name="google-site-verification" content="VXLo4gLZeNDdngOj-u3l6BqsnrGMrJ6OXIa1nsyDUSk">' : ""}
<title>${html(title)}</title>
<meta name="description" content="${html(description)}">
<meta name="author" content="${html(me.name)}">
<link rel="canonical" href="${canonical}">
<link rel="icon" type="image/png" href="/img/web/favicon.png">
<link rel="apple-touch-icon" href="/img/web/apple.png">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical}">
<meta property="og:site_name" content="${html(me.name)} Portfolio">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${each(
  Object.entries({
    title,
    description,
    image: preview,
    "image:alt": me.name + " · " + me.title,
  }),
  ([key, v]) => `<meta property="og:${key}" content="${html(v)}">
<meta name="twitter:${key}" content="${html(v)}">`,
)}
${home ? `<script type="application/ld+json">${JSON.stringify(person).replaceAll("<", "\\u003c")}</script>` : ""}
<link rel="preload" href="/assets/fonts/pixelify-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
<script defer src="/assets/site.js"></script>
</head>`;
  const content = `${head}
<!-- Generated by src/build.mjs. Edit the source modules. -->
<body>${header(home)}
<main class="wrap" id="main" tabindex="-1">${body}
${contact()}</main>
<footer class="wrap"><span>© ${new Date().getFullYear()} ${html(me.name)}</span>${socialLinks()}
<div>${html(place)}<br><span id="local-time"></span></div></footer>
</body></html>\n`;
  pages.push({ path, canonical, content: content.replace(/[ \t]+$/gm, "") });
}

page(
  "/",
  me.name + " | " + me.title + " & AI Developer",
  "Explore " +
    me.name +
    "’s AI and machine learning projects, research on HealixAI, engineering internships and education in " +
    me.city +
    ", " +
    me.country +
    ".",
  homepage(),
);
page(
  "/projects.html",
  "Selected Projects | " + me.name,
  "Explore machine learning, natural language processing, data science and AI web applications by " +
    me.name +
    ".",
  `<section id="projects" class="intro"><p class="eyebrow">[ ${html(me.title)} ]</p><h1>My<br>Projects</h1>
 <p>Explore my work in machine learning, language processing and agentic AI, from early concepts to working web apps.</p>
 ${link("#portfolio", "Explore ↓")}</section>${portfolio(false)}`,
);
for (const p of projects.filter((p) => p.study)) {
  page(
    study(p),
    p.title + " | " + me.name,
    p.summary,
    `<article id="index" class="study"><div id="overview" class="intro split"><div>${meta(p)}
 <h1>${html(p.title)}</h1><p>${html(p.summary)}</p><div class="row">${buttons(p)}</div></div>${cover(p, true)}</div>${details(p, true)}</article>`,
  );
}
if (new Set(projects.map((p) => p.id)).size !== projects.length)
  throw Error("Duplicate project ID");
if (new Set(pages.map((p) => p.path)).size !== pages.length)
  throw Error("Duplicate page URL");
for (const { content } of pages) {
  for (const [, file] of content.matchAll(
    /(?:href="|src="|srcset="|, )(\/[\w./-]+)(?="|#| \d+w)/g,
  )) {
    if (!pages.some((p) => p.path === file) && !existsSync("." + file))
      throw Error("Missing asset " + file);
  }
}
for (const { path, content } of pages) {
  writeFileSync(path === "/" ? "index.html" : "." + path, content);
}
writeFileSync(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${each(pages, (p) => `  <url><loc>${p.canonical}</loc></url>`)}
</urlset>\n`,
);
writeFileSync(
  "robots.txt",
  `User-agent: *\nAllow: /\nSitemap: ${me.url}sitemap.xml\n`,
);
console.log("Generated", pages.length, "pages, sitemap.xml and robots.txt.");
