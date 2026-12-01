/* Tema claro/escuro do Lavanda Minimal, compartilhado pelas páginas. */
(() => {
  const chave = "lavanda-tema";
  const botao = document.getElementById("btnTema");
  const meta = document.querySelector('meta[name="theme-color"]');

  function aplica(escuro) {
    document.documentElement.setAttribute("data-theme", escuro ? "dark" : "light");
    if (meta) meta.setAttribute("content", escuro ? "#111113" : "#f6f6f8");
    if (botao) {
      botao.textContent = escuro ? "Tema claro" : "Tema escuro";
      botao.setAttribute("aria-pressed", escuro ? "true" : "false");
    }
    try { localStorage.setItem(chave, escuro ? "dark" : "light"); } catch (e) {}
  }

  let inicial = "light";
  try {
    inicial = localStorage.getItem(chave) || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  } catch (e) {}
  aplica(inicial === "dark");
  if (botao) {
    botao.addEventListener("click", () => {
      aplica(document.documentElement.getAttribute("data-theme") !== "dark");
    });
  }
})();