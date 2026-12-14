const byId = id => document.getElementById(id);
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const result = byId("result");
const generate = byId("generate");
const copy = byId("copy");
const toggle = byId("toggle");
const nsfw = byId("nsfw");
const themeColor = document.querySelector('meta[name="theme-color"]');
const dayColor = themeColor.content;
const feedback = byId("feedback");

let engine;
let mode = "password";
let afterDark = false;
let raw = "";
const timers = new WeakMap();

// The generator must still work if a content blocker stops the optional module.
let track = () => {};
if (location.origin === "https://latranchee.github.io" &&
    location.pathname.startsWith("/funny_password_generator/") &&
    !navigator.globalPrivacyControl && navigator.doNotTrack !== "1") {
  import("./usage.js").then(module => {
    track = event => {
      if (!afterDark) module.capture(event);
    };
    track("$pageview");
  }).catch(() => {});
}

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const spark = byId("spark")?.content.firstElementChild;
let angle = 0;

document.addEventListener("click", event => {
  // Keyboard activations and forwarded label clicks have no pointer position.
  if (!spark || !event.detail || reduceMotion.matches || event.target.closest("select, option")) return;
  const burst = spark.cloneNode(true);
  burst.style.translate = event.clientX + "px " + event.clientY + "px";
  // Keep the little hearts upright.
  burst.style.rotate = (afterDark ? angle % 50 - 25 : angle) + "deg";
  angle = (angle + 137) % 360;
  document.body.append(burst);
  const cleanup = e => {
    if (e.target === burst) burst.remove();
  };
  burst.addEventListener("animationend", cleanup);
  burst.addEventListener("animationcancel", cleanup);
});

function announce(status, message, visible = false) {
  status.classList.toggle("visible", visible);
  status.textContent = message;
}

function setCopied(button, copied) {
  button.classList.toggle("copied", copied);
  if (button === copy) button.querySelector("span").textContent = copied ? "Copied" : "Copy";
}

async function copyText(button, source, status) {
  const text = source.textContent;
  if (!text) return;
  const allowTracking = !afterDark;
  const action = button === copyCLI ? "cli_install_copied"
    : mode === "password" ? "password_copied" : "name_copied";

  try {
    await navigator.clipboard.writeText(text);
    if (allowTracking) track(action);
    if (text !== source.textContent) return;
    setCopied(button, true);
    announce(status, "Copied to clipboard.");
    clearTimeout(timers.get(button));
    const timer = setTimeout(() => setCopied(button, false), 1700);
    timers.set(button, timer);
  } catch {
    if (text !== source.textContent) return;
    const selection = window.getSelection();
    selection.selectAllChildren(source);
    announce(status, "Clipboard unavailable. Use your device’s Copy command on the selected text.", true);
  }
}

function formatName(name) {
  const format = byId("format").value;
  if (format === "title") {
    return name.replace(/\b[a-z]/gi, (letter, index, value) => {
      const word = value.slice(index).split(" ")[0];
      return index && ["of", "the", "vs"].includes(word) ? letter : letter.toUpperCase();
    });
  }
  return name.toLowerCase().replace(/[\s-]+/g, format === "snake" ? "_" : "-");
}

function showResult() {
  const text = mode === "password"
    ? raw.replaceAll(" ", byId("separator").value)
    : formatName(raw);
  result.textContent = text;
  result.classList.toggle("long", text.length > 85);
  clearTimeout(timers.get(copy));
  setCopied(copy, false);
  copy.disabled = false;
  // Announce the change without automatically speaking a password out loud.
  announce(feedback, mode === "password" ? "Password ready." : "Name ready.");
}

function unavailable() {
  raw = "";
  result.textContent = "Can’t generate here. Reload in a browser with WebAssembly and Web Crypto, or use the CLI below.";
  result.classList.add("error");
  generate.disabled = true;
  nsfw.disabled = !afterDark;
  copy.disabled = true;
  engine = undefined;
  announce(feedback, "Generator unavailable.");
}

function roll() {
  if (!engine) return;
  try {
    raw = mode === "password"
      ? engine.password(Number(byId("minimum").value), byId("digits").checked, afterDark)
      : engine.name(byId("style").value, afterDark);
    showResult();
  } catch {
    unavailable();
  }
}

function setAfterDark(enabled) {
  afterDark = enabled;
  nsfw.disabled = !engine && !enabled;
  document.documentElement.classList.toggle("after-dark", enabled);
  themeColor.content = enabled ? "#200e1d" : dayColor;
  nsfw.setAttribute("aria-checked", String(enabled));
  nsfw.title = enabled ? "Turn off adult words (Esc)" : "Include adult words (18+)";
}

nsfw.addEventListener("click", () => {
  setAfterDark(!afterDark);
  roll();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && afterDark) {
    setAfterDark(false);
    roll();
  }
});

function switchMode(tab) {
  if (mode === tab.id) return;
  mode = tab.id;
  for (const item of tabs) {
    item.setAttribute("aria-selected", String(item === tab));
    item.tabIndex = item === tab ? 0 : -1;
    byId(item.id + "-options").hidden = item !== tab;
  }
  byId("panel").setAttribute("aria-labelledby", mode);
  byId("subject").textContent = mode === "name" ? "Funny name" : "Funny password";
  track(mode === "name" ? "name_selected" : "password_selected");
  roll();
}

for (const tab of tabs) {
  tab.addEventListener("click", () => switchMode(tab));
  tab.addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? tabs[0] : event.key === "End" ? tabs[1] : tabs.find(t => t !== tab);
    switchMode(next);
    next.focus();
  });
}

byId("try-name").addEventListener("click", () => switchMode(byId("name")));
toggle.addEventListener("click", () => {
  const options = byId("options");
  options.hidden = !options.hidden;
  toggle.setAttribute("aria-expanded", String(!options.hidden));
});
byId("options").addEventListener("change", event => {
  if (!engine) return;
  if (["separator", "format"].includes(event.target.id)) showResult();
  else roll();
});
generate.addEventListener("click", () => {
  roll();
  if (engine) track(mode === "password" ? "password_generated" : "name_generated");
});
document.querySelector(".github").addEventListener("click", () => track("github_clicked"));
copy.addEventListener("click", () => copyText(copy, result, feedback));
const copyCLI = byId("copy-cli");
copyCLI.addEventListener("click", () => copyText(copyCLI, byId("command"), byId("cli-feedback")));

// Drop the result when navigating away, including in the browser's back/forward cache.
window.addEventListener("pagehide", () => {
  setAfterDark(false);
  raw = "";
  result.textContent = "";
  copy.disabled = true;
});
window.addEventListener("pageshow", event => {
  if (event.persisted && engine) roll();
});

async function start() {
  result.textContent = "Loading generator…";
  try {
    const wasm = await import("./pkg/mkpass_web.js?v=3");
    await wasm.default({ module_or_path: new URL("./pkg/mkpass_web_bg.wasm?v=3", import.meta.url) });
    engine = wasm;
    generate.disabled = false;
    nsfw.disabled = false;
    roll();
  } catch {
    unavailable();
  }
}

// Load both looks up front so flipping the switch needs no network request.
document.fonts.load("16px Yellowtail").catch(() => {});
start();
