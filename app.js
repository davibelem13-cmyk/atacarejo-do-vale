/* Atacarejo do Vale: comportamento do site */
(function () {
  "use strict";
  var L = window.LOJA, P = window.PRODUTOS;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var porId = {}; P.forEach(function (p) { porId[p.id] = p; });
  var reduz = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ORIGEM = location.origin;

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function brl(v) { return "R$ " + v.toFixed(2).replace(".", ","); }
  function foto(p) { return "/assets/p/" + p.foto + ".webp"; }
  function un(p) { return p.kg ? "kg" : "un"; }
  function zap(txt) { return "https://wa.me/" + L.whatsapp + (txt ? "?text=" + encodeURIComponent(txt) : ""); }
  function precoHTML(v, p) {
    var s = v.toFixed(2).split(".");
    return '<span class="preco" aria-label="' + brl(v) + (p && p.kg ? " o quilo" : "") + '"><span class="rs">R$</span><span class="int">' + s[0] + '</span><span class="cent">,' + s[1] + "</span>" + (p && p.kg ? '<span class="un">/kg</span>' : "") + "</span>";
  }
  function semAcento(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }

  /* ---------- links fixos ---------- */
  var oi = "Olá, " + L.nome + "! Vim pelo site.";
  ["#link-atendimento", "#zap-flutuante", "#rod-atendimento"].forEach(function (s) { $(s).href = zap(oi); });
  $("#rod-zap").textContent = L.whatsappTexto;
  $("#chamar-busca").href = zap(oi + " Procuro um produto que não achei no site.");

  /* ---------- abertura ---------- */
  var intro = $("#intro");
  if (document.documentElement.classList.contains("com-intro")) {
    try { sessionStorage.setItem("av_intro", "1"); } catch (e) {}
    var fim = function () { document.documentElement.classList.remove("com-intro"); intro.remove(); };
    intro.addEventListener("animationend", function (e) { if (e.animationName === "introSai") fim(); });
    intro.addEventListener("click", function () { intro.classList.add("sai"); });
    setTimeout(fim, 4200);
  } else { intro.remove(); }

  /* ---------- carrinho (estado) ---------- */
  var car = {};
  try { car = JSON.parse(localStorage.getItem("av_carrinho") || "{}") || {}; } catch (e) { car = {}; }
  Object.keys(car).forEach(function (id) { if (!porId[id] || !(car[id] > 0)) delete car[id]; });
  function salvar() { try { localStorage.setItem("av_carrinho", JSON.stringify(car)); } catch (e) {} }
  function unit(p, q) { return p.atacado && q >= p.atacado.min ? p.atacado.preco : p.preco; }

  function setQtd(id, q, origemEl) {
    var antes = car[id] || 0;
    q = Math.max(0, Math.min(999, q));
    if (q) car[id] = q; else delete car[id];
    salvar(); atualizar();
    var p = porId[id];
    if (q > antes && origemEl) voaCarrinho(origemEl, p);
    if (p.atacado && antes < p.atacado.min && q >= p.atacado.min) toast("Preço de atacado ativado: " + brl(p.atacado.preco) + " cada");
  }

  /* ---------- cards ---------- */
  function controle(p) {
    var q = car[p.id] || 0;
    if (!q) return '<button class="add" type="button" data-mais="' + p.id + '" aria-label="Adicionar ' + esc(p.nome) + ' ao carrinho">+</button>';
    return '<div class="qtd" role="group" aria-label="Quantidade de ' + esc(p.nome) + '"><button type="button" data-menos="' + p.id + '" aria-label="Diminuir">−</button><span>' + q + '</span><button type="button" data-mais="' + p.id + '" aria-label="Aumentar">+</button></div>';
  }
  function card(p) {
    return '<article class="card" data-id="' + p.id + '">' +
      (p.oferta ? '<span class="selo-oferta">OFERTA</span>' : "") +
      '<button class="card-foto" type="button" data-ver="' + p.id + '" aria-label="Ver ' + esc(p.nome) + '"><img src="' + foto(p) + '" alt="' + esc(p.nome + ", " + p.detalhe) + '" loading="lazy"></button>' +
      '<h3 class="card-nome">' + esc(p.nome) + "</h3>" +
      '<p class="card-det">' + esc(p.detalhe) + "</p>" +
      '<div class="card-precos">' + precoHTML(p.preco, p) + '<span class="ctl">' + controle(p) + "</span></div>" +
      (p.atacado ? '<p class="atac">A partir de ' + p.atacado.min + " " + un(p) + ": <b>" + brl(p.atacado.preco) + "</b> " + (p.kg ? "o kg" : "cada") + "</p>" : "") +
      "</article>";
  }
  $("#grade-vendidos").innerHTML = P.filter(function (p) { return p.maisVendido; }).slice(0, 4).map(card).join("");

  /* departamentos + busca */
  var filtroDep = "", termo = "";
  var chips = $("#chips");
  chips.innerHTML = '<button class="chip" type="button" data-dep="" aria-pressed="true">Todos</button>' +
    L.departamentos.map(function (d) { return '<button class="chip" type="button" data-dep="' + d.id + '" aria-pressed="false">' + esc(d.nome) + "</button>"; }).join("");
  $("#dep-lista").innerHTML = L.departamentos.map(function (d) {
    var n = P.filter(function (p) { return p.dep === d.id; }).length;
    return '<li><button type="button" data-dep="' + d.id + '">' + esc(d.nome) + " <small>" + n + "</small></button></li>";
  }).join("");

  function renderTodos() {
    var t = semAcento(termo.trim());
    var lista = P.filter(function (p) {
      if (filtroDep && p.dep !== filtroDep) return false;
      if (t) return semAcento(p.nome + " " + p.detalhe + " " + p.dep).indexOf(t) >= 0;
      return true;
    });
    $("#grade-todos").innerHTML = lista.map(card).join("");
    $("#vazio").hidden = lista.length > 0;
    var dep = L.departamentos.filter(function (d) { return d.id === filtroDep; })[0];
    $("#titulo-produtos").textContent = t ? 'Resultados para "' + termo.trim() + '"' : dep ? dep.nome : "Todos os produtos";
    $$(".chip", chips).forEach(function (c) { c.setAttribute("aria-pressed", String(c.dataset.dep === filtroDep)); });
  }
  renderTodos();

  function irParaProdutos() { $("#produtos").scrollIntoView({ behavior: reduz ? "auto" : "smooth", block: "start" }); }
  chips.addEventListener("click", function (e) { var b = e.target.closest("[data-dep]"); if (!b) return; filtroDep = b.dataset.dep; renderTodos(); });
  var depBtn = $("#dep-btn"), depLista = $("#dep-lista");
  function depAbre(v) { depLista.hidden = !v; depBtn.setAttribute("aria-expanded", String(v)); }
  depBtn.addEventListener("click", function (e) { e.stopPropagation(); depAbre(depLista.hidden); });
  depLista.addEventListener("click", function (e) {
    var b = e.target.closest("[data-dep]"); if (!b) return;
    filtroDep = b.dataset.dep; termo = ""; $("#busca-campo").value = ""; renderTodos(); depAbre(false); irParaProdutos();
  });
  document.addEventListener("click", function (e) { if (!depLista.hidden && !e.target.closest(".dep-wrap")) depAbre(false); });

  var buscaT;
  $("#busca-campo").addEventListener("input", function (e) {
    termo = e.target.value; filtroDep = ""; clearTimeout(buscaT); buscaT = setTimeout(renderTodos, 120);
  });
  $("#busca").addEventListener("submit", function (e) { e.preventDefault(); termo = $("#busca-campo").value; filtroDep = ""; renderTodos(); irParaProdutos(); $("#busca-campo").blur(); });

  /* cliques nos cards (delegado) */
  document.addEventListener("click", function (e) {
    var m = e.target.closest("[data-mais]"), n = e.target.closest("[data-menos]"), v = e.target.closest("[data-ver]");
    if (m) { var id = m.dataset.mais; var cardEl = m.closest(".card,.pm,.car-item"); setQtd(id, (car[id] || 0) + 1, cardEl && cardEl.querySelector("img")); }
    else if (n) { var id2 = n.dataset.menos; setQtd(id2, (car[id2] || 0) - 1); }
    else if (v) { abrirProduto(v.dataset.ver); }
  });

  function atualizar() {
    $$(".card").forEach(function (c) { var p = porId[c.dataset.id]; $(".ctl", c).innerHTML = controle(p); });
    var pm = $(".pm"); if (pm) $(".ctl", pm).innerHTML = controle(porId[pm.dataset.id]);
    var tot = Object.keys(car).reduce(function (s, k) { return s + car[k]; }, 0);
    var c = $("#contador"); c.hidden = !tot; c.textContent = tot;
    c.classList.remove("pula"); void c.offsetWidth; c.classList.add("pula");
    renderCarrinho();
  }

  /* produto voando para o carrinho */
  function voaCarrinho(img, p) {
    if (reduz || !img) return;
    var a = img.getBoundingClientRect(), b = $("#abrir-carrinho").getBoundingClientRect();
    if (!a.width) return;
    var f = document.createElement("img"); f.src = foto(p); f.alt = ""; f.className = "voa-carrinho";
    f.style.left = (a.left + a.width / 2 - 35) + "px"; f.style.top = (a.top + a.height / 2 - 35) + "px";
    document.body.appendChild(f);
    requestAnimationFrame(function () {
      f.style.transform = "translate(" + (b.left + b.width / 2 - a.left - a.width / 2) + "px," + (b.top + b.height / 2 - a.top - a.height / 2) + "px) scale(.25)";
      f.style.opacity = ".4";
    });
    setTimeout(function () { f.remove(); }, 700);
  }

  /* ---------- gaveta do carrinho ---------- */
  function renderCarrinho() {
    var ids = Object.keys(car), corpo = $("#car-corpo"), form = $("#car-form");
    if (!ids.length) {
      corpo.innerHTML = '<div class="car-vazio"><img src="/assets/p/banana.webp" alt=""><p><b>Seu carrinho está vazio.</b><br>Toque no + dos produtos para montar o pedido.</p></div>';
      form.hidden = true; return;
    }
    var total = 0, cheio = 0;
    corpo.innerHTML = ids.map(function (id) {
      var p = porId[id], q = car[id], u = unit(p, q), sub = u * q; total += sub; cheio += p.preco * q;
      var nota = !p.atacado ? "" : q >= p.atacado.min ? '<span class="ok">Preço de atacado: ' + brl(u) + " " + (p.kg ? "o kg" : "cada") + "</span>"
        : '<span class="falta">Mais ' + (p.atacado.min - q) + " " + un(p) + " e cada um sai " + brl(p.atacado.preco) + "</span>";
      return '<div class="car-item" data-id="' + id + '"><img src="' + foto(p) + '" alt=""><div><h3>' + esc(p.nome) + " · " + esc(p.detalhe) + "</h3><p>" + q + " " + un(p) + " × " + brl(u) + " = <b>" + brl(sub) + "</b></p><p>" + nota + "</p></div>" +
        '<div class="qtd"><button type="button" data-menos="' + id + '" aria-label="Diminuir">−</button><span>' + q + '</span><button type="button" data-mais="' + id + '" aria-label="Aumentar">+</button></div></div>';
    }).join("");
    var eco = cheio - total;
    $("#car-totais").innerHTML = (eco > 0.009 ? '<div class="car-linha eco"><span>Economia no atacado</span><span>− ' + brl(eco) + "</span></div>" : "") +
      '<div class="car-linha total"><span>Total</span><span>' + brl(total) + "</span></div>";
    form.hidden = false;
  }
  var gaveta = $("#carrinho"), ultimoFoco = null;
  function abrir(el) { ultimoFoco = document.activeElement; el.hidden = false; document.body.style.overflow = "hidden"; var f = el.querySelector(".fechar"); if (f) f.focus(); }
  function fechar(el) { el.hidden = true; if (!$(".gaveta:not([hidden]),.modal:not([hidden])")) document.body.style.overflow = ""; if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus(); }
  $("#abrir-carrinho").addEventListener("click", function () { renderCarrinho(); abrir(gaveta); });
  document.addEventListener("click", function (e) {
    var f = e.target.closest("[data-fecha]"); if (f) { fechar(f.closest(".gaveta,.modal")); return; }
    var a = e.target.closest("[data-abre]"); if (a) { e.preventDefault(); abrirModal(a.dataset.abre); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { var abertos = $$(".gaveta:not([hidden]),.modal:not([hidden])"); if (abertos.length) fechar(abertos[abertos.length - 1]); depAbre(false); }
  });
  $$("input[name=entrega]").forEach(function (r) { r.addEventListener("change", function () { var ent = $("input[name=entrega]:checked").value === "Entrega"; $("#campo-end").hidden = !ent; $("#campo-end input").required = ent; }); });

  $("#car-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var fd = new FormData(e.target), ids = Object.keys(car); if (!ids.length) return;
    var loja = L.lojas.filter(function (l) { return l.id === lojaAtual; })[0] || L.lojas[0];
    var total = 0, linhas = ids.map(function (id) {
      var p = porId[id], q = car[id], u = unit(p, q); total += u * q;
      return "• " + q + " " + un(p) + " " + p.nome + " (" + p.detalhe + ") — " + brl(u * q) + (p.atacado && q >= p.atacado.min ? " [atacado]" : "") + "\n  Foto: " + ORIGEM + "/foto/" + id;
    });
    var msg = "Olá, " + L.nome + "! Quero fazer este pedido:\n\n" + linhas.join("\n") + "\n\nTotal: " + brl(total) +
      "\nLoja: " + loja.nome + "\nNome: " + fd.get("nome") + "\nReceber: " + fd.get("entrega") +
      (fd.get("entrega") === "Entrega" ? "\nEndereço: " + fd.get("endereco") : "") + "\nPagamento: " + fd.get("pagamento");
    window.open(zap(msg), "_blank", "noopener");
    car = {}; salvar(); atualizar(); fechar(gaveta); toast("Pedido aberto no WhatsApp. É só enviar!");
  });

  /* ---------- modais ---------- */
  function abrirModal(id) {
    if (id === "encarte-modal") montarEncarte();
    abrir($("#" + id));
  }
  function abrirProduto(id) {
    var p = porId[id]; if (!p) return;
    $("#pm-conteudo").innerHTML = '<div class="pm" data-id="' + p.id + '"><div class="pm-foto"><img src="' + foto(p) + '" alt="' + esc(p.nome) + '"></div><div class="pm-info">' +
      (p.oferta ? '<span class="selo-oferta" style="position:static;align-self:flex-start">OFERTA</span>' : "") +
      '<h2 id="pm-nome">' + esc(p.nome) + '</h2><p class="card-det">' + esc(p.detalhe) + "</p>" +
      '<div class="card-precos">' + precoHTML(p.preco, p) + '<span class="ctl">' + controle(p) + "</span></div>" +
      (p.atacado ? '<p class="atac">A partir de ' + p.atacado.min + " " + un(p) + ": <b>" + brl(p.atacado.preco) + "</b> " + (p.kg ? "o kg" : "cada") + "</p>" : "") +
      '<a class="btn-linha" href="' + zap("Olá! Tenho uma dúvida sobre: " + p.nome + " (" + p.detalhe + ") " + ORIGEM + "/foto/" + p.id) + '" target="_blank" rel="noopener">Perguntar no WhatsApp</a></div></div>';
    abrir($("#produto-modal"));
  }
  function montarEncarte() {
    var lista = P.slice().sort(function (a, b) { return (b.oferta ? 1 : 0) - (a.oferta ? 1 : 0); });
    $("#enc-grade").innerHTML = lista.map(function (p) {
      var s = p.preco.toFixed(2).replace(".", ",");
      return '<button class="enc-item" type="button" data-ver="' + p.id + '"><img src="' + foto(p) + '" alt="" loading="lazy"><strong>' + esc(p.nome) + "</strong><small>" + esc(p.detalhe) + '</small><span class="enc-tag"><small>R$</small>' + s + (p.kg ? '<small>/kg</small>' : "") + "</span>" +
        (p.atacado ? '<span class="enc-atac">' + p.atacado.min + "+ " + un(p) + ": " + brl(p.atacado.preco) + "</span>" : "") + "</button>";
    }).join("");
    $("#enc-compartilhar").href = "https://wa.me/?text=" + encodeURIComponent("Olha as ofertas da semana do " + L.nome + ": " + ORIGEM + "/#encarte");
  }
  $("#enc-imprimir").addEventListener("click", function () { window.print(); });
  $("#clube-form").addEventListener("submit", function (e) {
    e.preventDefault(); var fd = new FormData(e.target);
    window.open(zap("Olá! Quero participar do Clube do Vale e receber as ofertas da semana.\nNome: " + fd.get("nome") + (fd.get("bairro") ? "\nBairro/cidade: " + fd.get("bairro") : "")), "_blank", "noopener");
    fechar($("#clube-modal")); e.target.reset();
  });

  /* lojas */
  var lojaAtual = L.lojas[0].id;
  try { var lsl = localStorage.getItem("av_loja"); if (lsl && L.lojas.some(function (l) { return l.id === lsl; })) lojaAtual = lsl; } catch (e) {}
  function renderLojas() {
    var l0 = L.lojas.filter(function (l) { return l.id === lojaAtual; })[0];
    $("#loja-atual").textContent = l0.nome;
    $("#lojas-lista").innerHTML = L.lojas.map(function (l) {
      return '<article class="loja"><h3>' + esc(l.nome) + "</h3><p>" + esc(l.endereco) + "</p><p>" + esc(l.horario) + '</p><div class="loja-acoes"><a class="btn-azul" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(L.nome + " " + l.nome) + '" target="_blank" rel="noopener">Como chegar</a><a class="btn-zap" href="' + zap(oi) + '" target="_blank" rel="noopener">WhatsApp</a></div></article>';
    }).join("");
    $("#lm-lista").innerHTML = L.lojas.map(function (l) { return '<button type="button" data-loja="' + l.id + '" aria-pressed="' + (l.id === lojaAtual) + '"><b>' + esc(l.nome) + "</b><small>" + esc(l.endereco) + "</small></button>"; }).join("");
  }
  renderLojas();
  $("#lm-lista").addEventListener("click", function (e) {
    var b = e.target.closest("[data-loja]"); if (!b) return; lojaAtual = b.dataset.loja;
    try { localStorage.setItem("av_loja", lojaAtual); } catch (er) {}
    renderLojas(); fechar($("#lojas-modal")); toast("Loja escolhida: " + $("#loja-atual").textContent);
  });

  var toastT;
  function toast(t) { var el = $("#toast"); el.textContent = t; el.classList.add("ve"); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove("ve"); }, 2600); }

  atualizar();

  /* ---------- OFERTÃO: rolagem cinematográfica ---------- */
  var cine = $("#cine"), banner = $("#banner"), voadores = $("#voadores"), cesta = $(".cesta"), palco = $(".cine-palco");
  var topo = $("#topo");
  function topoH() { document.documentElement.style.setProperty("--topo-h", topo.offsetHeight + "px"); }
  topoH(); window.addEventListener("resize", topoH);

  var VOA = [
    { f: "oleo", w: .13, x: .56, y: .10, r: -24 },
    { f: "banana",  w: .17, x: .88, y: .16, r: 22 },
    { f: "leite",   w: .12, x: .63, y: .78, r: 14 },
    { f: "arroz",   w: .15, x: .95, y: .70, r: -12 },
    { f: "maca",    w: .11, x: .74, y: .06, r: 8 },
    { f: "pao",     w: .12, x: .52, y: .50, r: -16 }
  ];
  var VOA_CEL = [
    { x: .14, y: .52, w: .22 }, { x: .86, y: .47, w: .26 }, { x: .62, y: .55, w: .20 },
    { x: .9, y: .64, w: .24 }, { x: .36, y: .6, w: .2 }, { x: .1, y: .72, w: .22 }
  ];
  var imgs = VOA.map(function (v) { var i = new Image(); i.src = "/assets/p/" + v.f + ".webp"; i.alt = ""; voadores.appendChild(i); return i; });
  var geo = null;
  function medir() {
    var b = banner.getBoundingClientRect(), c = cesta.getBoundingClientRect(), cel = innerWidth <= 760;
    geo = { w: b.width, h: b.height, cx: c.left - b.left + c.width * .5, cy: c.top - b.top + c.height * .38, cel: cel, cw: c.width };
  }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  var ultimoP = -1;
  function desenha() {
    if (!geo) medir();
    var r = cine.getBoundingClientRect(), stickyTop = parseFloat(getComputedStyle(palco).top) || 0;
    var curso = cine.offsetHeight - palco.offsetHeight;
    var p = cl((stickyTop - r.top) / Math.max(1, curso));
    if (Math.abs(p - ultimoP) < .0005) return; ultimoP = p;
    VOA.forEach(function (v, i) {
      var c = geo.cel ? VOA_CEL[i] : v;
      var w = (geo.cel ? c.w : v.w) * geo.w * (geo.cel ? 1 : .9);
      var sx = c.x * geo.w - w / 2, sy = c.y * geo.h - w / 2;
      var ex = geo.cx - w / 2, ey = geo.cy - w / 2;
      var ini = .04 + i * .085, t = ease(cl((p - ini) / .42));
      var x = sx + (ex - sx) * t, y = sy + (ey - sy) * t - Math.sin(t * Math.PI) * geo.h * (geo.cel ? .05 : .22);
      var s = 1 - .7 * t, rot = v.r * (1 - t) + (i % 2 ? 1 : -1) * 160 * t;
      var o = t < .82 ? 1 : 1 - (t - .82) / .18;
      var im = imgs[i];
      im.style.setProperty("--w", w + "px");
      im.style.transform = "translate(" + x + "px," + y + "px) scale(" + s + ") rotate(" + rot + "deg)";
      im.style.opacity = o;
    });
    // cesta pula quando recebe cada produto
    var pulo = 0; VOA.forEach(function (v, i) { var ini = .04 + i * .085 + .42; var d = p - ini; if (d > 0 && d < .06) pulo = Math.max(pulo, Math.sin(d / .06 * Math.PI)); });
    banner.style.setProperty("--cs", 1 + pulo * .045);
    banner.style.setProperty("--cy", pulo * 6 + "px");
    banner.style.setProperty("--r", .35 + .65 * cl(p * 1.6));
    var fimP = cl((p - .8) / .15);
    banner.style.setProperty("--bs", 1 + .08 * Math.sin(fimP * Math.PI));
    document.documentElement.style.setProperty("--dica", 1 - cl(p * 4));
  }
  if (reduz) { voadores.remove(); }
  else {
    var pedido = false;
    var tick = function () { pedido = false; desenha(); };
    var pede = function () { if (!pedido) { pedido = true; requestAnimationFrame(tick); } };
    addEventListener("scroll", pede, { passive: true });
    addEventListener("resize", function () { geo = null; ultimoP = -1; pede(); });
    if (cesta.complete) pede(); else cesta.addEventListener("load", function () { geo = null; ultimoP = -1; pede(); });
    pede();
    // fontes podem mudar a altura do topo
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { topoH(); geo = null; ultimoP = -1; pede(); });
  }

  /* ---------- abrir pelo link (?p=ID ou #encarte) ---------- */
  var mp = location.search.match(/[?&]p=([\w-]+)/);
  if (mp && porId[mp[1]]) {
    var alvo = $('#grade-todos .card[data-id="' + mp[1] + '"]');
    if (alvo) { alvo.scrollIntoView({ block: "center" }); alvo.classList.add("destaque"); }
    abrirProduto(mp[1]);
  } else if (location.hash === "#encarte") { abrirModal("encarte-modal"); }
})();
