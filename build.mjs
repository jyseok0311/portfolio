// content.js를 고친 뒤 "node build.mjs"를 한 번 실행한다.
// 검색 로봇과 메신저 미리보기가 읽을 수 있도록 index.html 본문, project/<id>/ 페이지, sitemap.xml을 다시 만든다.
// 화면에 보이는 내용은 content.js에서 바로 읽으므로, 이 작업을 잊어도 홈페이지는 그대로 동작한다.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";

const HOME = "https://jyseok-portfolio.vercel.app/";
const read = (f) => readFileSync(new URL(f, import.meta.url), "utf8").replaceAll("\r\n", "\n");
const write = (f, s) => writeFileSync(new URL(f, import.meta.url), s);
const window = {};
new Function("window", read("content.js"))(window);
const S = window.SITE;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const json = (o) => `<script type="application/ld+json">${JSON.stringify(o).replaceAll("<", "\\u003c")}</script>`;
const out = 'target="_blank" rel="noopener"';

let page = read("index.html");
const swap = (re, to) => {
  if (!re.test(page)) throw new Error(`index.html에서 찾지 못함: ${re}`);
  page = page.replace(re, to);
};
// 여는 태그는 두고 안쪽만 바꾼다. 안에 같은 태그가 겹치지 않는 요소에만 쓴다.
const fill = (tag, attr, html) => swap(new RegExp(`(<${tag}\\b[^>]*${attr}[^>]*>)[\\s\\S]*?(</${tag}>)`), (_, a, b) => a + html + b);

for (const [, tag, key] of page.matchAll(/<(\w+)[^>]*data-text="(\w+)"/g)) fill(tag, `data-text="${key}"`, esc(S[key]));
const meta = (p) => `<p class="p-meta"><span>${p.kind} 프로젝트</span><span>${esc(p.category)}</span><span>${p.year}</span></p>`;
fill("ul", 'id="project-list"', S.projects.map((p) => `
        <li><div class="project-text"><h3>${esc(p.title)}</h3><p class="p-sub">${esc(p.summary)}</p>${meta(p)}${p.coverNote && !p.image ? `<p class="p-note">그림: ${esc(p.coverNote)}</p>` : ""}<div class="p-acts"><a class="button" href="project/${p.id}/" aria-label="${esc(p.title)} 자세히 보기">자세히 보기</a></div></div></li>`).join("") + "\n      ");
fill("ol", 'id="career-list"', S.career.map((c) => `
          <li><span>${esc(c.period)}</span><div><strong>${esc(c.title)}</strong><span>${esc(c.detail)}</span></div></li>`).join("") + "\n        ");
fill("ul", 'id="posts"', S.posts.map((p) => `
        <li>${p.url ? `<a class="post-title" href="${esc(p.url)}">${esc(p.title)}</a>` : `<span class="post-title">${esc(p.title)}</span>`}<p>${esc(p.summary)}</p><div class="post-meta"><span>${esc(p.topic)}</span><span>${esc(p.date || "준비 중")}</span></div></li>`).join("") + "\n      ");
const person = { "@type": "Person", name: S.name, url: HOME, jobTitle: S.tagline, description: S.about,
  affiliation: { "@type": "CollegeOrUniversity", name: "부산대학교" }, sameAs: S.links.map((l) => l.url) };
swap(/<!-- 검색용 정보 -->.*/, () => `<!-- 검색용 정보 -->${json({ "@context": "https://schema.org", "@type": "ProfilePage", mainEntity: person })}`);
write("index.html", page);

const css = page.match(/styles\.css\?v=\d+/)[0];
const font = page.match(/<link rel="stylesheet" href="https:[^>]+>/)[0];
for (const p of S.projects) {
  const url = `${HOME}project/${p.id}/`, img = `images/share/${p.id}.jpg`;
  if (!existsSync(new URL(img, import.meta.url))) console.warn(`공유 그림 없음: ${img}`);
  const links = p.links || (p.link ? [{ label: "결과물 열기", url: p.link }] : []);
  const parts = [["풀려던 문제", p.problem], ["한 일", p.work], ["달라진 점", p.result]].filter((x) => x[1]);
  const html = `<!DOCTYPE html>
<html lang="ko">
<!-- build.mjs가 content.js로 만든 파일. 직접 고치지 않는다. -->
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#3a2147">
  <title>${esc(p.title)} | ${esc(S.name)} 포트폴리오</title>
  <meta name="description" content="${esc(p.summary)}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="ko_KR">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="${esc(S.name)} 포트폴리오">
  <meta property="og:title" content="${esc(p.title)}">
  <meta property="og:description" content="${esc(p.summary)}">
  <meta property="og:image" content="${HOME}${img}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(p.shotAlt || `${p.title} 소개 그림`)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/svg+xml" href="../../favicon.svg">
  <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
  ${font}
  <link rel="stylesheet" href="../../${css}">
  ${json({ "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, description: p.summary, url, image: HOME + img, dateCreated: p.year, inLanguage: "ko", creator: { "@type": "Person", name: S.name, url: HOME } })}
</head>
<body class="solo">
  <header class="header">
    <a class="brand" href="../../"><img class="logo" src="../../logo.svg" width="48" height="48" alt=""><span>${esc(S.tagline)}</span><strong>${esc(S.name)}</strong></a>
  </header>
  <main id="detail">
    <p class="solo-meta">${p.kind} 프로젝트, ${esc(p.category)}, ${p.year}년</p>
    <h1>${esc(p.title)}</h1>
    <p class="lead">${esc(p.summary)}</p>
${p.shot ? `    <img class="shot" src="../../${p.shot}" alt="${esc(p.shotAlt)}" width="1280" height="640">\n` : ""}${p.poster ? `    <a class="poster" href="../../${p.poster}" ${out}><img src="../../${p.poster}" alt="${esc(p.posterAlt)}" width="1400" height="1980"><span>포스터 크게 보기</span></a>\n` : ""}${parts.map(([h, t]) => `    <div class="part"><h2>${h}</h2><p>${esc(t)}</p></div>`).join("\n")}
${links.length ? `    <div class="detail-links">${links.map((l) => `<a class="button" href="${esc(l.url)}" ${out}>${esc(l.label)}</a>`).join("")}</div>\n` : ""}${p.press ? `    <h2 id="press">소개된 기사 ${p.press.length}건</h2>
    <ul class="press">${p.press.map((n) => `\n      <li><a href="${esc(n.url)}" ${out}><strong>${esc(n.title)}</strong><span>${esc(n.from)}</span><span>${n.date}</span></a></li>`).join("")}
    </ul>\n` : ""}    <p class="solo-more"><a class="button light" href="../../#projects">다른 프로젝트 보기</a></p>
  </main>
  <!-- 상세 창을 새로 고쳐 이 페이지가 열린 뒤 뒤로 가면, 주소만 바뀌지 않고 첫 화면이 다시 열리게 한다 -->
  <script>addEventListener("popstate", () => location.reload());</script>
</body>
</html>
`;
  mkdirSync(new URL(`project/${p.id}/`, import.meta.url), { recursive: true });
  write(`project/${p.id}/index.html`, html);
}
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["", ...S.projects.map((p) => `project/${p.id}/`)].map((u) => `  <url><loc>${HOME}${u}</loc></url>`).join("\n")}
</urlset>
`);
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${HOME}sitemap.xml\n`);
console.log(`${S.projects.length}개 프로젝트 페이지를 만들었습니다.`);
