const byId = id => document.getElementById(id);
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const result = byId("result");
const generate = byId("generate");
const copy = byId("copy");
const toggle = byId("toggle");
const feedback = byId("feedback");

let engine;
let mode = "password";
let raw = "";
const timers = new WeakMap();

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

  try {
    await navigator.clipboard.writeText(text);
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
  copy.disabled = true;
  engine = undefined;
  announce(feedback, "Generator unavailable.");
}

function roll() {
  if (!engine) return;
  try {
    raw = mode === "password"
      ? engine.password(Number(byId("minimum").value), byId("digits").checked)
      : engine.name(byId("style").value);
    showResult();
  } catch {
    unavailable();
  }
}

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
generate.addEventListener("click", roll);
copy.addEventListener("click", () => copyText(copy, result, feedback));
const copyCLI = byId("copy-cli");
copyCLI.addEventListener("click", () => copyText(copyCLI, byId("command"), byId("cli-feedback")));

// Drop the result when navigating away, including in the browser's back/forward cache.
window.addEventListener("pagehide", () => {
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
    const wasm = await import("./pkg/mkpass_web.js");
    await wasm.default();
    engine = wasm;
    generate.disabled = false;
    roll();
  } catch {
    unavailable();
  }
}

start();
