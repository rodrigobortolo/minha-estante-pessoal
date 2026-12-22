/* -----------------------------------------------------------------
   PARTE V — DIAS DE LEITURA (calendário e dias seguidos)
   Cada dia em que você leu é uma linha própria no banco, com o id
   "leitura~<perfil>~<AAAA-MM-DD>". Uma linha por dia (e não uma lista
   só) evita que um aparelho apague os dias marcados no outro.
   Um dia conta quando:
   • você avança a página de um item (na página inicial ou na ficha);
   • você marca um item como terminado hoje;
   • você marca o dia no calendário.
   Datas antigas em "Lido em" não contam: muitas são só o mês (dia 1º).
   O mapa diasLidos é preenchido em 02-perfis.js, junto com os itens.
------------------------------------------------------------------ */
let mesLeitura = "";            // mês na tela, "AAAA-MM" ("" = mês atual)
let diaEscolhido = "";          // dia tocado, para ver os detalhes
let marcandoDias = false;       // modo "Marcar dias": cada toque liga ou desliga
let vistaLeitura = "mes";       // no celular: "mes" ou "ano"

const isoDe = (ano, mes, dia) => `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
// soma dias sem depender de fuso nem de horário de verão
const somarDias = (iso, n) => new Date(Date.parse(iso + "T00:00Z") + n * 86400000).toISOString().slice(0, 10);

// dia → itens terminados nesse dia (campo "Lido em")
function terminadosPorDia() {
  const mapa = new Map();
  for (const i of itens) {
    if (i.status !== "lido" || !/^\d{4}-\d{2}-\d{2}$/.test(i.dataLeitura || "")) continue;
    if (!mapa.has(i.dataLeitura)) mapa.set(i.dataLeitura, []);
    mapa.get(i.dataLeitura).push(i);
  }
  return mapa;
}

// Sequência atual (vale até o fim do dia seguinte ao último lido) e recorde
function sequencias(dias, hoje) {
  let recorde = 0, conta = 0, anterior = "";
  for (const d of [...dias].sort()) {
    conta = anterior && somarDias(anterior, 1) === d ? conta + 1 : 1;
    recorde = Math.max(recorde, conta);
    anterior = d;
  }
  let atual = 0, d = dias.has(hoje) ? hoje : somarDias(hoje, -1);
  while (dias.has(d)) { atual++; d = somarDias(d, -1); }
  return { atual, recorde };
}

/* ---- Gravar ---- */
const novoDia = (dia) => ({ id: PREFIXO_LEITURA + perfilAtual + "~" + dia, titulo: "Leitura " + dia, dia, itens: {} });
async function gravarDia(dia, linha) {               // linha vazia = apaga o dia
  linha ? diasLidos.set(dia, linha) : diasLidos.delete(dia);
  if (linha) return bd.salvar(linha);
  return bd.apagar(PREFIXO_LEITURA + perfilAtual + "~" + dia);
}

// Chamada quando a página de um item muda, ou quando ele é terminado hoje. Devolve a função que desfaz.
async function registrarLeitura(antes, depois) {
  const de = antes.paginaAtual || 0, ate = depois.paginaAtual || 0;
  const dia = hojeISO();
  const terminou = depois.dataLeitura === dia && antes.dataLeitura !== dia;
  if (ate <= de && !terminou) return async () => {};
  const anterior = diasLidos.get(dia);
  const linha = structuredClone(anterior || novoDia(dia));
  // sem página anterior não dá para saber quantas foram lidas hoje: conta só o dia
  linha.itens = { ...linha.itens, [depois.id]: (linha.itens?.[depois.id] || 0) + (de ? Math.max(0, ate - de) : 0) };
  await gravarDia(dia, linha);
  return () => gravarDia(dia, anterior);
}

function alternarDia(dia) {
  const antes = diasLidos.get(dia);
  const gravar = (linha) => {
    gravarDia(dia, linha).catch(erro => { console.warn(erro); avisar("Não consegui salvar esse dia."); });
    desenhar();
  };
  gravar(antes ? null : novoDia(dia));
  avisar(`${dataBR(dia)}: ${antes ? "desmarcado" : "marcado como lido"}.`, { texto: "Desfazer", acao: () => gravar(antes) });
}

/* ---- Desenhar ---- */
function blocoDiasLeitura() {
  const hoje = hojeISO();
  const terminados = terminadosPorDia();
  const dias = new Set([...diasLidos.keys()].filter(d => d <= hoje));
  const { atual, recorde } = sequencias(dias, hoje);
  const [ano, mes] = (mesLeitura || hoje.slice(0, 7)).split("-").map(Number);
  const noAno = [...dias].filter(d => d.startsWith(ano + "-")).length;
  const diasNoMes = (m) => new Date(ano, m, 0).getDate();
  const diasNoAno = diasNoMes(2) + 337;
  const ultimoMes = isoDe(ano, mes, 1).slice(0, 7) >= hoje.slice(0, 7);

  const celulas = [`<i style="grid-column:span ${new Date(ano, mes - 1, 1).getDay()}" ${new Date(ano, mes - 1, 1).getDay() ? "" : "hidden"}></i>`];
  for (let d = 1; d <= diasNoMes(mes); d++) {
    const iso = isoDe(ano, mes, d), leu = dias.has(iso);
    celulas.push(`<button type="button" data-dia="${iso}" class="${leu ? "leu" : ""} ${iso === hoje ? "hoje" : ""} ${iso === diaEscolhido && !marcandoDias ? "escolhido" : ""}"
      ${iso > hoje ? "disabled" : ""} aria-pressed="${leu}" aria-label="${d} de ${NOMES_MES[mes - 1]}${leu ? ", lido" : ""}">${d}</button>`);
  }
  const linhasAno = NOMES_MES.map((nome, m) => `
    <button type="button" class="dl-linha" data-dl-mes="${isoDe(ano, m + 1, 1).slice(0, 7)}" ${isoDe(ano, m + 1, 1) > hoje ? "disabled" : ""} aria-label="Ver ${nome} de ${ano}">
      <span>${nome.slice(0, 3)}</span>${Array.from({ length: diasNoMes(m + 1) }, (_, d) =>
        `<i class="${dias.has(isoDe(ano, m + 1, d + 1)) ? "leu" : ""}"></i>`).join("")}</button>`).join("");

  // detalhes do dia tocado
  let detalhe = marcandoDias ? "Toque nos dias em que você leu. Toque de novo para desmarcar." : "";
  if (!marcandoDias && diaEscolhido.startsWith(isoDe(ano, mes, 1).slice(0, 7))) {
    const linha = diasLidos.get(diaEscolhido), fim = terminados.get(diaEscolhido) || [];
    const lidos = Object.entries(linha?.itens || {}).map(([id, pag]) => [itens.find(i => i.id === id), pag]).filter(([i]) => i);
    const nome = (i) => `<button type="button" class="link-filtro" data-abrir="${i.id}">${escapar(tituloCurto(i))}${i.volume ? " " + i.volume : ""}</button>`;
    const partes = [...lidos.map(([i, pag]) => nome(i) + (pag ? ` (${plural(pag, "página", "páginas")})` : "")), ...fim.map(i => `terminou ${nome(i)}`)];
    detalhe = `<b>${dataBR(diaEscolhido)}</b>: ${partes.join(", ") || (linha ? "marcado por você" : "sem leitura")}
      <button type="button" class="link" data-dl="alternar">${linha ? "Desmarcar" : "Marcar como lido"}</button>`;
  }
  const recado = dias.has(hoje) ? "Você já leu hoje." : atual ? "Leia hoje para manter a sequência." : "";

  return `
    <section class="in-secao">
      <div class="in-secao-topo"><h3>Dias de leitura</h3>${recado ? `<span class="dl-recado">${recado}</span>` : ""}</div>
      <div class="dl-cartao" data-vista="${vistaLeitura}">
        <div class="dl-numeros">
          <span><b>${atual}</b>${atual === 1 ? "dia seguido" : "dias seguidos"}</span>
          <span><b>${recorde}</b>recorde</span>
          <span><b>${noAno}<small>/${diasNoAno}</small></b>dias em ${ano}</span>
        </div>
        <div class="dl-abas" role="group" aria-label="Período">
          <button type="button" data-dl-vista="mes" aria-pressed="${vistaLeitura === "mes"}">Mensal</button>
          <button type="button" data-dl-vista="ano" aria-pressed="${vistaLeitura === "ano"}">Anual</button>
        </div>
        <div class="dl-mes">
          <div class="dl-topo">
            <button type="button" class="btn-icone" data-dl="antes" aria-label="Mês anterior">‹</button>
            <b>${capitalizar(NOMES_MES[mes - 1])} de ${ano}</b>
            <button type="button" class="btn-icone" data-dl="depois" aria-label="Próximo mês" ${ultimoMes ? "disabled" : ""}>›</button>
          </div>
          <div class="dl-dias"><span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span>${celulas.join("")}</div>
          <p class="dl-detalhe" aria-live="polite">${detalhe}</p>
          <button type="button" class="btn" data-dl="marcar" aria-pressed="${marcandoDias}">${marcandoDias ? "Concluir" : "Marcar dias"}</button>
        </div>
        <div class="dl-ano">
          <div class="dl-topo">
            <button type="button" class="btn-icone" data-dl="anoAntes" aria-label="Ano anterior">‹</button>
            <b>${ano}</b>
            <button type="button" class="btn-icone" data-dl="anoDepois" aria-label="Próximo ano" ${ano >= Number(hoje.slice(0, 4)) ? "disabled" : ""}>›</button>
          </div>
          ${linhasAno}
        </div>
      </div>
    </section>`;
}

// anda n meses, sem passar do mês atual
function andarMeses(n) {
  const [a, m] = (mesLeitura || hojeISO().slice(0, 7)).split("-").map(Number);
  const alvo = new Date(Date.UTC(a, m - 1 + n, 1)).toISOString().slice(0, 7);
  mesLeitura = alvo > hojeISO().slice(0, 7) ? hojeISO().slice(0, 7) : alvo;
  diaEscolhido = "";
}

$("grade").addEventListener("click", (e) => {
  if (visao !== "inicio") return;
  const b = e.target.closest("[data-dia], [data-dl], [data-dl-mes], [data-dl-vista]");
  if (!b) return;
  const { dia, dl, dlMes, dlVista } = b.dataset;
  if (dia) {
    if (marcandoDias) return alternarDia(dia);
    diaEscolhido = dia === diaEscolhido ? "" : dia;
  }
  if (dlVista) vistaLeitura = dlVista;
  if (dlMes) { mesLeitura = dlMes; diaEscolhido = ""; vistaLeitura = "mes"; }
  if (dl === "alternar") return alternarDia(diaEscolhido);
  if (dl === "marcar") { marcandoDias = !marcandoDias; diaEscolhido = ""; }
  if (dl === "antes") andarMeses(-1);
  if (dl === "depois") andarMeses(1);
  if (dl === "anoAntes") andarMeses(-12);
  if (dl === "anoDepois") andarMeses(12);
  desenhar();
});
