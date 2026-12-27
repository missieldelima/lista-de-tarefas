const CHAVE_STORAGE = "lista_tarefas_v1";

const form = document.querySelector("#form-tarefa");
const input = document.querySelector("#input-tarefa");
const lista = document.querySelector("#lista-tarefas");
const contador = document.querySelector("#contador");
const botoesFiltro = document.querySelectorAll(".filtro");

let tarefas = carregarTarefas();
let filtroAtual = "todas";

function carregarTarefas() {
  try {
    const dados = localStorage.getItem(CHAVE_STORAGE);
    return dados ? JSON.parse(dados) : [];
  } catch {
    return [];
  }
}

function salvarTarefas() {
  localStorage.setItem(CHAVE_STORAGE, JSON.stringify(tarefas));
}

function atualizarContador() {
  const total = tarefas.length;
  const concluidas = tarefas.filter((t) => t.concluida).length;
  const pendentes = total - concluidas;

  if (total === 0) {
    contador.textContent = "Nenhuma tarefa ainda.";
    return;
  }

  contador.textContent = `${pendentes} pendente(s) • ${concluidas} concluída(s)`;
}

function obterTarefasFiltradas() {
  if (filtroAtual === "pendentes") {
    return tarefas.filter((t) => !t.concluida);
  }
  if (filtroAtual === "concluidas") {
    return tarefas.filter((t) => t.concluida);
  }
  return tarefas;
}

function atualizarBotoesFiltro() {
  botoesFiltro.forEach((botao) => {
    botao.classList.toggle("ativo", botao.dataset.filtro === filtroAtual);
  });
}

function iniciarEdicao(item, span, tarefa) {
  const campoEdicao = document.createElement("input");
  campoEdicao.type = "text";
  campoEdicao.value = tarefa.texto;
  campoEdicao.className = "input-edicao";

  let finalizado = false;

  const cancelar = () => {
    if (finalizado) return;
    finalizado = true;
    campoEdicao.replaceWith(span);
  };

  const confirmar = () => {
    if (finalizado) return;
    finalizado = true;
    const novoTexto = campoEdicao.value.trim();
    if (novoTexto) {
      tarefa.texto = novoTexto;
      salvarTarefas();
    }
    renderizarLista();
  };

  campoEdicao.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
      evento.preventDefault();
      confirmar();
    } else if (evento.key === "Escape") {
      cancelar();
    }
  });

  campoEdicao.addEventListener("blur", confirmar);

  span.replaceWith(campoEdicao);
  campoEdicao.focus();
  campoEdicao.select();
}

function criarItemTarefa(tarefa) {
  const item = document.createElement("li");
  item.className = "item-tarefa";
  if (tarefa.concluida) {
    item.classList.add("concluida");
  }

  const span = document.createElement("span");
  span.className = "texto-tarefa";
  span.textContent = tarefa.texto;

  span.addEventListener("click", () => {
    tarefa.concluida = !tarefa.concluida;
    salvarTarefas();
    renderizarLista();
  });

  span.addEventListener("dblclick", (evento) => {
    evento.stopPropagation();
    iniciarEdicao(item, span, tarefa);
  });

  const botaoRemover = document.createElement("button");
  botaoRemover.type = "button";
  botaoRemover.className = "botao-remover";
  botaoRemover.textContent = "Remover";

  botaoRemover.addEventListener("click", () => {
    tarefas = tarefas.filter((t) => t.id !== tarefa.id);
    salvarTarefas();
    renderizarLista();
  });

  item.append(span, botaoRemover);
  return item;
}

function renderizarLista() {
  lista.innerHTML = "";
  const visiveis = obterTarefasFiltradas();

  visiveis.forEach((tarefa) => {
    lista.append(criarItemTarefa(tarefa));
  });

  atualizarContador();
  atualizarBotoesFiltro();
}

botoesFiltro.forEach((botao) => {
  botao.addEventListener("click", () => {
    filtroAtual = botao.dataset.filtro;
    renderizarLista();
  });
});

form.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const texto = input.value.trim();
  if (!texto) {
    return;
  }

  const novaTarefa = {
    id: Date.now(),
    texto,
    concluida: false,
  };

  tarefas.push(novaTarefa);
  salvarTarefas();

  input.value = "";
  input.focus();
  renderizarLista();
});

renderizarLista();
