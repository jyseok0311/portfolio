(() => {
  const S = window.SITE;
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 태그를 글자로 다루기 위해 innerHTML 대신 요소를 직접 만든다.
  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };
  document.title = `${S.name} 포트폴리오`;
  document.querySelectorAll("[data-text]").forEach((n) => { n.textContent = S[n.dataset.text]; });

  const picture = (p) => el("img", { className: "picture", src: p.image, alt: `${p.title} 화면`, loading: "lazy" });

  // 프로젝트 상세
  const openProject = (p) => {
    $("detail-meta").textContent = `${p.category}, ${p.year}년`;
    $("detail-title").textContent = p.title;
    const body = $("detail-body");
    body.replaceChildren(...(p.image ? [picture(p)] : []), el("p", { className: "lead", textContent: p.summary }));
    [["풀려던 문제", p.problem], ["한 일", p.work], ["달라진 점", p.result]].forEach(([h, text]) => {
      if (text) body.append(el("h3", { textContent: h }), el("p", { textContent: text }));
    });
    const links = p.links || (p.link ? [{ label: "결과물 열기", url: p.link }] : []);
    if (links.length) body.append(el("div", { className: "detail-links" }, ...links.map((l) =>
      el("a", { className: "button", href: l.url, target: "_blank", rel: "noopener", textContent: l.label }))));
    $("detail").showModal();
  };

  // 입자 무대: 화면 가운데에 가장 가까운 구역을 알려 주면 입자가 그 모양으로 모인다.
  const stage = $("stage");
  const post = (m) => stage.contentWindow?.postMessage(m, "*");
  let queued = false;
  const syncScene = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const vh = innerHeight, mid = vh / 2;
      let best = null;
      document.querySelectorAll("[data-scene]").forEach((n) => {
        const r = n.getBoundingClientRect();
        const from = r.top + mid, to = r.bottom - mid;
        // 화면보다 긴 구역은 지나는 동안 모양이 제자리에 머문다.
        const at = from < to ? Math.min(to, Math.max(from, mid)) : (r.top + r.bottom) / 2;
        const p = (at - mid) / vh;
        if (!best || Math.abs(p) < Math.abs(best.p)) best = { scene: n.dataset.scene, p, about: n.id === "about" };
      });
      // 좁은 화면의 소개는 글이 화면을 채우므로 나선 대신 옅은 배경 입자를 쓴다.
      if (best?.about && innerWidth <= 860) best.scene = "field";
      if (best) post(best);
      document.body.classList.toggle("on-hero", scrollY < $("top").offsetHeight - 72);
    });
  };
  addEventListener("scroll", syncScene, { passive: true });
  addEventListener("resize", syncScene);
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") post({ move: [e.clientX, e.clientY, Math.hypot(e.movementX, e.movementY)] });
  }, { passive: true });
  // 버튼, 링크, 창이 아닌 곳을 누르면 입자가 소리를 낸다. 마우스는 누르는 동안 이어지고, 손가락은 두드릴 때마다 울린다.
  const quiet = (e) => e.button !== 0 || e.target.closest("a, button, input, label, dialog") || e.clientX >= document.documentElement.clientWidth;
  let pressing = false;
  const lift = () => { if (pressing) { pressing = false; post({ up: true }); } };
  addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || quiet(e)) return;
    pressing = true;
    post({ down: [e.clientX, e.clientY] });
  });
  ["pointerup", "pointercancel", "blur"].forEach((n) => addEventListener(n, lift));
  addEventListener("pointermove", (e) => { if (!e.buttons) lift(); }, { passive: true });
  addEventListener("click", (e) => {
    if (e.pointerType && e.pointerType !== "mouse" && !quiet(e)) post({ tap: [e.clientX, e.clientY] });
  });
  addEventListener("message", (e) => {
    if (e.source !== stage.contentWindow) return;
    if (e.data?.ready) syncScene();
    if (typeof e.data?.paused === "boolean") {
      $("motion").setAttribute("aria-label", e.data.paused ? "움직임 켜기" : "움직임 멈추기");
      $("motion-row").textContent = e.data.paused ? "움직임과 소리 켜기" : "움직임과 소리 끄기";
      $("motion").querySelector("path").setAttribute("d", e.data.paused ? "M8 5l11 7-11 7z" : "M8 5v14M16 5v14");
    }
  });
  stage.addEventListener("load", syncScene);
  $("motion").onclick = $("motion-row").onclick = () => post({ toggle: true });

  // 프로젝트 목록과 분야 필터
  const showProjects = (category) => {
    $("project-list").replaceChildren(...S.projects
      .filter((p) => category === "전체" || p.category === category)
      .map((p) => {
        const more = el("button", { type: "button", className: "button", textContent: "자세히 보기" });
        more.setAttribute("aria-label", `${p.title} 자세히 보기`);
        more.onclick = () => openProject(p);
        const li = el("li", {},
          el("div", { className: "project-text" },
            el("h3", { textContent: p.title }),
            el("p", { className: "p-sub", textContent: p.summary }),
            el("p", { className: "p-meta" }, el("span", { textContent: p.category }), el("span", { textContent: p.year })),
            more));
        if (p.image) li.append(picture(p));
        li.dataset.scene = p.image ? "field" : p.cover;
        // 물결, 점, 나선은 왼쪽에 모이므로 글을 오른쪽에 둔다.
        if (["ripple", "dots", "helix"].includes(p.cover)) li.classList.add("right");
        return li;
      }));
    syncScene();
  };
  ["전체", ...new Set(S.projects.map((p) => p.category))].forEach((c, i) => {
    const b = el("button", { type: "button", textContent: c });
    b.setAttribute("aria-pressed", String(i === 0));
    b.onclick = () => {
      [...$("filters").children].forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      showProjects(c);
    };
    $("filters").append(b);
  });
  showProjects("전체");

  // 경력, 글, 연락처
  S.career.forEach((c) => $("career-list").append(el("li", {},
    el("span", { textContent: c.period }),
    el("div", {}, el("strong", { textContent: c.title }), el("span", { textContent: c.detail })))));

  S.posts.forEach((p) => $("posts").append(el("li", {},
    p.url
      ? el("a", { className: "post-title", href: p.url, textContent: p.title })
      : el("span", { className: "post-title", textContent: p.title }),
    el("p", { textContent: p.summary }),
    el("div", { className: "post-meta" },
      el("span", { textContent: p.topic }),
      el("span", { textContent: p.date || "준비 중" })))));

  $("mail").href = `mailto:${S.email}`;
  $("mail").textContent = S.email;
  $("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(S.email);
      $("copy-status").textContent = "주소를 복사했습니다.";
    } catch {
      $("copy-status").textContent = "복사하지 못했습니다. 주소를 직접 선택해 복사하세요.";
    }
  };
  $("copyright").textContent = `© ${new Date().getFullYear()} ${S.name}`;
  S.links.forEach((l) => $("links").append(el("a", { href: l.url, target: "_blank", rel: "noopener", textContent: l.label })));

  // 메뉴
  const nav = $("nav");
  const small = matchMedia("(max-width: 860px)");
  const menuButton = document.querySelector(".menu-button");
  const drops = [...document.querySelectorAll(".drop")];
  const setDrop = (drop, open) => {
    drop.querySelector("button").setAttribute("aria-expanded", String(open));
    drop.querySelector(".drop-panel").classList.toggle("open", open);
  };
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    // 메뉴가 화면을 덮는 동안 뒤쪽은 움직이거나 선택되지 않게 한다.
    document.documentElement.classList.toggle("menu-open", open);
    [$("main"), $("contact"), $("motion"), stage].forEach((n) => { n.inert = open; });
  };
  const closeAll = () => { drops.forEach((d) => setDrop(d, false)); setMenu(false); };

  S.projects.forEach((p) => {
    const a = el("a", { href: "#projects", textContent: p.title });
    a.onclick = () => openProject(p);
    $("drop-projects").append(a);
  });
  // 지금 화면 가운데에 있는 구역을 메뉴에 표시한다.
  const marks = [...nav.querySelectorAll("[data-for]")];
  const watch = new IntersectionObserver((list) => list.forEach((i) => {
    const m = marks.find((n) => n.dataset.for === i.target.id);
    m.classList.toggle("here", i.isIntersecting);
    if (i.isIntersecting) m.setAttribute("aria-current", "true"); else m.removeAttribute("aria-current");
  }), { rootMargin: "-50% 0px -50% 0px" });
  marks.forEach((m) => watch.observe($(m.dataset.for)));
  drops.forEach((d) => {
    const b = d.querySelector("button");
    b.onclick = () => {
      // 휴대전화에서는 펼치지 않고 그 구역으로 바로 간다.
      if (small.matches) {
        closeAll();
        $(b.dataset.for).scrollIntoView();
        return;
      }
      const open = b.getAttribute("aria-expanded") !== "true";
      drops.forEach((x) => setDrop(x, x === d && open));
    };
  });
  small.addEventListener("change", closeAll);
  menuButton.onclick = () => setMenu(!nav.classList.contains("open"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) closeAll(); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".header")) closeAll(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const opened = nav.querySelector('.drop > button[aria-expanded="true"]');
    const menuOpen = nav.classList.contains("open");
    closeAll();
    if (menuOpen) menuButton.focus(); else opened?.focus();
  });

  // 검색
  const items = [
    ...S.projects.map((p) => ({
      title: p.title, note: `프로젝트, ${p.category}`,
      text: [p.title, p.category, p.summary, p.problem, p.work, p.result].join(" "),
      go: () => openProject(p)
    })),
    ...S.posts.map((p) => ({
      title: p.title, note: `연구, ${p.topic}`,
      text: [p.title, p.topic, p.summary].join(" "),
      go: () => { if (p.url) location.href = p.url; else $("writing").scrollIntoView(); }
    }))
  ];
  const runSearch = () => {
    const q = $("search-input").value.trim().toLowerCase();
    const found = q ? items.filter((i) => i.text.toLowerCase().includes(q)) : [];
    $("search-results").replaceChildren(...found.map((i) => {
      const b = el("button", { type: "button" }, i.title, el("small", { textContent: i.note }));
      b.onclick = () => { $("search").close(); i.go(); };
      return el("li", {}, b);
    }));
    $("search-status").textContent = !q ? "" : found.length
      ? `${found.length}건을 찾았습니다.`
      : "맞는 항목이 없습니다. 더 짧은 낱말로 찾아보세요.";
  };
  $("open-search").onclick = () => {
    closeAll();
    $("search-input").value = "";
    runSearch();
    $("search").showModal();
    $("search-input").focus();
  };
  $("search-input").oninput = runSearch;

  document.querySelectorAll("dialog").forEach((d) => {
    d.querySelector("[data-close]").onclick = () => d.close();
    d.addEventListener("click", (e) => {
      const r = d.getBoundingClientRect();
      const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (e.target === d && outside) d.close();
    });
  });
})();
