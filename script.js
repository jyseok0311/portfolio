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

  // 상세 창을 열면 주소가 project/<id>/로 바뀌므로, 그림 주소는 처음 주소를 기준으로 정해 둔다.
  const ROOT = new URL(".", location.href).href;
  const file = (f) => new URL(f, ROOT).href;
  document.querySelector('link[rel="icon"]').href = file("favicon.svg");
  const picture = (p) => el("img", { className: "picture", src: file(p.image), alt: `${p.title} 화면`, loading: "lazy" });

  // 뒤로 가기: 창이나 메뉴를 열 때 방문 기록을 하나 남겨, 뒤로 가면 페이지를 떠나지 않고 열린 것만 닫는다.
  const layer = () => history.state?.layer;
  const enter = (id, hash) => {
    layered = true;
    const here = location.pathname + location.search, url = hash || here;
    if (layer()) return history.replaceState({ layer: id }, "", url);
    // 주소에 #contact 같은 자리가 남아 있으면 닫을 때 화면이 그리로 튀므로 지운다.
    history.replaceState(null, "", here);
    history.scrollRestoration = "manual";
    history.pushState({ layer: id }, "", url);
  };
  // 이어서 다른 창이 열리거나 다른 구역으로 옮겨 가면 기록이 이미 바뀌어 있으므로 그대로 둔다.
  const leave = (id) => setTimeout(() => {
    if (layer() === id) history.back(); else if (!layer()) { layered = false; history.scrollRestoration = "auto"; }
  });
  // 닫히면서 브라우저가 화면 위치를 바꾸지 않도록, 보던 자리를 기억해 둔다.
  let lastY = scrollY, layered = false, pin = 0;
  addEventListener("scroll", () => { lastY = scrollY; }, { passive: true });
  const stay = () => {
    const y = lastY, back = () => { if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: "instant" }); };
    pin = requestAnimationFrame(back);
    back();
  };
  // 창이나 메뉴를 닫고 다른 구역으로 갈 때는 기록이 정리된 다음에 움직인다.
  const afterLeave = (go) => {
    if (layer()) addEventListener("popstate", () => setTimeout(() => { cancelAnimationFrame(pin); go(); }, 60), { once: true }); else go();
  };
  const show = (id, hash) => { enter(id, hash); $(id).showModal(); };
  // 상세 창의 주소는 build.mjs가 만든 project/<id>/ 페이지다. 그대로 보내면 받는 쪽에 그 프로젝트의 미리보기가 나온다.
  const linked = () => S.projects.find((p) => p.id && (location.hash === `#project/${p.id}` || location.pathname.endsWith(`/project/${p.id}/`)));

  // 프로젝트 상세
  const openProject = (p, toPress) => {
    $("detail-meta").textContent = `${p.kind} 프로젝트, ${p.category}, ${p.year}년`;
    $("detail-title").textContent = p.title;
    const body = $("detail-body");
    body.replaceChildren(...(p.image ? [picture(p)] : []), el("p", { className: "lead", textContent: p.summary }),
      ...(p.shot ? [el("img", { className: "shot", src: file(p.shot), alt: p.shotAlt || `${p.title} 화면`, width: 1280, height: 640 })] : []),
      ...(p.poster ? [el("a", { className: "poster", href: file(p.poster), target: "_blank", rel: "noopener", title: "포스터 크게 보기" },
        el("img", { src: file(p.poster), alt: p.posterAlt || `${p.title} 포스터`, width: 1400, height: 1980 }),
        el("span", { textContent: "포스터 크게 보기" }))] : []));
    [["풀려던 문제", p.problem], ["한 일", p.work], ["달라진 점", p.result]].forEach(([h, text]) => {
      if (text) body.append(el("div", { className: "part" }, el("h3", { textContent: h }), el("p", { textContent: text })));
    });
    const links = p.links || (p.link ? [{ label: "결과물 열기", url: p.link }] : []);
    if (links.length) body.append(el("div", { className: "detail-links" }, ...links.map((l) =>
      el("a", { className: "button", href: l.url, target: "_blank", rel: "noopener", textContent: l.label }))));
    if (p.press) body.append(
      el("h3", { id: "press", tabIndex: -1, textContent: `소개된 기사 ${p.press.length}건` }),
      el("ul", { className: "press" }, ...p.press.map((n) => el("li", {},
        el("a", { href: n.url, target: "_blank", rel: "noopener" },
          el("strong", { textContent: n.title }),
          el("span", { textContent: n.from }), el("span", { textContent: n.date }))))));
    if (!$("detail").open) show("detail", p.id && file(`project/${p.id}/`));
    body.parentElement.scrollTop = 0;
    if (toPress) { $("press").focus({ preventScroll: true }); $("press").scrollIntoView(); }
  };

  // 입자 무대: 화면 가운데에 가장 가까운 구역을 알려 주면 입자가 그 모양으로 모인다.
  const stage = $("stage");
  const post = (m) => stage.contentWindow?.postMessage(m, "*");
  // 휴대폰에서 글자를 쓰는 동안: 키보드에 밀려 화면이 움직여도 첫 화면을 지키고, 무대를 키보드 위 보이는 곳에 맞춘다.
  const view = window.visualViewport;
  const viewHeight = () => (view ? view.height : innerHeight);
  let typing = false, startY = 0, full = [innerWidth, viewHeight()];
  const fitStage = () => {
    if (!typing) full = [innerWidth, viewHeight()];
    const open = typing && (!view || view.scale < 1.05) && (innerWidth !== full[0] || viewHeight() < full[1] - 100);
    stage.style.top = open ? `${view ? view.offsetTop : 0}px` : "";
    stage.style.height = open ? `${viewHeight()}px` : "";
    if (document.body.classList.toggle("typing", open) !== fitStage.open) post({ compose: fitStage.open = open });
  };
  fitStage.open = false;
  view?.addEventListener("resize", fitStage);
  view?.addEventListener("scroll", fitStage);
  addEventListener("resize", fitStage);
  addEventListener("scroll", () => { if (typing) fitStage(); }, { passive: true });
  const setTyping = (on) => {
    if (on === typing) return;
    if (on) startY = scrollY;
    typing = on;
    if (on) return fitStage();
    // 키보드가 닫히는 중이라 full은 그대로 두고 무대만 되돌린다.
    const keep = full;
    fitStage();
    full = keep;
    if (Math.abs(scrollY - startY) > 1) scrollTo({ top: startY, behavior: "instant" });
    syncScene();
  };

  let queued = false;
  const syncScene = () => {
    if (queued || typing) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (typing) return;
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
      // 첫 화면의 입력창과 겹치지 않게 분야 메뉴는 프로젝트에 들어선 뒤 나타난다.
      document.body.classList.toggle("at-hero", best?.scene === "hero");
      document.body.classList.toggle("on-hero", scrollY < 20);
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
    if (e.data?.ready) { setTyping(false); post({ compose: fitStage.open }); syncScene(); }
    if (typeof e.data?.typing === "boolean") setTyping(e.data.typing);
    if (typeof e.data?.paused === "boolean") {
      $("motion").setAttribute("aria-label", e.data.paused ? "움직임 켜기" : "움직임 멈추기");
      $("motion-row").textContent = e.data.paused ? "움직임과 소리 켜기" : "움직임과 소리 끄기";
      $("motion").querySelector("path").setAttribute("d", e.data.paused ? "M8 5l11 7-11 7z" : "M8 5v14M16 5v14");
    }
  });
  stage.addEventListener("load", syncScene);
  $("motion").onclick = $("motion-row").onclick = () => post({ toggle: true });

  // 고른 분야 위에 놓이는 유리 방울을 옮긴다.
  const moveDrop = () => {
    const box = $("filters"), b = box.querySelector('[aria-pressed="true"]');
    if (!b) return;
    box.style.setProperty("--x", `${b.offsetLeft}px`);
    box.style.setProperty("--w", `${b.offsetWidth}px`);
    box.scrollLeft = b.offsetLeft - (box.clientWidth - b.offsetWidth) / 2;
  };

  // 프로젝트 목록과 분야 필터
  const showProjects = (view) => {
    $("project-list").replaceChildren(...S.projects
      .filter((p) => view === "전체" || p.kind === view || p.category === view)
      .map((p) => {
        const more = el("button", { type: "button", className: "button", textContent: "자세히 보기" });
        more.setAttribute("aria-label", `${p.title} 자세히 보기`);
        more.onclick = () => openProject(p);
        const acts = el("div", { className: "p-acts" }, more);
        if (p.press) {
          const news = el("button", { type: "button", className: "button", textContent: `기사 ${p.press.length}건` });
          news.setAttribute("aria-label", `${p.title} 소개 기사 ${p.press.length}건 보기`);
          news.onclick = () => openProject(p, true);
          acts.append(news);
        }
        const li = el("li", {},
          el("div", { className: "project-text" },
            el("h3", { textContent: p.title }),
            el("p", { className: "p-sub", textContent: p.summary }),
            el("p", { className: "p-meta" }, el("span", { textContent: `${p.kind} 프로젝트` }), el("span", { textContent: p.category }), el("span", { textContent: p.year })),
            ...(p.coverNote && !p.image ? [el("p", { className: "p-note", textContent: `그림: ${p.coverNote}` })] : []),
            acts));
        if (p.image) li.append(picture(p));
        li.dataset.id = p.id || "";
        li.dataset.scene = p.image ? "field" : p.cover;
        // 물결, 점, 나선은 왼쪽에 모이므로 글을 오른쪽에 둔다.
        if (["ripple", "dots", "helix", "petals", "pairs", "cctv"].includes(p.cover)) li.classList.add("right");
        return li;
      }));
    syncScene();
  };
  // 앞쪽은 업무와 개인, 가는 선 뒤쪽은 분야
  const kinds = ["전체", "업무", "개인"];
  [...kinds, ...new Set(S.projects.map((p) => p.category))].forEach((c, i) => {
    const b = el("button", { type: "button", textContent: c });
    b.setAttribute("aria-pressed", String(i === 0));
    if (i > 0 && i < kinds.length) b.setAttribute("aria-label", `${c} 프로젝트`);
    if (i === kinds.length) b.className = "after-line";
    b.onclick = () => {
      [...$("filters").children].forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      moveDrop();
      showProjects(c);
      // 아래쪽을 보다가 분야를 바꾸면 새 목록의 처음으로 간다.
      if ($("projects").getBoundingClientRect().top < 0) $("projects").scrollIntoView();
    };
    $("filters").append(b);
  });
  showProjects("전체");
  new ResizeObserver(moveDrop).observe($("filters").firstChild);
  addEventListener("resize", moveDrop);

  // 경력, 글, 연락처
  $("career-list").replaceChildren(...S.career.map((c) => el("li", {},
    el("span", { textContent: c.period }),
    el("div", {}, el("strong", { textContent: c.title }), el("span", { textContent: c.detail })))));

  $("posts").replaceChildren(...S.posts.map((p) => el("li", {},
    p.url
      ? el("a", { className: "post-title", href: p.url, textContent: p.title })
      : el("span", { className: "post-title", textContent: p.title }),
    el("p", { textContent: p.summary }),
    el("div", { className: "post-meta" },
      el("span", { textContent: p.topic }),
      el("span", { textContent: p.date || "준비 중" })))));

  $("mail").href = `mailto:${S.email}`;
  $("mail").textContent = S.email;
  // 연락하기: mail-server/api/contact.mjs가 메일을 보낸다. 주소를 비워 두면 방문자의 메일 앱을 연다.
  const form = $("write-form"), status = $("write-status"), send = $("write-send");
  const sendLabel = S.mailApi ? "보내기" : "메일 앱으로 보내기";
  send.textContent = sendLabel;
  $("write-note").textContent = S.mailApi
    ? "적은 이메일과 내용은 답장하는 데만 씁니다. 해외 메일 전달 서비스를 거쳐 전달되고, 그곳에 일정 기간 보관됩니다."
    : "누르면 쓰시는 메일 앱에 내용이 옮겨집니다. 메일 앱에서 보내기를 눌러야 전달됩니다.";
  $("open-write").onclick = () => {
    if (form.hidden) { form.reset(); form.hidden = false; }
    status.replaceChildren();
    show("write");
    $("write-email").focus();
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    const email = $("write-email").value.trim(), message = $("write-message").value.trim();
    if (!message) { status.textContent = "내용을 적어 주세요."; $("write-message").focus(); return; }
    const subject = "포트폴리오를 보고 연락드립니다";
    const mailto = `mailto:${S.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${message}\n\n답장받을 이메일: ${email}`)}`;
    if (!S.mailApi) {
      status.replaceChildren("메일 앱이 열리지 않으면 ", el("a", { href: `mailto:${S.email}`, textContent: S.email }), " 주소로 직접 보내 주세요.");
      location.href = mailto;
      return;
    }
    send.disabled = true;
    send.textContent = "보내는 중";
    status.replaceChildren();
    let busy = false;
    try {
      const res = await fetch(S.mailApi, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, message, botcheck: form.elements.botcheck.value }),
        signal: AbortSignal.timeout?.(20000),
      });
      if (res.status === 429) busy = true;
      if (!res.ok) throw new Error(res.status);
      form.hidden = true;
      status.textContent = `메일을 보냈습니다. ${email} 주소로 답장드리겠습니다.`;
    } catch (err) {
      console.warn("메일 전달 실패:", err.message);
      status.replaceChildren(busy ? "짧은 시간에 여러 번 보내 잠시 막혔습니다. 적은 내용은 그대로 있으니 10분쯤 뒤에 다시 보내거나 " : "메일을 보내지 못했습니다. 적은 내용은 그대로 있으니 다시 보내거나 ",
        el("a", { href: mailto, textContent: "메일 앱으로 보내세요" }), ".");
    }
    send.disabled = false;
    send.textContent = sendLabel;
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
    if (open !== nav.classList.contains("open")) { if (open) enter("menu"); else leave("menu"); }
    nav.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    // 메뉴가 화면을 덮는 동안 뒤쪽은 움직이거나 선택되지 않게 한다.
    document.documentElement.classList.toggle("menu-open", open);
    [$("main"), $("contact"), $("motion"), $("filter-bar"), stage].forEach((n) => { n.inert = open; });
  };
  const closeAll = () => { drops.forEach((d) => setDrop(d, false)); setMenu(false); };

  ["업무", "개인"].forEach((kind) => {
    $("drop-projects").append(el("div", { className: "drop-group" },
      el("p", { textContent: `${kind} 프로젝트` }),
      ...S.projects.filter((p) => p.kind === kind).map((p) => {
        const a = el("a", { href: "#projects", textContent: p.title });
        a.onclick = (e) => {
          e.preventDefault();
          $("projects").scrollIntoView({ behavior: "instant" });
          openProject(p);
        };
        return a;
      })));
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
        afterLeave(() => $(b.dataset.for).scrollIntoView());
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
      title: p.title, note: `${p.kind} 프로젝트, ${p.category}`,
      text: [p.title, `${p.kind} 프로젝트`, p.category, p.summary, p.problem, p.work, p.result, ...(p.press || []).map((n) => `${n.from} ${n.title}`)].join(" "),
      go: () => openProject(p)
    })),
    ...S.posts.map((p) => ({
      title: p.title, note: `연구, ${p.topic}`,
      text: [p.title, p.topic, p.summary].join(" "),
      go: () => { if (p.url) location.href = p.url; else afterLeave(() => $("writing").scrollIntoView()); }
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
    show("search");
    $("search-input").focus();
  };
  $("search-input").oninput = runSearch;

  // 소리꽃의 "원리" 창은 제목과 메뉴에 가리지 않게 이 페이지에서 띄운다.
  addEventListener("message", (e) => {
    if (e.source !== $("stage").contentWindow || e.data?.type !== "why") return;
    closeAll();
    $("why-title").textContent = e.data.title;
    $("why-body").innerHTML = e.data.html;
    show("why");
    $("why").scrollTop = 0;
  });

  document.querySelectorAll("dialog").forEach((d) => {
    d.addEventListener("close", () => leave(d.id));
    d.querySelector("[data-close]").onclick = () => d.close();
    d.addEventListener("click", (e) => {
      const r = d.getBoundingClientRect();
      const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (e.target === d && outside) d.close();
    });
  });

  // 주소에 프로젝트가 적혀 있으면 그 자리로 가서 상세 창을 연다.
  const openLinked = () => {
    const p = linked();
    if (!p) return;
    if (!layer()) history.replaceState(null, "", location.pathname + location.search);
    [...$("project-list").children].find((li) => li.dataset.id === p.id)?.scrollIntoView({ behavior: "instant" });
    openProject(p);
  };
  addEventListener("popstate", () => {
    const now = layer();
    document.querySelectorAll("dialog[open]").forEach((d) => { if (d.id !== now) d.close(); });
    if (now !== "menu" && nav.classList.contains("open")) closeAll();
    if (!now) {
      // 메뉴에서 #contact 같은 자리로 간 것이면 그대로 가게 둔다.
      if (layered && !location.hash) stay();
      layered = false;
      history.scrollRestoration = "auto";
    }
    openLinked();
  });
  // 새로 고치면 상세 말고는 열려 있던 창이 없으므로 남은 기록 표시를 지운다.
  if (layer() && !linked()) history.replaceState(null, "");
  openLinked();

  // 리퀴드 글라스: 유리 가장자리에서 뒤 화면이 휘어 보이게 한다.
  // 배경에 굴절 필터를 쓸 수 있는 크롬 계열 PC에서만 켜고, 나머지는 CSS의 흐림과 반사광만 쓴다.
  const bends = navigator.userAgentData?.brands.some((b) => b.brand === "Chromium")
    && matchMedia("(pointer: fine)").matches
    && !matchMedia("(prefers-reduced-transparency: reduce)").matches;
  if (bends) {
    const NS = "http://www.w3.org/2000/svg", BEZEL = 18, BEND = 46;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:absolute;width:0;height:0";
    document.body.append(svg);
    const make = (tag, attrs, parent) => {
      const n = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
      parent.append(n);
      return n;
    };
    // 가장자리에 가까울수록 안쪽 그림을 끌어오도록, 방향을 빨강(가로)과 초록(세로)에 담는다.
    const bendMap = (w, h, radius) => {
      const c = el("canvas", { width: w, height: h }), x = c.getContext("2d"), img = x.createImageData(w, h);
      const rad = Math.min(radius, w / 2, h / 2);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const px = i + 0.5 - w / 2, py = j + 0.5 - h / 2;
        const qx = Math.abs(px) - (w / 2 - rad), qy = Math.abs(py) - (h / 2 - rad);
        const len = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
        const depth = rad - len - Math.min(Math.max(qx, qy), 0);
        const f = Math.max(0, 1 - Math.max(depth, 0) / BEZEL) ** 2;
        const nx = qx > 0 && qy > 0 ? qx / len : qx > qy ? 1 : 0, ny = qx > 0 && qy > 0 ? qy / len : qx > qy ? 0 : 1;
        img.data.set([128 - 127 * f * nx * Math.sign(px), 128 - 127 * f * ny * Math.sign(py), 128, 255], (j * w + i) * 4);
      }
      x.putImageData(img, 0, 0);
      return c.toDataURL();
    };
    document.querySelectorAll(".glass").forEach((n, i) => {
      let filter, size = "";
      new ResizeObserver(() => {
        const w = Math.round(n.offsetWidth), h = Math.round(n.offsetHeight);
        if (!w || !h || size === `${w},${h}`) return;
        size = `${w},${h}`;
        if (w * h > 200000) { n.style.removeProperty("--lens"); return; }
        filter?.remove();
        const id = `lens-${i}-${w}-${h}`, area = { x: 0, y: 0, width: w, height: h };
        filter = make("filter", { id, filterUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB", ...area }, svg);
        make("feImage", { href: bendMap(w, h, parseFloat(getComputedStyle(n).borderTopLeftRadius)), result: "map", preserveAspectRatio: "none", ...area }, filter);
        make("feDisplacementMap", { in: "SourceGraphic", in2: "map", scale: BEND, xChannelSelector: "R", yChannelSelector: "G" }, filter);
        n.style.setProperty("--lens", `url(#${id})`);
      }).observe(n);
    });
  }
})();
