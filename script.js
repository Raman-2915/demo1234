(function () {
  const pane = document.getElementById("pane");
  const tabsEl = document.getElementById("tabs");
  const listEl = document.getElementById("fileList");
  const crumbs = document.getElementById("crumbs");
  const sbInfo = document.getElementById("sbInfo");
  const titleEl = document.getElementById("windowTitle");
  const sidebar = document.getElementById("sidebar");
  const paneCache = {};

  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  /* ---------- tiny Python highlighter ---------- */
  const KW = new Set("class def return import from as pass break continue global lambda with yield True False None".split(" "));
  const CTL = new Set("if elif else for while in not and or is try except finally raise".split(" "));
  const BUILTIN = new Set("print range len int float zip max min round super".split(" "));
  const RE = /(#.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d+\.?\d*\b)|([A-Za-z_]\w*)|(\s+|.)/g;

  function highlightLine(line) {
    let out = "", prevWord = "", m;
    RE.lastIndex = 0;
    while ((m = RE.exec(line))) {
      const [tok, com, str, num, word] = m;
      if (com) out += `<span class="m">${esc(com)}</span>`;
      else if (str) out += `<span class="s">${esc(str)}</span>`;
      else if (num) out += `<span class="n">${num}</span>`;
      else if (word) {
        let cls = "";
        const rest = line.slice(RE.lastIndex);
        if (KW.has(word)) cls = "k";
        else if (CTL.has(word)) cls = "c";
        else if (prevWord === "class") cls = "t";
        else if (prevWord === "def") cls = "f";
        else if (BUILTIN.has(word) || /^\s*\(/.test(rest)) cls = "f";
        else if (/^[A-Z][A-Za-z]+$/.test(word) || ["nn", "optim", "torch", "gym", "np", "random", "collections"].includes(word)) cls = "t";
        else cls = "v";
        out += cls ? `<span class="${cls}">${word}</span>` : word;
        prevWord = word;
      } else {
        out += esc(tok);
        if (tok.trim()) prevWord = "";
      }
    }
    return out;
  }

  function buildCode(text) {
    const lines = text.replace(/\n$/, "").split("\n");
    const wrap = document.createElement("div");
    wrap.innerHTML = `<button class="copy">Copy code</button>`;
    const code = document.createElement("div");
    code.className = "code";
    code.innerHTML =
      `<div class="gutter">${lines.map((_, i) => `<div>${i + 1}</div>`).join("")}</div>` +
      `<div class="src">${lines.map(l => `<div>${highlightLine(l) || " "}</div>`).join("")}</div>`;
    wrap.appendChild(code);
    const btn = wrap.querySelector(".copy");
    btn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(text); btn.textContent = "Copied"; }
      catch (e) { btn.textContent = "Press Ctrl+C after selecting"; }
      setTimeout(() => (btn.textContent = "Copy code"), 1600);
    });
    return wrap;
  }

  function buildTerm(text) {
    const wrap = document.createElement("div");
    const lines = text.split("\n").map(l => {
      const e = esc(l);
      if (/^Episode:/.test(l)) return e.replace(/^(Episode:)/, '<span class="p">$1</span>');
      if (/Completed!/.test(l)) return `<span class="p">${e}</span>`;
      if (/^PASTE|^\(open|^It will/.test(l)) return `<span class="hint">${e}</span>`;
      return e;
    }).join("\n");
    wrap.innerHTML =
      `<div class="termbar"><span>PROBLEMS</span><span class="on">OUTPUT</span><span>TERMINAL</span></div>` +
      `<div class="term">$ python dqn_cartpole.py\n${lines}</div>`;
    return wrap;
  }

  function buildDoc(html) {
    const d = document.createElement("div");
    d.className = "doc";
    d.innerHTML = html;
    return d;
  }

  function render(key) {
    const f = FILES[key];
    if (!paneCache[key]) {
      paneCache[key] = f.type === "code" ? buildCode(f.text)
        : f.type === "term" ? buildTerm(f.text)
        : buildDoc(f.html);
    }
    pane.replaceChildren(paneCache[key]);
    pane.scrollTop = 0;
    crumbs.textContent = "DQN-CartPole  >  " + f.name;
    sbInfo.textContent = f.type === "code" ? "Python  |  UTF-8  |  Spaces: 4"
      : f.type === "term" ? "Plain Text  |  UTF-8" : "Markdown Preview  |  UTF-8";
    titleEl.textContent = f.name + " - DQN-CartPole - Visual Studio Code";
    document.title = "DQN CartPole - " + f.name;
    document.querySelectorAll("[data-key]").forEach(el => el.classList.toggle("active", el.dataset.key === key));
    history.replaceState(null, "", "#" + key);
  }

  ORDER.forEach(key => {
    const f = FILES[key];
    const icon = `<span class="ficon" style="color:${f.color}">${f.icon}</span>`;
    const li = document.createElement("li");
    li.innerHTML = `<button data-key="${key}">${icon}${f.name}</button>`;
    li.firstChild.addEventListener("click", () => { render(key); if (innerWidth <= 760) sidebar.classList.add("hidden"); });
    listEl.appendChild(li);

    const tab = document.createElement("button");
    tab.className = "tab";
    tab.dataset.key = key;
    tab.setAttribute("role", "tab");
    tab.innerHTML = `${icon}${f.name}`;
    tab.addEventListener("click", () => render(key));
    tabsEl.appendChild(tab);
  });

  document.getElementById("toggleSide").addEventListener("click", () => sidebar.classList.toggle("hidden"));
  if (innerWidth <= 760) sidebar.classList.add("hidden");

  const start = location.hash.slice(1);
  render(FILES[start] ? start : "aim");
})();
