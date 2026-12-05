"use strict";

const toggle = document.querySelector(".toggle");
function collapse() {
  toggle.setAttribute("aria-expanded", "false");
}
toggle.addEventListener("click", () => {
  toggle.setAttribute("aria-expanded", toggle.getAttribute("aria-expanded") === "false");
});
document.addEventListener("click", event => {
  if (!toggle.contains(event.target)) collapse();
});
document.addEventListener("focusin", event => {
  if (!event.target.closest("header")) collapse();
});
window.matchMedia("(max-width: 800px)").addEventListener("change", collapse);
window.addEventListener("pageshow", collapse);

const filters = [...document.querySelectorAll("[data-filter]")];
const sections = [...document.querySelectorAll("[data-category]")];
const entries = [...document.querySelectorAll("[data-open]")];
const dialog = document.querySelector("dialog");
const detail = dialog.querySelector(".detail");
let active = -1;

function selectCategory(key) {
  for (const link of filters) {
    if (key === link.dataset.filter) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
  for (const section of sections) section.hidden = section.dataset.category !== key;
}

// O fragmento identifica a matéria, peça ou categoria mesmo ao abrir o HTML local.
function sync() {
  const key = location.hash.slice(1);
  active = entries.findIndex(link => link.dataset.open === key);
  const category = entries[active]?.closest("[data-category]");
  if (filters.length) {
    const selected = filters.find(link => link.dataset.filter === key);
    const previous = filters.find(link => link.hasAttribute("aria-current"));
    const keep = ["contato", "topo", "principal"].includes(key) && previous;
    selectCategory(category?.dataset.category || (selected || keep || filters[0]).dataset.filter);
  }

  if (active < 0) {
    document.body.classList.remove("locked");
    if (dialog.open) dialog.close();
    return;
  }
  const link = entries[active];
  const reading = link.classList.contains("story");
  detail.replaceChildren(link.nextElementSibling.content.cloneNode(true));
  detail.classList.toggle("read", reading);
  const group = categoryEntries(link);
  dialog.querySelector(".meta").textContent = reading ? "Novidades" : category?.getAttribute("aria-label") || "Impresso";
  dialog.querySelector(".count").textContent = (group.indexOf(link) + 1) + " / " + group.length;
  dialog.querySelector(".next").textContent = reading ? "Próxima" : "Próximo";
  if (!dialog.open) {
    document.body.classList.add("locked");
    dialog.showModal();
  }
  dialog.scrollTop = 0;
}

for (const link of entries) {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState({viewer: true}, "", link.hash);
    sync();
  });
}
function categoryEntries(link) {
  const category = link.closest("[data-category]");
  return category ? entries.filter(item => category.contains(item)) : entries;
}
function turn(step) {
  const link = entries[active];
  const group = categoryEntries(link);
  const index = (group.indexOf(link) + step + group.length) % group.length;
  history.replaceState(history.state, "", group[index].hash);
  sync();
}
function closeViewer() {
  if (history.state?.viewer) history.back();
  else {
    // Quem veio de outra página pode fechar a matéria e continuar no índice.
    const category = entries[active]?.closest("[data-category]");
    const hash = category ? "#" + category.dataset.category : "";
    history.replaceState(null, "", location.href.split("#")[0] + hash);
    sync();
  }
}
dialog.querySelector(".next").onclick = () => turn(1);
dialog.querySelector(".prev").onclick = () => turn(-1);
dialog.querySelector(".close").onclick = closeViewer;
dialog.addEventListener("cancel", event => {
  event.preventDefault();
  closeViewer();
});
dialog.addEventListener("click", event => {
  if (event.target === dialog) closeViewer();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    collapse();
    toggle.focus();
  }
  if (!dialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowLeft") turn(-1);
  if (event.key === "ArrowRight") turn(1);
});
window.addEventListener("hashchange", sync);
sync();

const query = document.querySelector("#buscar");
if (query) {
  const result = document.querySelector("#resultado");
  const simplify = text => text.normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, "");
  const brands = [...document.querySelectorAll(".brands li")];
  function search() {
    const term = simplify(query.value);
    let matches = 0;
    for (const row of brands) {
      row.hidden = !simplify(row.querySelector("img").alt).includes(term);
      if (!row.hidden) matches++;
    }
    result.classList.toggle("sr", matches > 0);
    result.textContent = matches === 0 ? "Nenhum cliente encontrado." :
      matches === 1 ? "1 cliente encontrado." : matches + " clientes encontrados.";
  }
  query.addEventListener("input", search);
  window.addEventListener("pageshow", search);
}
