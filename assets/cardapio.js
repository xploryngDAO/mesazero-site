/* Demonstração do cardápio do MesaZero: carrinho, total e cozinha no navegador. */
(() => {
  "use strict";
  const CHAVE = "mesazero-demo";

  // Dados de exemplo: prato, descrição, preço base e opcionais com acréscimo.
  const PRATOS = [
    { id: "pizza", nome: "Pizza margherita", desc: "Molho de tomate, muçarela e manjericão", preco: 54.9, opcionais: [["Borda catupiry", 8], ["Extra muçarela", 6]] },
    { id: "burger", nome: "Hambúrguer artesanal", desc: "Blend 160 g, queijo, picles e molho da casa", preco: 38.5, opcionais: [["Bacon", 7], ["Ovo", 4]] },
    { id: "batata", nome: "Batata rústica", desc: "Com páprica e alho crocante", preco: 24, opcionais: [["Cheddar", 6]] },
    { id: "salada", nome: "Salada caesar", desc: "Alface, frango grelhado, parmesão e croutons", preco: 32, opcionais: [["Frango extra", 9]] },
    { id: "refri", nome: "Refrigerante lata", desc: "350 ml, gelado", preco: 7.5, opcionais: [["Limão", 0]] },
  ];

  const ESTADOS = ["Recebido", "Em preparo", "Pronto"];

  let estado = carrega();

  function carrega() {
    try {
      const bruto = localStorage.getItem(CHAVE);
      if (bruto) return JSON.parse(bruto);
    } catch (e) {}
    return { itens: [], pedidos: [], seq: 1 };
  }
  function salva() {
    try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) {}
  }
  const brl = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const el = (tag, cls, txt) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined) n.textContent = txt;
    return n;
  };
  const limpa = (n) => { while (n.firstChild) n.removeChild(n.firstChild); return n; };

  function totalItem(item) {
    const prato = PRATOS.find((p) => p.id === item.prato);
    const extras = (item.opcionais || []).reduce((s, nome) => {
      const o = (prato.opcionais || []).find((x) => x[0] === nome);
      return s + (o ? o[1] : 0);
    }, 0);
    return (prato.preco + extras) * item.qtd;
  }
  const totalGeral = () => estado.itens.reduce((s, i) => s + totalItem(i), 0);

  function montaCardapio() {
    const alvo = document.getElementById("cardapio");
    limpa(alvo);
    PRATOS.forEach((p) => {
      const card = el("article", "lm-card prato");
      const linha = el("div", "prato__linha");
      linha.append(el("p", "prato__nome", p.nome));
      linha.append(el("span", "preco", brl(p.preco)));
      card.append(linha);
      card.append(el("p", "prato__desc lm-meta", p.desc));

      const opc = el("div", "prato__opc");
      (p.opcionais || []).forEach(([nome, preco]) => {
        const b = el("button", "lm-chip lm-chip--filter", preco ? nome + " +" + brl(preco) : nome);
        b.type = "button";
        b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", () => {
          const marcado = b.getAttribute("aria-pressed") === "true";
          b.setAttribute("aria-pressed", marcado ? "false" : "true");
        });
        b.dataset.prato = p.id;
        b.dataset.opcional = nome;
        opc.append(b);
      });
      card.append(opc);

      const pe = el("div", "prato__pe");
      const qtd = el("span", "lm-chip", "1 unidade");
      const menos = el("button", "lm-btn lm-btn--sm", "−");
      menos.type = "button";
      menos.setAttribute("aria-label", "Diminuir " + p.nome);
      const mais = el("button", "lm-btn lm-btn--sm", "+");
      mais.type = "button";
      mais.setAttribute("aria-label", "Aumentar " + p.nome);
      let q = 1;
      const atualiza = () => { qtd.textContent = q + (q > 1 ? " unidades" : " unidade"); };
      menos.addEventListener("click", () => { q = Math.max(1, q - 1); atualiza(); });
      mais.addEventListener("click", () => { q = Math.min(20, q + 1); atualiza(); });

      const add = el("button", "lm-btn lm-btn--primary lm-btn--sm", "Adicionar");
      add.type = "button";
      add.addEventListener("click", () => {
        const escolhidos = [...opc.querySelectorAll('[aria-pressed="true"]')].map((b) => b.dataset.opcional);
        estado.itens.push({ prato: p.id, qtd: q, opcionais: escolhidos });
        [...opc.querySelectorAll('[aria-pressed="true"]')].forEach((b) => b.setAttribute("aria-pressed", "false"));
        q = 1; atualiza(); salva(); desenha();
      });
      const controles = el("div", "lm-row");
      controles.append(menos, qtd, mais);
      pe.append(controles, add);
      card.append(pe);
      alvo.append(card);
    });
  }

  function desenhaCarrinho() {
    const lista = document.getElementById("itens");
    const vazio = document.getElementById("vazio");
    limpa(lista);
    estado.itens.forEach((item, i) => {
      const prato = PRATOS.find((p) => p.id === item.prato);
      const li = el("li", "carrinho__item");
      const nome = el("span", null, item.qtd + "× " + prato.nome);
      const valor = el("span", "preco", brl(totalItem(item)));
      const det = el("span", "lm-meta", (item.opcionais || []).join(" · ") || "sem opcionais");
      const remover = el("button", "lm-btn lm-btn--ghost lm-btn--sm", "remover");
      remover.type = "button";
      remover.addEventListener("click", () => { estado.itens.splice(i, 1); salva(); desenha(); });
      li.append(nome, valor, det, remover);
      lista.append(li);
    });
    vazio.hidden = estado.itens.length > 0;
    document.getElementById("qtdCarrinho").textContent = estado.itens.length + (estado.itens.length === 1 ? " item" : " itens");
    document.getElementById("total").textContent = brl(totalGeral());
    document.getElementById("enviar").disabled = estado.itens.length === 0;
  }

  function desenhaKds() {
    const alvo = document.getElementById("kds");
    const vazio = document.getElementById("kdsVazio");
    limpa(alvo);
    const grupos = ESTADOS.map((e) => ({ nome: e, pedidos: estado.pedidos.filter((p) => p.estado === e) }));
    grupos.forEach((g) => {
      const col = el("div", "lm-card pedido");
      const head = el("div", "lm-card__head");
      head.append(el("h4", null, g.nome));
      head.append(el("span", "lm-chip" + (g.nome === "Pronto" ? " lm-chip--success" : g.nome === "Em preparo" ? " lm-chip--warning" : ""), String(g.pedidos.length)));
      col.append(head);
      g.pedidos.forEach((p) => {
        const bloco = el("div");
        bloco.append(el("p", "lm-meta", "Pedido #" + p.numero + " · " + brl(p.total)));
        const ul = el("ul");
        p.itens.forEach((i) => {
          const prato = PRATOS.find((x) => x.id === i.prato);
          ul.append(el("li", "lm-meta", i.qtd + "× " + prato.nome + (i.opcionais.length ? " (" + i.opcionais.join(", ") + ")" : "")));
        });
        bloco.append(ul);
        const prox = ESTADOS[ESTADOS.indexOf(p.estado) + 1];
        if (prox) {
          const b = el("button", "lm-btn lm-btn--sm", "Marcar " + prox.toLowerCase());
          b.type = "button";
          b.addEventListener("click", () => { p.estado = prox; salva(); desenha(); });
          bloco.append(b);
        } else {
          const b = el("button", "lm-btn lm-btn--ghost lm-btn--sm", "Entregar e fechar");
          b.type = "button";
          b.addEventListener("click", () => { estado.pedidos = estado.pedidos.filter((x) => x !== p); salva(); desenha(); });
          bloco.append(b);
        }
        col.append(bloco);
      });
      if (!g.pedidos.length) col.append(el("p", "lm-meta", "—"));
      alvo.append(col);
    });
    vazio.hidden = estado.pedidos.length > 0;
  }

  function desenha() {
    desenhaCarrinho();
    desenhaKds();
  }

  document.addEventListener("DOMContentLoaded", () => {
    montaCardapio();
    desenha();
    document.getElementById("enviar").addEventListener("click", () => {
      if (!estado.itens.length) return;
      estado.pedidos.push({ numero: estado.seq++, estado: "Recebido", itens: estado.itens, total: totalGeral() });
      estado.itens = [];
      salva();
      desenha();
      document.getElementById("kds").scrollIntoView({ behavior: "smooth", block: "center" });
    });
    document.getElementById("zerar").addEventListener("click", () => {
      estado = { itens: [], pedidos: [], seq: 1 };
      salva(); desenha();
    });
  });
})();