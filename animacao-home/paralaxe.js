"use strict";

const abertura = document.querySelector(".hero-abertura");
const cartaz = abertura.querySelector(".poster");
const frase = cartaz.querySelector(".message h1");
const linhaInicial = frase.querySelector(".dose");
let escalaFrase = 1;
const arte = abertura.querySelector(".art-paralaxe");
const movimentoReduzido = matchMedia("(prefers-reduced-motion: reduce)");
const telaPequena = matchMedia("(max-width: 640px)");
let quadro = 0;

function limitar(valor) {
  return Math.min(1, Math.max(0, valor));
}

function atualizarCamadas() {
  quadro = 0;
  if (movimentoReduzido.matches) {
    escalaFrase = 1;
    cartaz.style.removeProperty("--frase-escala");
    return;
  }
  const limites = abertura.getBoundingClientRect();
  if (limites.bottom < 0 || limites.top > innerHeight) return;

  const percurso = Math.max(1, abertura.clientHeight);
  const progresso = limitar(-limites.top / percurso);
  const aberturaRapida = limitar((progresso - 0.04) / 0.32);
  const ruptura = 1 - (1 - aberturaRapida) ** 3;
  const expansao = 0.42 * ruptura + 0.58 * progresso;
  // Desfaz a escala atual na medição para localizar onde a linha em tamanho
  // normal tocaria o topo, inclusive quando o visitante rola de volta.
  const baseFrase = frase.getBoundingClientRect().bottom;
  const topoNatural = baseFrase +
    (linhaInicial.getBoundingClientRect().top - baseFrase) / escalaFrase;
  const etapaFrase = limitar(-topoNatural / (percurso * 0.29));
  const movimentoFrase = etapaFrase ** 2 * (3 - 2 * etapaFrase);
  const pulso = 4 * ruptura * (1 - ruptura);
  const intensidade = telaPequena.matches ? 0.68 : 1;

  const valores = {
    "--azul-x": `${9 * ruptura * intensidade}%`,
    "--azul-y": `${-9 * ruptura * intensidade}%`,
    "--azul-angulo": `${14 * ruptura * intensidade}deg`,
    "--cromo-x": `${-11 * ruptura * intensidade}%`,
    "--cromo-y": `${11 * ruptura * intensidade}%`,
    "--cromo-angulo": `${-13 * ruptura * intensidade}deg`,
    "--pigmento-y": `${5 * expansao}%`,
    "--pigmento-escala": 1 + 0.52 * expansao,
    "--pigmento-angulo": `${-9 * expansao}deg`,
    "--pigmento-luz": 1 + 0.32 * pulso,
    "--clarao": 0.43 * pulso
  };
  escalaFrase = 1 - movimentoFrase * (telaPequena.matches ? 0.29 : 0.36);
  cartaz.style.setProperty("--frase-escala", escalaFrase);
  for (const [nome, valor] of Object.entries(valores)) {
    arte.style.setProperty(nome, valor);
  }
}

function agendarCamadas() {
  if (!quadro) quadro = requestAnimationFrame(atualizarCamadas);
}

Promise.all([...arte.querySelectorAll(".camadas img")].map(img => img.decode()))
  .then(() => {
    arte.classList.add("paralaxe-pronta");
    atualizarCamadas();
    addEventListener("scroll", agendarCamadas, { passive: true });
    addEventListener("resize", agendarCamadas);
    movimentoReduzido.addEventListener("change", agendarCamadas);
  })
  .catch(() => {
    // A arte original permanece visível se uma camada não carregar.
  });
