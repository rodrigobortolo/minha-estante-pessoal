/* -----------------------------------------------------------------
   PARTE U — COMPLETAR FICHAS (um item por vez)
   Mostra um item de cada vez, com a capa grande e SÓ os campos que
   faltam. "Salvar e próximo" grava e já traz o seguinte; "Pular"
   deixa para depois; "Não tem" tira aquele campo da fila deste item.
   O que pode faltar está em PENDENCIAS (05-filtros-alertas.js).
   O lugar onde você parou fica guardado neste aparelho.
------------------------------------------------------------------ */
// Como cada pendência aparece no formulário: [campo do item, rótulo, tipo de campo, dica]
const CAMPOS_FILA = {
  semcapa: ["capa", "Capa", "capa", ""],
  semautor: ["autor", "Autor(es)", "text", "Ex.: Akira Toriyama"],
  semeditora: ["editora", "Editora", "text", "Ex.: Panini"],
  semano: ["ano", "Ano", "number", "Ex.: 2019"],
  sempaginas: ["paginas", "Páginas", "number", "Ex.: 208"],
  semgenero: ["generos", "Gêneros", "text", "Ex.: Aventura, Fantasia"],
  semdata: ["dataLeitura", "Lido em", "date", ""],
  semtexto: ["obs", "Sinopse", "textarea", "Do que trata a história?"],
  curta: ["obs", "Sinopse", "textarea", "Do que trata a história?"],
  semresumo: ["resumo", "Meu resumo", "textarea", "Conte com as suas palavras: o que acontece, o que achou…"],
};
const DA_COLECAO = ["autor", "editora", "generos"];      // campos que costumam se repetir na coleção

let fila = { campo: "", tipo: "", id: "" };              // "" em campo = tudo que falta
let filaCapa = "";                                       // foto escolhida para o item da tela
let filaAnteriores = [];                                 // ids por onde você passou (botão Voltar)
const prefFila = () => "fila-" + perfilAtual;
function lerFila() {
  try { fila = { campo: "", tipo: "", id: "", ...JSON.parse(lerPref(prefFila()) || "{}") }; } catch {}
  if (fila.campo && !CAMPOS_FILA[fila.campo]) fila.campo = "";
}
const gravarFila = () => gravarPref(prefFila(), JSON.stringify(fila));

// O que falta neste item, dentro do que está escolhido na tela
const pendenciasDaFila = () => PENDENCIAS.filter(p => fila.campo ? p[0] === fila.campo : !p[3]);
const faltaNoItem = (i) => pendenciasDaFila().filter(p => p[2](i));
const fichaCompleta = (i) => !PENDENCIAS.some(p => !p[3] && p[2](i));

// Todos os itens na ordem da fila: por coleção e volume (assim os volumes vêm juntos)
function ordemDaFila() {
  const nome = (i) => i.serie || i.titulo;
  return itens.filter(i => !fila.tipo || i.tipo === fila.tipo)
    .sort((a, b) => nome(a).localeCompare(nome(b), "pt-BR") || (a.volume || 0) - (b.volume || 0) || a.id.localeCompare(b.id));
}
// Procura o próximo pendente a partir de um item; no fim da lista, volta ao começo
function proximoPendente(id, incluirEle = false) {
  const ordem = ordemDaFila();
  const inicio = Math.max(0, ordem.findIndex(i => i.id === id)) + (incluirEle || !id ? 0 : 1);
  const volta = [...ordem.slice(inicio), ...ordem.slice(0, inicio)];
  const achado = volta.find(i => i.id !== (incluirEle ? "" : id) && faltaNoItem(i).length);
  return { item: achado || null, recomecou: Boolean(achado) && ordem.indexOf(achado) < inicio };
}

function abrirFila(campo = null) {
  lerFila();
  if (campo !== null && campo !== fila.campo) { fila.campo = campo; fila.id = ""; gravarFila(); }
  filaCapa = ""; filaAnteriores = [];
  $("formFila")?.remove();                               // sempre desenha de novo ao entrar
  mudarVisao("completar");
  window.scrollTo(0, 0);
}
function irPara(id) {
  fila.id = id || "";
  filaCapa = "";
  gravarFila();
  $("formFila")?.remove();
  desenhar();
  window.scrollTo(0, 0);
}

function campoDaFila(item, pendencia) {
  const [campo, rotulo, tipo, dica] = CAMPOS_FILA[pendencia[0]];
  if (tipo === "capa") return `
    <div class="fi-campo"><span class="fi-rotulo">Capa</span>
      <label class="btn fi-foto">🖼️ Escolher ou tirar foto<input type="file" accept="image/*" id="filaFoto" hidden></label>
      ${botaoNaoTem(pendencia[0])}</div>`;
  const valor = Array.isArray(item[campo]) ? item[campo].join(", ") : item[campo] || "";
  const id = "fila-" + campo;
  const entrada = tipo === "textarea"
    ? `<textarea id="${id}" name="${campo}" rows="6" placeholder="${dica}">${escapar(valor)}</textarea>`
    : `<input id="${id}" name="${campo}" type="${tipo}" ${tipo === "number" ? 'inputmode="numeric" min="1"' : ""} value="${escapar(valor)}" placeholder="${dica}" autocomplete="off"
        ${campo === "autor" ? 'list="filaAutores"' : campo === "editora" ? 'list="filaEditoras"' : ""}>`;
  // autor, editora e gêneros: sugere o que os outros volumes têm e oferece preencher a coleção toda
  let colecao = "";
  if (DA_COLECAO.includes(campo) && item.serie) {
    const irmaos = itens.filter(i => i.id !== item.id && chaveSerie(i.serie) === chaveSerie(item.serie));
    const textos = irmaos.map(i => Array.isArray(i[campo]) ? i[campo].join(", ") : (i[campo] || "").trim()).filter(Boolean);
    const usados = contar(textos).slice(0, 3);
    const vazios = irmaos.filter(i => vazio(i[campo])).length;
    colecao = `${usados.length ? `<div class="fi-sugestoes">Na coleção: ${usados.map(([t]) => `<button type="button" class="tag" data-fila-usar="${campo}" data-valor="${escapar(t)}">${escapar(t)}</button>`).join("")}</div>` : ""}
      ${vazios ? `<label class="marcar"><input type="checkbox" name="todos-${campo}"> Usar também ${vazios === 1 ? "no outro volume vazio" : `nos outros ${vazios} volumes vazios`} desta coleção</label>` : ""}`;
  }
  return `<div class="fi-campo"><label class="fi-rotulo" for="${id}">${rotulo}</label>${entrada}${colecao}${botaoNaoTem(pendencia[0])}</div>`;
}
const botaoNaoTem = (campo) => `<button type="button" class="link fi-naotem" data-fila-naotem="${campo}">${
  { semdata: "Não lembro a data", curta: "Está bom assim", semresumo: "Não vou escrever" }[campo] || "Não tem / não sei"}</button>`;

function desenharCompletar() {
  if (!itens.length) { visao = "inicio"; return desenhar(); }
  // a nuvem pode redesenhar a tela enquanto você digita: o formulário aberto não é trocado
  const aberto = $("formFila");
  if (aberto && aberto.dataset.id === fila.id && itens.some(i => i.id === fila.id)) return;

  const { item } = proximoPendente(fila.id, true);
  fila.id = item ? item.id : "";
  const doTipo = itens.filter(i => !fila.tipo || i.tipo === fila.tipo);
  const quantos = doTipo.filter(i => faltaNoItem(i).length).length;
  const completas = itens.filter(fichaCompleta).length;
  const conta = (p) => doTipo.filter(p[2]).length;
  const opcoes = [`<option value="">Tudo que falta</option>`].concat(PENDENCIAS.map(p =>
    `<option value="${p[0]}" ${p[0] === fila.campo ? "selected" : ""}>${capitalizar(p[1])} (${conta(p)})</option>`)).join("");
  const topo = `
    <div class="fi-topo">
      <h2>Completar fichas</h2>
      <div class="fi-filtros">
        <select id="filaCampo" aria-label="O que completar">${opcoes}</select>
        <select id="filaTipo" aria-label="Tipo"><option value="">Todos os tipos</option>${Object.entries(TIPOS).map(([v, t]) =>
          `<option value="${v}" ${v === fila.tipo ? "selected" : ""}>${t}</option>`).join("")}</select>
      </div>
      <p><b>${milhar(quantos)}</b> ${quantos === 1 ? "item nesta fila" : "itens nesta fila"} · ${milhar(completas)} de ${milhar(itens.length)} fichas completas</p>
      <span class="in-barra"><span style="width:${completas / itens.length * 100}%"></span></span>
    </div>`;
  if (!item) {
    $("grade").innerHTML = `<div class="completar">${topo}<div class="vazio"><strong>Nada pendente aqui!</strong>
      Escolha outra opção acima para continuar.</div></div>`;
    return;
  }
  const detalhe = [TIPOS[item.tipo], item.serie && `${item.serie}${item.volume ? " · vol. " + item.volume : ""}`, item.autor && primeiroAutor(item.autor), item.editora].filter(Boolean).join(" · ");
  $("grade").innerHTML = `
    <div class="completar">
      ${topo}
      <form id="formFila" data-id="${item.id}" novalidate>
        <button type="button" class="fi-capa" data-abrir="${item.id}" aria-label="Abrir a ficha de ${escapar(item.titulo)}">${capaInicio(item)}</button>
        <div class="fi-dados">
          <div class="fi-titulo"><h3>${escapar(item.titulo)}</h3>
          <p class="fi-detalhe">${escapar(detalhe)}${item.isbn ? `<br>ISBN ${escapar(item.isbn)}` : ""}</p>
            <button type="button" class="link" data-fila="editar">Editar tudo</button></div>
          ${faltaNoItem(item).map(p => campoDaFila(item, p)).join("")}
        </div>
        <div class="fi-botoes">
          <button type="button" class="btn" data-fila="voltar" ${filaAnteriores.length ? "" : "disabled"}>Voltar</button>
          <span class="espaco"></span>
          <button type="button" class="btn" data-fila="pular">Pular</button>
          <button type="submit" class="btn principal">Salvar e próximo</button>
        </div>
      </form>
      <datalist id="filaAutores">${valoresUnicos(itens.map(i => i.autor)).map(a => `<option value="${escapar(a)}">`).join("")}</datalist>
      <datalist id="filaEditoras">${valoresUnicos(itens.map(i => i.editora)).map(a => `<option value="${escapar(a)}">`).join("")}</datalist>
    </div>`;
}

// Troca os itens na memória e grava em segundo plano: o próximo aparece sem esperar a nuvem
function gravarSemEsperar(lista) {
  const novos = new Map(lista.map(i => [i.id, i]));
  itens = itens.map(i => novos.get(i.id) || i);
  salvarVarios(lista).catch(erro => { console.warn(erro); avisar("Não consegui salvar. Confira o espaço do aparelho e tente de novo."); });
}

function avancar(id) {
  filaAnteriores.push(id);
  const { item, recomecou } = proximoPendente(id);
  irPara(item ? item.id : "");
  return recomecou ? " Fim da lista: voltei ao começo." : "";
}

function salvarDaFila(formulario) {
  const item = itens.find(i => i.id === formulario.dataset.id);
  if (!item) return irPara("");
  const mudancas = {};
  for (const campo of formulario.querySelectorAll("input[name]:not([type=checkbox]), textarea[name]")) {
    const nome = campo.name, texto = campo.value.trim();
    const valor = campo.type === "number" ? Math.round(Number(texto)) || null : nome === "generos" ? listaUnica(texto) : texto;
    if (vazio(valor) || JSON.stringify(valor) === JSON.stringify(item[nome])) continue;
    mudancas[nome] = valor;
  }
  if (filaCapa) mudancas.capa = filaCapa;
  if (!Object.keys(mudancas).length) return avisar("Preencha algum campo, ou toque em Pular.");

  const comOrigem = (i, m) => ({ ...i, ...m, origem: { ...(i.origem || {}), ...Object.fromEntries(Object.keys(m).map(c => [c, "manual"])) } });
  const novos = [comOrigem(item, mudancas)], antigos = [item];
  for (const campo of DA_COLECAO) {
    if (!mudancas[campo] || !formulario.elements["todos-" + campo]?.checked) continue;
    for (const irmao of itens) {
      if (irmao.id === item.id || chaveSerie(irmao.serie) !== chaveSerie(item.serie) || !vazio(irmao[campo])) continue;
      const k = novos.findIndex(n => n.id === irmao.id);
      if (k >= 0) novos[k] = comOrigem(novos[k], { [campo]: mudancas[campo] });
      else { novos.push(comOrigem(irmao, { [campo]: mudancas[campo] })); antigos.push(irmao); }
    }
  }
  gravarSemEsperar(novos);
  const fim = avancar(item.id);
  avisar((novos.length > 1 ? `Salvo em ${novos.length} volumes.` : "Salvo.") + fim, { texto: "Desfazer", acao: () => {
    gravarSemEsperar(antigos);
    filaAnteriores.pop();
    irPara(item.id);
    avisar("Desfeito.");
  } });
}

// "Não tem / não sei": o campo deixa de contar como pendência neste item
function marcarNaoTem(id, pendencia) {
  const item = itens.find(i => i.id === id);
  if (!item) return;
  const formulario = $("formFila");
  const digitado = [...formulario.querySelectorAll("input[name]:not([type=checkbox]), textarea[name]")].map(c => [c.name, c.value]);
  const novo = pendencia === "semdata" ? { ...item, dataDesconhecida: true }
    : { ...item, semDado: [...new Set([...(item.semDado || []), pendencia])] };
  gravarSemEsperar([novo]);
  const aindaFalta = faltaNoItem(novo).length;
  if (!aindaFalta) avancar(id);
  else {                                                 // continua no item, sem perder o que você digitou
    const foto = filaCapa;
    irPara(id);
    if (foto && pendencia !== "semcapa") mostrarFotoDaFila(foto);
    for (const [nome, valor] of digitado) if ($("formFila").elements[nome]) $("formFila").elements[nome].value = valor;
  }
  avisar("Ok, não vou mais pedir isso neste item.", { texto: "Desfazer", acao: () => { gravarSemEsperar([item]); irPara(id); } });
}

function mostrarFotoDaFila(foto) {
  filaCapa = foto;
  $("formFila").querySelector(".fi-capa").innerHTML = capaInicio({ ...itens.find(i => i.id === fila.id), capa: foto });
}

$("grade").addEventListener("click", (e) => {
  if (visao !== "completar") return;
  const id = $("formFila")?.dataset.id;
  const naoTem = e.target.closest("[data-fila-naotem]");
  if (naoTem) return marcarNaoTem(id, naoTem.dataset.filaNaotem);
  const usar = e.target.closest("[data-fila-usar]");
  if (usar) { $("formFila").elements[usar.dataset.filaUsar].value = usar.dataset.valor; return; }
  const acao = e.target.closest("[data-fila]")?.dataset.fila;
  if (acao === "pular") { const fim = avancar(id); if (fim) avisar(fim.trim()); }
  if (acao === "voltar") irPara(filaAnteriores.pop());
  if (acao === "editar") editarTudo(id);
});
$("grade").addEventListener("change", async (e) => {
  if (e.target.id === "filaCampo" || e.target.id === "filaTipo") {
    fila[e.target.id === "filaCampo" ? "campo" : "tipo"] = e.target.value;
    filaAnteriores = [];
    return irPara("");
  }
  if (e.target.id === "filaFoto" && e.target.files[0]) {
    const id = fila.id;
    try {
      const foto = await lerImagem(e.target.files[0]);
      if (fila.id === id && $("formFila")) mostrarFotoDaFila(foto);
    } catch { avisar("Não consegui ler essa imagem."); }
  }
});
$("grade").addEventListener("submit", (e) => {
  if (e.target.id === "formFila") { e.preventDefault(); salvarDaFila(e.target); }
});
// Ctrl+Enter salva mesmo dentro da sinopse (onde Enter pula linha)
$("grade").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && e.target.closest("#formFila")) { e.preventDefault(); salvarDaFila($("formFila")); }
});
// "Editar tudo" abre o formulário inteiro, já com o que você digitou aqui
let salvouFormulario = false;
function editarTudo(id) {
  salvouFormulario = false;
  const digitado = [...$("formFila").querySelectorAll("input[name]:not([type=checkbox]), textarea[name]")];
  abrirFormulario(itens.find(i => i.id === id));
  for (const c of digitado) if (c.value.trim()) form.elements[c.name].value = c.value;
  if (filaCapa) { capaAtual = filaCapa; capaOrigem = "manual"; mostrarPrevia(); }
}
form.addEventListener("submit", () => { salvouFormulario = true; });
// salvou lá? a tela é refeita com o que ainda falta. Cancelou? fica como estava
$("janela").addEventListener("close", () => {
  if (visao !== "completar" || !salvouFormulario) return;
  filaCapa = "";
  $("formFila")?.remove();
});

// "Lançamento nº 23 (lombada 46)" é uma anotação da edição, não uma sinopse
const EH_ANOTACAO = /^Lançamento nº \d+ \(lombada \d+\)$/;
const textosParaMover = () => itens.filter(i => EH_ANOTACAO.test((i.obs || "").trim()));
function moverParaAnotacoes() {
  const antigos = textosParaMover();
  const novos = antigos.map(i => {
    const origem = { ...(i.origem || {}), anotacao: "manual" };
    delete origem.obs;
    return { ...i, obs: "", anotacao: [i.anotacao, i.obs.trim()].filter(Boolean).join("\n"), origem };
  });
  return salvarLote(novos, antigos, `${novos.length} textos foram para Minhas anotações.`);
}

$("btnCompletar").addEventListener("click", () => { fecharMenu(); abrirFila(); });
