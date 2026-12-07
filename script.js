
/* IHM Metalúrgica Digital — funcionalidades client-side */
"use strict";

const STORAGE_KEYS = {
  draft: "ihm_os_draft",
  orders: "ihm_os_orders",
  notices: "ihm_notices"
};

// 1. CADASTRO DOS 6 EQUIPAMENTOS
const equipamentos = [
  {
    id: "R-01",
    nome: "Robô Solda Ponto KUKA KR-210",
    setor: "Solda Ponto",
    estado: "Falha",
    descricao: "Célula principal de ponteamento estrutural do chassi — Linha Automotiva A.",
    telemetria: { temperatura: 92, corrente: 18.4, ciclos: 12450, vibracao: 8.2 },
    especificacoes: {
      Fabricante: "KUKA",
      Modelo: "KR-210",
      "Tipo de operação": "Solda por ponto",
      "Limite de temperatura": "80 °C",
      "Tensão nominal": "380 V"
    },
    eventos: [
      {
        tipo: "Falha",
        titulo: "Temperatura acima do limite",
        descricao: "Transformador atingiu 92 °C; inspeção necessária.",
        horario: "Hoje, 14:32"
      },
      {
        tipo: "Atenção",
        titulo: "Vibração elevada",
        descricao: "Vibração acima da faixa habitual.",
        horario: "Hoje, 13:50"
      }
    ]
  },
  {
    id: "R-02",
    nome: "Robô Solda MIG ABB IRB 2600",
    setor: "Solda MIG",
    estado: "Ok",
    descricao: "Robô de soldagem MIG para conjuntos metálicos da linha B.",
    telemetria: { temperatura: 61, corrente: 12.1, ciclos: 9820, vibracao: 2.1 },
    especificacoes: {
      Fabricante: "ABB",
      Modelo: "IRB 2600",
      "Tipo de operação": "Solda MIG",
      "Limite de temperatura": "85 °C",
      "Tensão nominal": "380 V"
    },
    eventos: [
      {
        tipo: "Ok",
        titulo: "Operação normal",
        descricao: "Parâmetros dentro da faixa esperada.",
        horario: "Hoje, 14:10"
      }
    ]
  },
  {
    id: "P-01",
    nome: "Prensa Hidráulica PH-400",
    setor: "Estamparia",
    estado: "Atenção",
    descricao: "Prensa hidráulica utilizada na conformação de chapas.",
    telemetria: { temperatura: 74, corrente: 15.7, ciclos: 8750, vibracao: 4.8 },
    especificacoes: {
      Fabricante: "MetalPress",
      Modelo: "PH-400",
      "Tipo de operação": "Prensagem hidráulica",
      "Força nominal": "400 toneladas",
      "Tensão nominal": "380 V"
    },
    eventos: [
      {
        tipo: "Atenção",
        titulo: "Temperatura em observação",
        descricao: "Temperatura próxima do limite recomendado.",
        horario: "Hoje, 12:45"
      }
    ]
  },
  {
    id: "P-02",
    nome: "Prensa Mecânica PM-250",
    setor: "Estamparia",
    estado: "Ok",
    descricao: "Prensa mecânica para estampagem de componentes seriados.",
    telemetria: { temperatura: 58, corrente: 10.2, ciclos: 15300, vibracao: 1.9 },
    especificacoes: {
      Fabricante: "MetalPress",
      Modelo: "PM-250",
      "Tipo de operação": "Prensagem mecânica",
      "Força nominal": "250 toneladas",
      "Tensão nominal": "380 V"
    },
    eventos: [
      {
        tipo: "Ok",
        titulo: "Inspeção concluída",
        descricao: "Equipamento liberado para produção.",
        horario: "Hoje, 11:20"
      }
    ]
  },
  {
    id: "C-01",
    nome: "Cabine de Pintura Industrial",
    setor: "Cabine de Pintura",
    estado: "Falha",
    descricao: "Cabine automatizada para pintura e acabamento de peças.",
    telemetria: { temperatura: 86, corrente: 16.8, ciclos: 6420, vibracao: 6.7 },
    especificacoes: {
      Fabricante: "PaintTech",
      Modelo: "CP-100",
      "Tipo de operação": "Pintura automatizada",
      "Limite de temperatura": "80 °C",
      "Tensão nominal": "220 V"
    },
    eventos: [
      {
        tipo: "Falha",
        titulo: "Temperatura elevada",
        descricao: "Sistema requer avaliação da manutenção.",
        horario: "Hoje, 14:05"
      }
    ]
  },
  {
    id: "R-03",
    nome: "Robô de Solda MIG FANUC ARC Mate",
    setor: "Solda MIG",
    estado: "Atenção",
    descricao: "Célula robotizada de soldagem MIG para peças estruturais.",
    telemetria: { temperatura: 72, corrente: 14.3, ciclos: 11020, vibracao: 4.2 },
    especificacoes: {
      Fabricante: "FANUC",
      Modelo: "ARC Mate",
      "Tipo de operação": "Solda MIG",
      "Limite de temperatura": "85 °C",
      "Tensão nominal": "380 V"
    },
    eventos: [
      {
        tipo: "Atenção",
        titulo: "Corrente oscilando",
        descricao: "Acompanhar os próximos ciclos de produção.",
        horario: "Hoje, 13:15"
      }
    ]
  }
];

let estadoSelecionado = "";
let ativoAtual = equipamentos[0];

// FUNÇÕES AUXILIARES
const $ = (seletor, raiz = document) =>
  raiz.querySelector(seletor);

const $$ = (seletor, raiz = document) =>
  [...raiz.querySelectorAll(seletor)];

function lerStorage(chave, padrao) {
  try {
    const valor = localStorage.getItem(chave);
    return valor ? JSON.parse(valor) : padrao;
  } catch (erro) {
    console.warn("Erro ao ler armazenamento:", erro);
    return padrao;
  }
}

function salvarStorage(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch (erro) {
    console.error("Erro ao salvar:", erro);
    return false;
  }
}

function criarElemento(tag, classe, texto) {
  const elemento = document.createElement(tag);

  if (classe) elemento.className = classe;
  if (texto !== undefined) elemento.textContent = texto;

  return elemento;
}

// 2. NAVEGAÇÃO ENTRE AS TELAS
function abrirTela(nomeTela) {
  $$(".view").forEach(secao => {
    secao.classList.toggle(
      "active",
      secao.id === `view-${nomeTela}`
    );
  });

  $$(".nav-link").forEach(link => {
    link.classList.toggle(
      "active",
      link.dataset.view === nomeTela
    );
  });

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// 3. INDICADORES
function atualizarIndicadores() {
  const quantidades = {
    Ok: equipamentos.filter(item => item.estado === "Ok").length,
    "Atenção": equipamentos.filter(item => item.estado === "Atenção").length,
    Falha: equipamentos.filter(item => item.estado === "Falha").length
  };

  $("#ok-count").innerHTML =
    `${quantidades.Ok} <small>Ativos</small>`;

  $("#attention-count").innerHTML =
    `${quantidades["Atenção"]} <small>Máquinas</small>`;

  $("#failure-count").innerHTML =
    `${quantidades.Falha} <small>Falhas</small>`;
}

// 4. CRIAÇÃO DOS CARDS
function criarCardEquipamento(item) {
  const card = criarElemento(
    "article",
    `asset-card status-${item.estado}`
  );

  const cabecalho = criarElemento("div", "asset-card-head");

  cabecalho.append(
    criarElemento("span", "code-tag", item.id)
  );

  const badgeClasse =
    item.estado === "Falha" ? "failure" :
    item.estado === "Atenção" ? "attention" : "ok";

  cabecalho.append(
    criarElemento(
      "span",
      `status-badge ${badgeClasse}`,
      item.estado.toUpperCase()
    )
  );

  card.append(cabecalho);

  card.append(
    criarElemento("h3", "", item.nome),
    criarElemento("p", "sector", `Setor: ${item.setor}`),
    criarElemento("p", "description", item.descricao)
  );

  const leituras = criarElemento("div", "mini-readings");

  [
    ["Temperatura", `${item.telemetria.temperatura} °C`],
    ["Corrente", `${item.telemetria.corrente} A`],
    ["Vibração", `${item.telemetria.vibracao} mm/s`]
  ].forEach(([rotulo, valor]) => {
    const leitura = criarElemento("div", "mini-reading");

    leitura.append(
      criarElemento("span", "", rotulo),
      criarElemento("strong", "", valor)
    );

    leituras.append(leitura);
  });

  card.append(leituras);

  const acoes = criarElemento("div", "asset-card-actions");

  const detalhes = criarElemento(
    "button",
    "light-button",
    "Ver detalhes"
  );

  detalhes.type = "button";
  detalhes.dataset.openAsset = item.id;

  const os = criarElemento(
    "button",
    "primary-button open-os",
    "Abrir OS"
  );

  os.type = "button";
  os.dataset.openOs = item.id;

  acoes.append(detalhes, os);
  card.append(acoes);

  return card;
}

// 5. FILTROS DE PESQUISA
function aplicarFiltros() {
  const termo = ($("#search-assets")?.value || "")
    .trim()
    .toLocaleLowerCase("pt-BR");

  const setor = $("#sector-filter")?.value || "";

  const filtrados = equipamentos.filter(item => {
    const correspondeTexto =
      `${item.id} ${item.nome}`
        .toLocaleLowerCase("pt-BR")
        .includes(termo);

    const correspondeSetor =
      !setor || item.setor === setor;

    const correspondeEstado =
      !estadoSelecionado ||
      item.estado === estadoSelecionado;

    return (
      correspondeTexto &&
      correspondeSetor &&
      correspondeEstado
    );
  });

  const grade = $("#asset-grid");

  grade.replaceChildren(
    ...filtrados.map(criarCardEquipamento)
  );

  $("#empty-assets").hidden = filtrados.length !== 0;
  grade.hidden = filtrados.length === 0;

  atualizarIndicadores();
}

function limparFiltros() {
  $("#search-assets").value = "";
  $("#sector-filter").value = "";

  estadoSelecionado = "";

  $$(".filter-chip").forEach(botao => {
    botao.classList.toggle(
      "selected",
      botao.dataset.status === ""
    );
  });

  aplicarFiltros();
}

// 6. PREENCHER SELETORES DE EQUIPAMENTOS
function preencherSelectsEquipamentos() {
  ["#detail-asset-select", "#os-asset"].forEach(seletor => {
    const select = $(seletor);

    if (!select) return;

    const manter = select.value;
    const primeiraOpcao = select.options[0];

    select.replaceChildren();

    if (primeiraOpcao && primeiraOpcao.value === "") {
      select.append(primeiraOpcao);
    }

    equipamentos.forEach(item => {
      const opcao = document.createElement("option");

      opcao.value = item.id;
      opcao.textContent = `${item.id} — ${item.nome}`;

      select.append(opcao);
    });

    if (
      [...select.options].some(
        opcao => opcao.value === manter
      )
    ) {
      select.value = manter;
    }
  });
}

// 7. DETALHES DO EQUIPAMENTO
function mostrarDetalhes(codigo) {
  const item =
    equipamentos.find(equip => equip.id === codigo) ||
    equipamentos[0];

  ativoAtual = item;

  $("#detail-asset-select").value = item.id;
  $("#detail-code").textContent = item.id;
  $("#detail-title").textContent = item.nome;
  $("#detail-description").textContent = item.descricao;
  $("#detail-sector").textContent = `Setor: ${item.setor}`;

  const badge = $("#detail-status");

  badge.textContent = item.estado.toUpperCase();

  badge.className =
    `status-badge ${
      item.estado === "Falha" ? "failure" :
      item.estado === "Atenção" ? "attention" : "ok"
    }`;

  // Telemetria
  const telemetria = $("#telemetry-grid");

  telemetria.replaceChildren();

  [
    ["Temperatura", `${item.telemetria.temperatura} °C`, "Leitura do sensor"],
    ["Corrente", `${item.telemetria.corrente} A`, "Corrente elétrica"],
    ["Ciclos", item.telemetria.ciclos.toLocaleString("pt-BR"), "Ciclos realizados"],
    ["Vibração", `${item.telemetria.vibracao} mm/s`, "Nível de vibração"]
  ].forEach(([titulo, valor, legenda]) => {
    const card = criarElemento("article", "telemetry-card");

    card.append(
      criarElemento("span", "", titulo),
      criarElemento("strong", "", valor),
      criarElemento("small", "", legenda)
    );

    telemetria.append(card);
  });

  // Especificações técnicas
  const tabela = $("#spec-table");

  tabela.replaceChildren();

  Object.entries(item.especificacoes).forEach(([nome, valor]) => {
    const linha = document.createElement("tr");

    linha.append(
      criarElemento("td", "", nome),
      criarElemento("td", "", valor)
    );

    tabela.append(linha);
  });

  // Histórico de eventos
  const eventos = $("#event-list");

  eventos.replaceChildren();

  item.eventos.forEach(evento => {
    const linha = criarElemento("article", "event-item");

    const icone =
      evento.tipo === "Falha" ? "!" :
      evento.tipo === "Atenção" ? "⚠" : "✓";

    linha.append(
      criarElemento("span", "event-icon", icone)
    );

    const conteudo = document.createElement("div");

    conteudo.append(
      criarElemento("strong", "", evento.titulo),
      criarElemento("p", "", evento.descricao)
    );

    linha.append(
      conteudo,
      criarElemento("time", "", evento.horario)
    );

    eventos.append(linha);
  });
}

// 8. ORDENS DE SERVIÇO
function obterOrdens() {
  return lerStorage(STORAGE_KEYS.orders, []);
}

function renderizarOrdens() {
  const ordens = obterOrdens();
  const lista = $("#os-list");

  lista.replaceChildren();

  $("#os-count").textContent =
    `${ordens.length} ativa(s)`;

  if (!ordens.length) {
    lista.append(
      criarElemento(
        "p",
        "empty-orders",
        "Nenhuma Ordem de Serviço emitida."
      )
    );

    return;
  }

  ordens.forEach(os => {
    const card = criarElemento("article", "os-item");

    card.append(
      criarElemento("span", "os-code", os.codigo),
      criarElemento("strong", "", os.equipamentoNome),
      criarElemento("p", "", `Solicitante: ${os.solicitante}`),
      criarElemento("p", "", `Prioridade: ${os.prioridade}`),
      criarElemento("p", "", os.diagnostico),
      criarElemento("div", "os-meta", os.data)
    );

    lista.append(card);
  });
}

// 9. DADOS DO FORMULÁRIO
function dadosFormularioOS() {
  return {
    equipamento: $("#os-asset").value,
    prioridade: $("#os-priority").value,
    solicitante: $("#os-requester").value.trim(),
    email: $("#os-email").value.trim(),
    telefone: $("#os-phone").value.trim(),
    diagnostico: $("#os-diagnosis").value.trim()
  };
}

function preencherFormularioOS(dados = {}) {
  const mapa = {
    "os-asset": "equipamento",
    "os-priority": "prioridade",
    "os-requester": "solicitante",
    "os-email": "email",
    "os-phone": "telefone",
    "os-diagnosis": "diagnostico"
  };

  Object.entries(mapa).forEach(([id, chave]) => {
    if (dados[chave] !== undefined) {
      $(`#${id}`).value = dados[chave];
    }
  });
}

// 10. VALIDAÇÃO DA ORDEM DE SERVIÇO
function limparErrosOS() {
  $$("#os-form .field-error").forEach(el => {
    el.textContent = "";
  });

  $$("#os-form input, #os-form select, #os-form textarea")
    .forEach(el => {
      el.classList.remove("invalid");
    });
}

function validarOS(dados) {
  limparErrosOS();

  const erros = {};

  if (!dados.equipamento) {
    erros["os-asset"] = "Selecione um equipamento.";
  }

  if (!dados.prioridade) {
    erros["os-priority"] = "Selecione a prioridade.";
  }

  if (!dados.solicitante) {
    erros["os-requester"] = "Informe o nome do solicitante.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email)) {
    erros["os-email"] = "Informe um e-mail válido.";
  }

  if (dados.telefone.replace(/\D/g, "").length < 10) {
    erros["os-phone"] = "O telefone deve ter pelo menos 10 dígitos.";
  }

  if (dados.diagnostico.length < 15) {
    erros["os-diagnosis"] = "O diagnóstico deve ter pelo menos 15 caracteres.";
  }

  Object.entries(erros).forEach(([id, mensagem]) => {
    const campo = $(`#${id}`);

    campo.classList.add("invalid");

    $(`[data-error="${id}"]`).textContent = mensagem;
  });

  return Object.keys(erros).length === 0;
}

// 11. SALVAR RASCUNHO
function salvarRascunho() {
  const sucesso = salvarStorage(
    STORAGE_KEYS.draft,
    dadosFormularioOS()
  );

  $("#form-feedback").textContent = sucesso
    ? "Rascunho salvo neste navegador."
    : "Não foi possível salvar o rascunho.";

  $("#form-feedback").style.color =
    sucesso ? "#2563eb" : "#bf2732";
}

// 12. EMITIR ORDEM DE SERVIÇO
function emitirOS(evento) {
  evento.preventDefault();

  const dados = dadosFormularioOS();

  if (!validarOS(dados)) {
    $("#form-feedback").textContent =
      "Revise os campos destacados antes de emitir a OS.";

    $("#form-feedback").style.color = "#bf2732";

    return;
  }

  const equipamento = equipamentos.find(
    item => item.id === dados.equipamento
  );

  const ordens = obterOrdens();

  ordens.unshift({
    ...dados,
    codigo: `OS-${Date.now().toString().slice(-6)}`,
    equipamentoNome: equipamento
      ? `${equipamento.id} — ${equipamento.nome}`
      : dados.equipamento,
    data: new Date().toLocaleString("pt-BR")
  });

  if (!salvarStorage(STORAGE_KEYS.orders, ordens)) {
    $("#form-feedback").textContent =
      "Não foi possível registrar a OS no navegador.";

    $("#form-feedback").style.color = "#bf2732";

    return;
  }

  localStorage.removeItem(STORAGE_KEYS.draft);

  $("#os-form").reset();

  limparErrosOS();

  $("#form-feedback").textContent =
    "Ordem de Serviço emitida com sucesso.";

  $("#form-feedback").style.color = "#16875b";

  renderizarOrdens();
}

// 13. COMUNICADOS
function obterComunicados() {
  return lerStorage(STORAGE_KEYS.notices, []);
}

function renderizarComunicados() {
  const lista = $("#notice-list");
  const comunicados = obterComunicados();

  lista.replaceChildren();

  if (!comunicados.length) {
    lista.append(
      criarElemento(
        "p",
        "empty-orders",
        "Nenhum comunicado publicado."
      )
    );

    return;
  }

  comunicados.forEach(comunicado => {
    const card = criarElemento("article", "notice-card");

    const cabecalho = criarElemento(
      "div",
      "notice-card-head"
    );

    const classe =
      comunicado.categoria.includes("NR-12") ? "safety" :
      comunicado.categoria.includes("Turno") ? "shift" : "";

    cabecalho.append(
      criarElemento(
        "span",
        `notice-category ${classe}`,
        comunicado.categoria
      )
    );

    cabecalho.append(
      criarElemento("time", "", comunicado.data)
    );

    card.append(
      cabecalho,
      criarElemento("h3", "", comunicado.titulo),
      criarElemento("p", "", comunicado.texto),
      criarElemento(
        "div",
        "notice-author",
        `Responsável: ${comunicado.responsavel}`
      )
    );

    lista.append(card);
  });
}

// 14. PUBLICAR COMUNICADO
function publicarComunicado(evento) {
  evento.preventDefault();

  const titulo = $("#notice-title").value.trim();
  const categoria = $("#notice-category").value;
  const responsavel = $("#notice-author").value.trim();
  const texto = $("#notice-body").value.trim();

  const feedback = $("#notice-feedback");

  if (!titulo || !responsavel || !texto) {
    feedback.textContent =
      "Preencha o título, o responsável e a instrução operacional.";

    feedback.style.color = "#bf2732";

    return;
  }

  const comunicados = obterComunicados();

  comunicados.unshift({
    titulo,
    categoria,
    responsavel,
    texto,
    data: new Date().toLocaleString("pt-BR")
  });

  if (!salvarStorage(STORAGE_KEYS.notices, comunicados)) {
    feedback.textContent =
      "Não foi possível publicar o comunicado.";

    feedback.style.color = "#bf2732";

    return;
  }

  $("#notice-form").reset();

  feedback.textContent =
    "Comunicado publicado com sucesso.";

  feedback.style.color = "#16875b";

  renderizarComunicados();
}

// 15. EVENTOS E BOTÕES
function inicializarEventos() {

  document.addEventListener("click", evento => {

    // Navegação principal
    const nav = evento.target.closest(".nav-link");

    if (nav) {
      evento.preventDefault();
      abrirTela(nav.dataset.view);
      return;
    }

    // Voltar ao monitoramento
    const voltar = evento.target.closest("[data-go]");

    if (voltar) {
      abrirTela(voltar.dataset.go);
      return;
    }

    // Abrir detalhes
    const detalhe = evento.target.closest("[data-open-asset]");

    if (detalhe) {
      mostrarDetalhes(detalhe.dataset.openAsset);
      abrirTela("detalhe");
      return;
    }

    // Abrir Ordem de Serviço
    const botaoOS = evento.target.closest(
      "[data-open-os], #detail-open-os"
    );

    if (botaoOS) {
      const codigo =
        botaoOS.dataset.openOs || ativoAtual.id;

      $("#os-asset").value = codigo;

      abrirTela("ordens");
      return;
    }

    // Filtros de estado
    const chip = evento.target.closest(".filter-chip");

    if (chip) {
      estadoSelecionado = chip.dataset.status || "";

      $$(".filter-chip").forEach(botao => {
        botao.classList.toggle(
          "selected",
          botao === chip
        );
      });

      aplicarFiltros();
      return;
    }

    // Modo Técnico e Engenheiro
    const modo = evento.target.closest(".mode-button");

    if (modo) {
      $$(".mode-button").forEach(botao => {
        const ativo = botao === modo;

        botao.classList.toggle("active", ativo);

        botao.setAttribute(
          "aria-pressed",
          String(ativo)
        );
      });

      document.body.dataset.mode =
        modo.textContent.includes("Engenheiro")
          ? "engenheiro"
          : "tecnico";
    }
  });

  // Pesquisa
  $("#search-assets").addEventListener(
    "input",
    aplicarFiltros
  );

  // Filtro por setor
  $("#sector-filter").addEventListener(
    "change",
    aplicarFiltros
  );

  // Limpar filtros
  $("#clear-filters").addEventListener(
    "click",
    limparFiltros
  );

  $("#empty-reset").addEventListener(
    "click",
    limparFiltros
  );

  // Trocar equipamento na tela de detalhes
  $("#detail-asset-select").addEventListener(
    "change",
    evento => mostrarDetalhes(evento.target.value)
  );

  // Abrir OS pelo detalhe
  $("#detail-open-os").addEventListener("click", () => {
    $("#os-asset").value = ativoAtual.id;
    abrirTela("ordens");
  });

  // Salvar rascunho
  $("#save-draft").addEventListener(
    "click",
    salvarRascunho
  );

  // Enviar formulário de OS
  $("#os-form").addEventListener(
    "submit",
    emitirOS
  );

  // Publicar comunicado
  $("#notice-form").addEventListener(
    "submit",
    publicarComunicado
  );

  // Limpar mensagens de erro ao corrigir campos
  $("#os-form").addEventListener("input", evento => {
    if (evento.target.matches("input, textarea, select")) {
      evento.target.classList.remove("invalid");

      const erro = $(
        `[data-error="${evento.target.id}"]`
      );

      if (erro) erro.textContent = "";
    }
  });
}

// 16. INICIALIZAÇÃO DO SISTEMA
function iniciarAplicacao() {

  preencherSelectsEquipamentos();

  aplicarFiltros();

  mostrarDetalhes(equipamentos[0].id);

  renderizarOrdens();

  renderizarComunicados();

  // Recuperar rascunho salvo anteriormente
  const rascunho = lerStorage(
    STORAGE_KEYS.draft,
    null
  );

  if (rascunho) {
    preencherFormularioOS(rascunho);

    $("#form-feedback").textContent =
      "Rascunho anterior recuperado automaticamente.";

    $("#form-feedback").style.color = "#2563eb";
  }

  inicializarEventos();

  abrirTela("monitoramento");
}

// Executar quando o HTML estiver carregado
document.addEventListener(
  "DOMContentLoaded",
  iniciarAplicacao
);
