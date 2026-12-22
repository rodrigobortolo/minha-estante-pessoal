/* -----------------------------------------------------------------
   PARTE G — CÓDIGO DE BARRAS E ISBN (sem internet)
   O código lido (ou digitado) serve para três coisas, tudo com os
   SEUS dados:
   • avisar se você já tem o item;
   • preencher o campo ISBN;
   • sugerir a editora e o tipo pelo começo do ISBN (18-colecoes-extra.js).
   O resto (título, autor, sinopse, capa…) é você quem escreve.
------------------------------------------------------------------ */
// vazio: null, "", 0 ou lista sem nada
const vazio = (v) => !v || (Array.isArray(v) && v.length === 0);

function limparCodigo() {
  $("codigoLido").value = "";
  $("resultadoCodigo").innerHTML = "";
}

// "978-85-457-0287-0" → "9788545702870"; devolve null se não for ISBN
function comoISBN(texto) {
  const limpo = texto.replace(/[\s-]/g, "").toUpperCase();
  return /^(97[89]\d{10}|\d{9}[\dX])$/.test(limpo) ? limpo : null;
}

// Só aceitamos capas da pasta img ou fotos guardadas no banco. Link de outro site é descartado.
function capaSegura(url) {
  return /^(img\/|data:image\/)/.test(String(url || "")) ? String(url) : "";
}

/* ---- Conversão entre ISBN-10 e ISBN-13 ----
   Muitos livros estão cadastrados só com um dos dois formatos.
   ISBN-13 = "978" + 9 dígitos do ISBN-10 + novo dígito verificador. */
function isbn13para10(isbn) {
  if (isbn.length !== 13 || !isbn.startsWith("978")) return null;
  const nove = isbn.slice(3, 12);
  let soma = 0;
  for (let n = 0; n < 9; n++) soma += Number(nove[n]) * (10 - n);
  const dv = (11 - (soma % 11)) % 11;
  return nove + (dv === 10 ? "X" : dv);
}
function isbn10para13(isbn) {
  if (isbn.length !== 10) return null;
  const doze = "978" + isbn.slice(0, 9);
  let soma = 0;
  for (let n = 0; n < 12; n++) soma += Number(doze[n]) * (n % 2 ? 3 : 1);
  return doze + ((10 - (soma % 10)) % 10);
}

// "One Piece - Vol. 12" → { serie: "One Piece", volume: 12 }
function separarVolume(titulo) {
  titulo = String(titulo ?? "");
  const m = titulo.match(/^(.*?)[\s\-–:,]*(?:vol(?:ume)?|n[º°o]|#|edi[çc][ãa]o)[\s.,:º°-]*(\d+)\b/i)
         || titulo.match(/^(.*\D)\s+(\d{1,3})$/);
  if (!m) return null;
  // número solto no fim só vale como volume até 199 ("Fahrenheit 451" não é o volume 451)
  if (!/vol|n[º°o]|#|edi/i.test(titulo.slice(m[1].length)) && Number(m[2]) > 199) return null;
  // tira sobras do fim do nome: "A Saga do Batman vol," → "A Saga do Batman"
  const serie = m[1].replace(/[\s\-–:,.]*(?:vol(?:ume)?|n[º°o]|#|edi[çc][ãa]o)?[\s\-–:,.]*$/i, "").trim();
  return serie ? { serie, volume: Number(m[2]) } : null;
}

function usarCodigo() {
  const texto = $("codigoLido").value.trim();
  const caixa = $("resultadoCodigo");
  caixa.innerHTML = "";
  if (!texto) return;
  // código de REVISTA (ex.: "7897653516940" ou "7897653516940 02")?
  const revista = texto.replace(/[\s-]/g, " ").match(/^(\d{13})(?: (\d{2}|\d{5}))?$/);
  if (revista && !ehISBN(revista[1]) && ean13Valido(revista[1])) {
    return abrirFormularioRevista(revista[1], numeroEdicao(revista[2]) || (Number(form.elements.volume.value) || null));
  }
  const lido = comoISBN(texto);
  // confere o último dígito: assim um número digitado errado não passa
  const isbn = lido && (lido.length === 13 ? (ean13Valido(lido) ? lido : null)
    : isbn13para10(isbn10para13(lido)) === lido ? isbn10para13(lido) : null);
  if (!isbn) {
    caixa.innerHTML = "<p>Esse número não é um ISBN nem um código de barras válido. Confira os dígitos.</p>";
    return;
  }
  form.elements.isbn.value = isbn;
  const repetido = checarDuplicado();
  const dica = repetido ? "" : aplicarSugestaoISBN(isbn);
  caixa.innerHTML = `<p>${repetido ? "Você já tem um item com este ISBN: veja o aviso embaixo." : `ISBN <b>${isbn}</b> preenchido. Você ainda não tem este item: complete os outros campos.`}</p>${dica}`;
}

$("btnUsarCodigo").addEventListener("click", usarCodigo);
$("janela").addEventListener("close", limparCodigo);
$("codigoLido").addEventListener("input", (e) => {
  if (!e.target.value.trim()) $("resultadoCodigo").innerHTML = "";
});
$("codigoLido").addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); usarCodigo(); }      // não envia o formulário
});
