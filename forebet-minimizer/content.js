// Remove somente o botão global errado do topo
(function removeTopGlobalButton() {

  function isTopButton(btn) {
    // se NÃO estiver dentro de nenhuma liga (schema), então é o botão errado
    return !btn.closest('.schema');
  }

  function checkAndRemove() {
    const btns = document.querySelectorAll('#fb-global-toggle');

    btns.forEach(btn => {
      if (isTopButton(btn)) {
        try { 
          btn.remove(); 
          console.log('FBHelper: botão errado do topo removido'); 
        } catch(e){}
      }
    });
  }

  // remove agora
  checkAndRemove();

  // observa DOM para remover recriações
  const obs = new MutationObserver(() => checkAndRemove());
  obs.observe(document.body, { childList: true, subtree: true });

  // opcional: interrompe após 30s
  setTimeout(() => obs.disconnect(), 30000);

})();


(function () {
  console.log("Forebet Helper carregado!");

  // prefixo para atributos e ids próprios
  const UID = "fbhelper_v1";

  // remove elementos que a extensão possa ter criado em execuções anteriores
  function cleanup() {
    // global
    const g = document.querySelector("#fb-global-toggle");
    if (g) g.remove();

    // botões individuais e wrappers que criamos antes
    document.querySelectorAll(`.fb-btn, .fb-wrapper-${UID}`).forEach(el => {
      // se for wrapper, restaurar o link interno para o pai título (fallback seguro)
      if (el.classList && el.classList.contains(`fb-wrapper-${UID}`)) {
        const link = el.querySelector("a");
        const parent = el.parentElement;
        if (link && parent) parent.replaceChild(link, el);
        else el.remove();
      } else {
        el.remove();
      }
    });

    // remover quaisquer atributos data que usamos
    document.querySelectorAll(`[data-${UID}]`).forEach(el => {
      el.removeAttribute(`data-${UID}`);
    });
  }

  // encontra ligas com base no seletor que você mostrou
  function getLeagues() {
    const titles = document.querySelectorAll(".mleaguename");
    let leagues = [];

    titles.forEach((title, index) => {
      const nextTitle = titles[index + 1];
      let games = [];

      let el = title.nextElementSibling;
      while (el && el !== nextTitle) {
        if (el.classList && el.classList.contains("rcnt")) {
          games.push(el);
        }
        el = el.nextElementSibling;
      }

      leagues.push({ title, games });
    });

    return leagues;
  }

  // cria botão global (idempotente)
  function createGlobalButton() {
    if (document.querySelector("#fb-global-toggle")) return;

    const btn = document.createElement("button");
    btn.id = "fb-global-toggle";
    btn.innerText = "Minimizar tudo";
    btn.style.position = "sticky";
    btn.style.top = "0";
    btn.style.zIndex = "999999";
    btn.style.padding = "10px 16px";
    btn.style.margin = "10px";
    btn.style.fontSize = "15px";
    btn.style.cursor = "pointer";
    btn.style.background = "#ff3b3b";
    btn.style.color = "white";
    btn.style.border = "none";
    btn.style.borderRadius = "6px";

    // insere antes do primeiro bloco main para não ficar dentro de tags clickáveis
    const first = document.querySelector("body");
    if (first) first.prepend(btn);
    else document.body.prepend(btn);

    btn.addEventListener("click", () => {
      const leagues = getLeagues();
      const minimizing = btn.innerText === "Minimizar tudo";

      leagues.forEach(({ games }) => {
        games.forEach(g => g.style.display = minimizing ? "none" : "block");
      });

      btn.innerText = minimizing ? "Expandir tudo" : "Minimizar tudo";
    });
  }

  // cria botões por liga, sem duplicar e com marcação
  function createLeagueButtons() {
    const leagues = getLeagues();

    leagues.forEach(({ title, games }) => {
      // marcar para não recriar
      if (title.getAttribute(`data-${UID}`) === "processed") return;

      // criar botão
      const btn = document.createElement("button");
      btn.className = "fb-btn";
      btn.innerText = "Minimizar";
      btn.style.cursor = "pointer";

      // wrapper para evitar conflito com link
      const wrapper = document.createElement("div");
      wrapper.className = `fb-wrapper-${UID}`;
      wrapper.style.display = "flex";
      wrapper.style.alignItems = "center";
      wrapper.style.gap = "10px";

      const link = title.querySelector("a");

      try {
        if (link) {
          // se link já estiver dentro de outro wrapper nosso (proteção extra)
          if (link.parentElement && link.parentElement.classList.contains(`fb-wrapper-${UID}`)) {
            // apenas insere o botão antes do link
            link.parentElement.insertBefore(btn, link);
          } else {
            title.replaceChild(wrapper, link);
            wrapper.appendChild(btn);
            wrapper.appendChild(link);
          }
        } else {
          // fallback: apenas prepend no title
          title.prepend(btn);
        }
      } catch (e) {
        console.error("FBHelper: erro ao inserir wrapper", e);
        // fallback simples
        title.prepend(btn);
      }

      // evento do botão
      btn.addEventListener("click", () => {
        const hidden = games.length > 0 && games[0].style.display === "none";
        games.forEach(g => g.style.display = hidden ? "block" : "none");
        btn.innerText = hidden ? "Minimizar" : "Expandir";
      });

      // marcar como processado
      title.setAttribute(`data-${UID}`, "processed");
    });
  }

  // observa mudanças e roda a criação (idempotente)
  function observe() {
    const observer = new MutationObserver(() => {
      createLeagueButtons();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // inicializa: limpa, cria e observa
  function init() {
    try {
      cleanup();
    } catch (e) {
      console.warn("FBHelper: cleanup falhou", e);
    }
    createGlobalButton();
    createLeagueButtons();
    observe();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})();
function addTopGlobalButton() {
  const firstLeague = document.querySelector(".mleaguename");
  if (!firstLeague) return;

  // Se já existir, não recriar
  if (document.querySelector("#fb-top-global-toggle")) return;

  const wrapper = document.createElement("div");
  wrapper.style.display = "flex";
  wrapper.style.justifyContent = "flex-start";
  wrapper.style.margin = "10px 0";

  const btn = document.createElement("button");
  btn.id = "fb-top-global-toggle";
  btn.innerText = "Minimizar tudo";
  btn.style.background = "#ff3b3b";
  btn.style.color = "white";
  btn.style.border = "none";
  btn.style.padding = "6px 12px";
  btn.style.borderRadius = "6px";
  btn.style.cursor = "pointer";
  btn.style.fontSize = "13px";

  wrapper.appendChild(btn);
  firstLeague.parentElement.insertBefore(wrapper, firstLeague);

  btn.addEventListener("click", () => {
    const leagues = document.querySelectorAll(".rcnt");
    const shouldMinimize = btn.innerText === "Minimizar tudo";

    leagues.forEach(g => {
      g.style.display = shouldMinimize ? "none" : "block";
    });

    btn.innerText = shouldMinimize ? "Expandir tudo" : "Minimizar tudo";
  });
}

// Inserir após 1 segundo (para garantir carregamento)
setTimeout(addTopGlobalButton, 1000);
