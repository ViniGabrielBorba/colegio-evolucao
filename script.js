/* =====================================================================
   COLÉGIO EVOLUÇÃO — script.js
   ===================================================================== */

/* ---------- CONFIGURAÇÕES (ALTERE AQUI) ---------- */
// ALTERE AQUI O NÚMERO DO WHATSAPP: código do país + DDD + número, só dígitos
const WHATSAPP_NUMERO = "5582991699191";
// ALTERE AQUI A MENSAGEM QUE JÁ APARECE ESCRITA NO WHATSAPP
const WHATSAPP_MENSAGEM = "Olá! Gostaria de saber mais sobre o Colégio Evolução e as matrículas 2027.";

document.addEventListener("DOMContentLoaded", () => {

  /* Links do WhatsApp (todo elemento com data-whatsapp) */
  const urlWhats = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(WHATSAPP_MENSAGEM)}`;
  document.querySelectorAll("[data-whatsapp]").forEach(a => {
    a.href = urlWhats; a.target = "_blank"; a.rel = "noopener";
  });

  /* Formulário de matrícula: prepara uma mensagem para o WhatsApp da escola */
  const matriculaForm = document.getElementById("matriculaForm");
  const matriculaStatus = document.getElementById("matriculaStatus");
  const matriculaAlternativa = document.getElementById("matriculaAlternativa");
  matriculaForm.addEventListener("submit", e => {
    e.preventDefault();
    const dados = new FormData(matriculaForm);
    const nomeEstudante = dados.get("nomeFilha").toString().trim();
    const mensagemDados = [
      "Olá! Gostaria de informações sobre matrícula no Colégio Evolução.",
      `Nome da mãe ou responsável: ${dados.get("nomeResponsavel").toString().trim()}`
    ];
    if (nomeEstudante) mensagemDados.push(`Nome da criança ou estudante: ${nomeEstudante}`);
    mensagemDados.push(`Série/ano desejado: ${dados.get("serieDesejada").toString().trim()}`);
    const mensagem = mensagemDados.join("\n");
    const url = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;
    const janela = window.open(url, "_blank");
    matriculaStatus.hidden = false;
    if (janela) {
      janela.opener = null;
      matriculaStatus.textContent = "O WhatsApp foi aberto com a mensagem pronta. Revise os dados e toque em enviar.";
      matriculaAlternativa.hidden = true;
    } else {
      matriculaStatus.textContent = "O navegador bloqueou a nova janela. Use o link abaixo para abrir o WhatsApp.";
      matriculaAlternativa.href = url;
      matriculaAlternativa.hidden = false;
    }
  });

  /* Ano automático no rodapé */
  document.getElementById("ano").textContent = new Date().getFullYear();

  /* Preferências de privacidade e carregamento do mapa externo */
  const consentKey = "ce_privacidade_v1";
  const cookieBanner = document.getElementById("cookieBanner");
  const privacidadeDialog = document.getElementById("privacidadeDialog");
  const mapaFrame = document.querySelector(".mapa iframe");
  const mapaBloqueio = document.getElementById("mapaBloqueio");
  const permitirMapas = document.getElementById("permitirMapas");
  let preferencias = { mapa: false };
  let focoAnteriorPrivacidade;

  try {
    const preferenciasSalvas = JSON.parse(localStorage.getItem(consentKey));
    if (preferenciasSalvas && typeof preferenciasSalvas.mapa === "boolean") {
      preferencias = preferenciasSalvas;
    } else {
      cookieBanner.hidden = false;
    }
  } catch {
    cookieBanner.hidden = false;
  }

  function atualizarMapa() {
    if (preferencias.mapa) {
      if (!mapaFrame.src) mapaFrame.src = mapaFrame.dataset.src;
      mapaFrame.hidden = false;
      mapaBloqueio.hidden = true;
    } else {
      mapaFrame.removeAttribute("src");
      mapaFrame.hidden = true;
      mapaBloqueio.hidden = false;
    }
  }

  function salvarPreferencias(permitirMapa) {
    preferencias = { mapa: permitirMapa };
    try { localStorage.setItem(consentKey, JSON.stringify(preferencias)); } catch {}
    cookieBanner.hidden = true;
    permitirMapas.checked = permitirMapa;
    atualizarMapa();
  }

  function abrirPrivacidade() {
    focoAnteriorPrivacidade = document.activeElement;
    permitirMapas.checked = preferencias.mapa;
    privacidadeDialog.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("salvarPreferencias").focus();
  }

  function fecharPrivacidade() {
    if (privacidadeDialog.hidden) return;
    privacidadeDialog.hidden = true;
    document.body.style.overflow = "";
    if (focoAnteriorPrivacidade) focoAnteriorPrivacidade.focus();
  }

  atualizarMapa();
  document.getElementById("aceitarMapa").addEventListener("click", () => salvarPreferencias(true));
  document.getElementById("recusarCookies").addEventListener("click", () => salvarPreferencias(false));
  document.getElementById("permitirMapa").addEventListener("click", () => salvarPreferencias(true));
  document.getElementById("abrirPreferencias").addEventListener("click", abrirPrivacidade);
  document.getElementById("salvarPreferencias").addEventListener("click", () => {
    salvarPreferencias(permitirMapas.checked);
    fecharPrivacidade();
  });
  document.getElementById("rejeitarNoPainel").addEventListener("click", () => {
    salvarPreferencias(false);
    fecharPrivacidade();
  });
  document.getElementById("fecharPrivacidade").addEventListener("click", fecharPrivacidade);
  document.querySelectorAll("[data-abrir-privacidade]").forEach(botao => botao.addEventListener("click", abrirPrivacidade));
  privacidadeDialog.addEventListener("click", e => {
    if (e.target === privacidadeDialog) fecharPrivacidade();
  });

  /* Menu hambúrguer */
  const burger = document.getElementById("burger");
  const menu = document.getElementById("menu");
  const fecharMenu = () => { menu.classList.remove("aberto"); burger.setAttribute("aria-expanded", "false"); };
  burger.addEventListener("click", () => {
    const abrir = !menu.classList.contains("aberto");
    menu.classList.toggle("aberto", abrir);
    burger.setAttribute("aria-expanded", String(abrir));
  });
  menu.querySelectorAll("a").forEach(a => a.addEventListener("click", fecharMenu));
  document.addEventListener("keydown", e => { if (e.key === "Escape") { fecharMenu(); fecharModal(); fecharPrivacidade(); } });

  /* Destaque do item do menu conforme a seção visível */
  const links = [...document.querySelectorAll(".nav__link")];
  const secoes = links.map(l => document.querySelector(l.getAttribute("href")));
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(entradas => {
      entradas.forEach(en => {
        if (en.isIntersecting) {
          const i = secoes.indexOf(en.target);
          if (i > -1) links.forEach((l, j) => l.classList.toggle("is-active", i === j));
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secoes.forEach(s => s && obs.observe(s));

    /* Animação discreta de entrada nos blocos */
    const alvos = document.querySelectorAll(".galeria3, .cards3, .duas-colunas, .galeria-grid, .faixa__lista");
    const obs2 = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("visivel"); obs2.unobserve(e.target); }
    }), { threshold: .12 });
    alvos.forEach(a => { a.classList.add("reveal"); obs2.observe(a); });
  }

  /* Modal: ampliar fotos e tocar vídeos */
  const modal = document.getElementById("modal");
  const conteudo = document.getElementById("modalConteudo");
  function abrirModal(html) { conteudo.innerHTML = html; conteudo.classList.toggle("modal__conteudo--video", html.startsWith("<video")); modal.hidden = false; document.body.style.overflow = "hidden"; }
  function fecharModal() { if (modal.hidden) return; modal.hidden = true; conteudo.innerHTML = ""; conteudo.classList.remove("modal__conteudo--video"); document.body.style.overflow = ""; }
  window.fecharModal = fecharModal;
  document.getElementById("modalFechar").addEventListener("click", fecharModal);
  modal.addEventListener("click", e => { if (e.target === modal) fecharModal(); });

  document.addEventListener("click", e => {
    const item = e.target.closest(".media-item, .noticia__imagem");
    if (!item) return;
    if (item.dataset.full) {
      const alt = item.querySelector("img").alt;
      abrirModal(`<img src="${item.dataset.full}" alt="${alt}">`);
    } else if (item.dataset.arquivo) {
      abrirModal(`<video src="${item.dataset.arquivo}" controls autoplay playsinline></video>`);
    }
  });

  document.querySelectorAll(".galeria-filtro").forEach(filtro => filtro.addEventListener("click", () => {
    const tipo = filtro.dataset.filtro;
    document.querySelectorAll(".galeria-filtro").forEach(botao => {
      const ativo = botao === filtro;
      botao.classList.toggle("is-active", ativo);
      botao.setAttribute("aria-pressed", String(ativo));
    });
    galeria.querySelectorAll(".media-item").forEach(item => {
      item.hidden = tipo !== "todos" && item.dataset.tipo !== tipo;
    });
  }));

  const noticiasCarrossel = document.querySelector("[data-noticias-carrossel]");
  if (noticiasCarrossel) {
    const slidesNoticias = [...noticiasCarrossel.querySelectorAll("[data-noticia-slide]")];
    const indicadoresNoticias = [...noticiasCarrossel.querySelectorAll("[data-noticia-ir]")];
    let noticiaAtual = 0;

    const mostrarNoticia = indice => {
      noticiaAtual = (indice + slidesNoticias.length) % slidesNoticias.length;
      slidesNoticias.forEach((slide, i) => {
        const ativo = i === noticiaAtual;
        slide.hidden = !ativo;
        slide.setAttribute("aria-hidden", String(!ativo));
        if (!ativo) slide.querySelectorAll("video").forEach(video => video.pause());
      });
      indicadoresNoticias.forEach((botao, i) => {
        botao.setAttribute("aria-pressed", String(i === noticiaAtual));
      });
    };

    noticiasCarrossel.querySelector("[data-noticia-anterior]").addEventListener("click", () => mostrarNoticia(noticiaAtual - 1));
    noticiasCarrossel.querySelector("[data-noticia-proxima]").addEventListener("click", () => mostrarNoticia(noticiaAtual + 1));
    indicadoresNoticias.forEach(botao => botao.addEventListener("click", () => mostrarNoticia(Number(botao.dataset.noticiaIr))));
  }

  /* Banner com pontos no celular */
  const slides = [...document.querySelectorAll(".hero__slide")];
  const dots = [...document.querySelectorAll(".hero__dots button")];
  let slideAtual = 0;
  let slideTimer;
  const irParaSlide = (n) => {
    if (!slides.length) return;
    slideAtual = (n + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("is-active", i === slideAtual));
    dots.forEach((d, i) => {
      d.classList.toggle("is-on", i === slideAtual);
      d.setAttribute("aria-selected", String(i === slideAtual));
    });
  };
  dots.forEach((d, i) => d.addEventListener("click", () => irParaSlide(i)));
  const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const telaPequena = () => window.matchMedia("(max-width: 820px)").matches;
  const ligarSlides = () => {
    clearInterval(slideTimer);
    if (reduzirMovimento || !telaPequena()) return;
    slideTimer = setInterval(() => irParaSlide(slideAtual + 1), 5500);
  };
  ligarSlides();
  window.addEventListener("resize", ligarSlides);

});
