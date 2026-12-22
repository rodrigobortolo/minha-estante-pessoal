/* -----------------------------------------------------------------
   TELA DE ABERTURA: e-mail e senha na primeira vez, depois o PIN.
   O funcionamento está em 00-acesso.js (o mesmo arquivo nos três apps).
------------------------------------------------------------------ */
Acesso.iniciar({
  nome: "Minha Estante Pessoal",
  frase: "HQs, mangás, revistas e livros",
  logo: '<img src="icones/icone-192.png" alt="">',
  cores: { ac1: "#6a5af9", ac2: "#b04ad8", ac3: "#f2789f", "ac-bt": "#5b45c9", "ac-bt2": "#4936ab" },
  url: NUVEM_CONFIG.chave && NUVEM_CONFIG.url,
  avisar: (texto) => avisar(texto),
  antesDeSair: () => enviarAntesDeSair(),
});
