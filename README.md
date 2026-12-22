# 📚 Minha Estante Pessoal

Catálogo pessoal de **HQs, mangás, revistas e livros**, preenchido à mão, em HTML, CSS e JavaScript puro. Projeto de estudo.

É irmã da **Minha Estante**, mas separada: outra pasta, outro repositório, outro banco no aparelho e outra tabela na nuvem.
O que você muda em uma não aparece na outra.

## Sem buscas na internet

Este app não consulta nenhum site para trazer dados ou capas. Uma trava no `index.html` (`Content-Security-Policy`)
faz o navegador bloquear pedidos a outros sites. A única exceção é o Supabase, que guarda e sincroniza os seus dados.

## Primeira vez

1. **Supabase** (o mesmo projeto da Minha Estante): SQL Editor → cole `supabase/estrutura.sql` → **Run**. Cria a tabela `itens_pessoal`.
2. **GitHub**: crie o repositório `minha-estante-pessoal`, publique a pasta e ligue o GitHub Pages (abaixo).
3. Abra o site, entre com a mesma conta e use **⋯ → Importar** com `bkp/estante-pessoal-dados-iniciais.json`.
   Faça isso uma vez só, em um aparelho: os outros recebem pela nuvem.

A pasta `bkp/` está no `.gitignore`: os seus dados não vão para o GitHub.

## Perfis

O botão **📚**, embaixo do nome, troca de perfil. Cada perfil é uma estante separada. Tudo fica na mesma tabela:
cada item guarda o seu `perfil` (sem esse campo = principal) e o nome do perfil é uma linha com id `perfil~…`.

## Funções

- Cadastro à mão. O código de barras ou ISBN só preenche o número, avisa se você já tem e sugere a editora pelos seus itens
- **Capa**: foto ou imagem do aparelho, reduzida (até 600 px de altura) e guardada no banco. No computador,
  "Capas da pasta img" passa essas fotos para arquivos da pasta `img/`
- **Completar fichas** (menu ⋯ ou página inicial): um item por vez, com a capa grande e só os campos que faltam.
  "Salvar e próximo", "Pular", "Voltar" e "Não tem / não sei"; guarda onde você parou. Autor, editora e gêneros podem ir
  de uma vez para os outros volumes vazios da coleção. Ctrl+Enter salva
- **Dias de leitura** (página inicial): dias seguidos, recorde, total do ano, calendário do mês e pontos do ano.
  Avançar a página marca o dia sozinho; "Marcar dias" preenche dias antigos. Cada dia é uma linha `leitura~<perfil>~<data>`
- **Três textos por item**: Sinopse (campo `obs`), Meu resumo (`resumo`) e Minhas anotações (`anotacao`)
- **Dados que faltam** (Arrumar a estante): quantos itens estão sem capa, autor, ano, páginas, gênero, sinopse…; toque para ver a lista
- Ações em lote e desfazer
- Coleções agrupadas com painel de volumes, progresso e volumes faltantes
- Ficha com status, nota, progresso de leitura e os textos
- Visões: Grade, Tabela, Séries, Faltantes e Estatísticas
- Filtros por tipo, status, gênero, editora, tags, autor e mês de leitura
- Leitura do código de barras (ISBN) com a câmera, inclusive vários livros seguidos
- **Revistas**: lê o código da revista e o número pequeno da edição (01, 02…). Na 1ª vez você dá o nome;
  nas próximas edições o app reconhece sozinho
- App instalável (PWA) que abre sem internet
- Renomear e juntar coleções, com aviso de coleções repetidas
- Visual limpo: barra de abas embaixo no celular, botão + flutuante, filtros escondidos em "Filtros"
- 3 paletas (Clara, Escura, Gibi) ou Auto, no menu ⋯
- Coleções: "Marcar vários" volumes de uma vez (tenho/lido/desejo, com faixa "do 4 ao 10")
  e aviso para agrupar volumes que ficaram fora da coleção
- **Excel (.xlsx)**: exporte, edite no Excel e importe de volta. A coluna "ID (não altere)"
  faz a importação ATUALIZAR os itens existentes em vez de duplicar; linhas novas sem ID viram itens novos
- **Nova coleção**: cria a coleção (ex.: Vagabond, 37 volumes) e marca de uma vez quais você tem, leu ou deseja
- **Mapa das coleções**: números coloridos por coleção (tenho / lendo / lido / desejo / falta), pronto para **imprimir** em A4
- **Próximo lançamento** de cada coleção, com lembrete no dia
- **Editora pelo ISBN**: sugere editora e tipo pelo começo do ISBN, comparando com os seus itens
- **Página inicial** com as capas em destaque: a leitura atual (salva a página ali mesmo; pede o total quando falta) e as outras
  em andamento, lançamentos, coleções em que falta só um volume (com a capa dele em preto e branco), sorteio do que ler depois
  (avulsos e o próximo volume de cada coleção), leituras e meta do ano, compras por mês e o que chegou por último, junto por coleção
- **Versão do site** no menu ⋯ e na página inicial, com "Buscar versão nova"
- **Arrumar a estante** (menu ⋯ ou página inicial): acha repetidos, volumes fora da coleção, nomes diferentes,
  totais de volumes e itens sem número, e corrige com um toque (com Desfazer)
- **Modo loja** (no leitor de código): só consulta — diz se você já tem, se está na lista de desejos
  ou se falta na sua coleção; com "Comprei!" e "Lista de desejos"
- **Compra e colecionador** (no item, em lote e no Excel): data da compra, loja, valor estimado, estado de conservação,
  edição especial (capa variante, autografado, edição limitada, 1ª edição, brinde) e numeração. Em lote dá para
  **dividir o preço de um box** entre os volumes
- **Números** reorganizados: gastos (por mês, coleção, editora, tipo e loja), valor da coleção, coleções
  (completas, maiores, mais perto de completar), edições especiais, estado, leitura e acervo
- **Retrospectiva do ano**: imagem no formato de stories para baixar ou compartilhar
- **Status "Não tenho"**: o item fica cadastrado (com capa e dados), em preto e branco e contando como "falta",
  mas fora da lista de desejos; ao marcar "Tenho", a capa fica colorida
- **Situação da coleção** (painel → ⋯): quantidade fixa, em publicação, terminada, em hiato ou cancelada, e periodicidade
  (mensal, bimestral…). Em publicação, ter todos os publicados aparece como "em dia"; com a data do último volume
  o app calcula o próximo lançamento e, quando ele chega, já agenda o seguinte
- **Gêneros e editoras** (Arrumar a estante): junta variações (maiúsculas, plural), troca "Cartoons" pelo tipo
  (Mangá / Quadrinhos), tira nomes que não são gêneros (personagens, autores, editoras) e permite renomear
  ou apagar cada valor — tudo com Desfazer
- **Números (v1.23)**: gasto por ano, quanto falta gastar para completar as coleções, pilha de leitura
  (quantos itens e páginas ainda não lidos), progresso de quem está "lendo", painel "Dados preenchidos",
  autores contados pelo 1º autor (sem tradutores) e painéis vazios escondidos
- **Volumes em lista** (painel da coleção → botão ☰): cada volume numa linha para editar direto — tenho, lido,
  lido em, vezes lido, nota, preço pago, condição, loja, adquirido em, cópias e minhas notas. Salva sozinho
  quando você sai do campo, sem redesenhar a tabela (com Desfazer), Enter desce para o volume de baixo e marcar um volume que falta já o cadastra como Tenho.
  O botão ▦ volta para as capas, e o app lembra a escolha
- **Busca** ignora acentos e a ordem das palavras ("historia universo" acha "A História do Universo Marvel");
  quem bate no título, série ou autor aparece antes de quem bate só na sinopse
- **Status**: todo card mostra o status (Tenho em cinza). Trocar o status na ficha tem Desfazer; tirar o "Lido"
  apaga a data de leitura; reler (Lido → Lendo) recomeça da página 0 e, ao terminar, soma +1 em "vezes lido".
  Filtro "📚 Tudo que tenho" junta Tenho, Lendo e Lido
- **Ordenar por data da compra** (mais recentes primeiro; o card mostra 🛒 data · loja) e colunas
  "Comprado em" e "Loja" na visão Tabela (itens sem data ficam sempre no fim)
- **Nuvem mais segura**: as gravações vão para o Supabase uma de cada vez, na ordem em que foram feitas;
  a sincronização espera as gravações em andamento e nunca troca o que você acabou de gravar por uma versão
  mais velha da nuvem; o texto que você está digitando na lista de volumes não se perde quando o painel atualiza
- **🎁 Ganhei de presente** (lista de volumes, item, lote e Excel): o item não entra nos gastos; o preço, se houver,
  vira o valor do presente. Painel "Presentes" em Números e filtro "Ganhei de presente"
- **Tabela da Estante** com linhas baixas: textos em até 2 linhas, só o 1º autor (+N) e colunas sem dados escondidas
- **Sinopse da coleção**: mostra de qual volume veio e pode ser escrita/editada no painel (✏️ Editar sinopse)
- **Números**: gasto do ano comparado ao anterior, média por mês, compras (mesma data + loja), maior e última compra,
  tabela de lojas (itens, total, média por item), preço médio por tipo, compras mais caras, volume mais caro e mais
  barato por coleção e "Quanto já li" por tipo
- **Ícone de status embaixo da capa** (ao lado do autor na Estante e do "Vol. N" dentro da coleção): ✓ lido,
  livro aberto + % lendo, marcador lista de desejos, 🚫 não tenho; nas coleções, troféu (completa), calendário
  (em dia) ou quebra-cabeça + "−N" (faltam N). "Tenho" fica sem ícone; o significado aparece ao passar o mouse
- **📁 Capas da pasta img** (menu ⋯): as imagens ficam na pasta `img/` do site (vão para o GitHub junto) e o item guarda
  só o endereço curto (`img/cover-Akira-3.webp`). O app lê os nomes dos arquivos (`cover-<Coleção>-<número>.webp`),
  liga cada um à coleção e ao volume, mostra para conferir e aplica com Desfazer. Volumes que faltam ganham a capa
  em preto e branco
- **Gêneros pela coleção** (Arrumar → Gêneros): itens sem gênero recebem os gêneros dos outros volumes da mesma
  coleção; "gênero básico" dá Quadrinhos/Mangá a quem continuar sem nenhum
- **💾 Salvar capas na pasta img** (Capas da pasta img): o Chrome/Edge grava as fotos do banco como
  `id-<código do item>.webp` (até 500 px); depois do push, "Escolher a pasta img" liga cada arquivo direto ao item
- Backup (.json), CSV e atalhos de teclado (aperte `?`)

## Estrutura

```
index.html                    estrutura da página
css/estilo.css                aparência
js/00-config.js               endereço e chave pública da nuvem (Supabase)
js/01-banco.js                banco de dados (IndexedDB, localStorage ou memória)
js/00-acesso.js               tela de abertura: senha, PIN e Sair (o mesmo arquivo nos três apps)
js/00-entrada.js              nome e logo usados na tela de abertura
js/02-estado.js               estado da tela, utilidades e avisos
js/02-perfis.js               perfis: cada um é uma estante separada
js/03-grade.js                grade de cards e coleções
js/04-colecao-faltantes.js    painel da coleção e aba Faltantes
js/05-filtros-alertas.js      filtros especiais e lembrete de backup
js/06-tabela-estatisticas.js  tabela ordenável e estatísticas
js/07-series-ficha.js         séries e ficha do item
js/08-formulario.js           formulário, origem dos dados e duplicados
js/09-cliques.js              cliques na grade e nos filtros
js/10-backup-planilha.js      backup JSON, CSV e Excel (.xlsx)
js/11-tema-atalhos.js         tema e atalhos de teclado
js/12-codigo-isbn.js          código de barras e ISBN, sem internet
js/13-lote.js                 seleção, edição em lote
js/14-inicio.js               início: escolhe o banco e carrega os dados
js/15-camera.js               leitor de código de barras (câmera)
js/16-nuvem.js                login e sincronização com o Supabase
js/17-app.js                  app instalável (registra o service worker)
js/18-colecoes-extra.js       mapa e impressão, nova coleção, capas, lançamentos, editora pelo ISBN
js/19-pagina-inicial.js       página inicial (resumo da estante)
js/20-arrumar-loja.js         arrumar a estante e modo loja
js/21-retrospectiva.js        retrospectiva do ano (imagem)
js/22-completar.js            completar fichas, um item por vez
js/23-situacao.js             situação e periodicidade da coleção
js/25-dias-leitura.js         calendário e dias seguidos de leitura
js/24-capas-pasta.js          liga as imagens da pasta img às coleções e volumes
sw.js                         service worker: guarda os arquivos para abrir offline
manifest.webmanifest          nome, ícones e cores do app
fontes/                       letras do app (Inter e Bangers)
icones/                       ícones do app
img/                          capas próprias (cover-<Coleção>-<número>.webp)
supabase/estrutura.sql        tabela e regras de segurança do banco na nuvem
js/vendor/                    bibliotecas: zxing-wasm (códigos de barras), supabase-js (nuvem) e ExcelJS (Excel)
```

Os arquivos de `js/` são carregados **em ordem** (veja o fim do `index.html`):
cada um pode usar o que foi criado nos anteriores.

**Ao publicar uma versão nova:** aumente `VERSAO_APP` e `DATA_VERSAO` em `js/02-estado.js`
e o nome da versão (`pessoal-vN`) no `sw.js`.

## Publicar no GitHub Pages

1. No GitHub, abra o repositório → **Settings** → **Pages**.
2. Em *Branch*, escolha `main` e a pasta `/ (root)` → **Save**.
3. Em 1 ou 2 minutos o site fica em `https://SEU-USUARIO.github.io/minha-estante-pessoal/`.
