const campoCep = document.getElementById("cep");
const botao = document.getElementById("btn-consultar");
const mensagem = document.getElementById("mensagem");
const resultado = document.getElementById("resultado");

function mostrarMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = tipo; // carregando | erro | sucesso
  mensagem.hidden = false;
}

function limparMensagem() {
  mensagem.hidden = true;
  mensagem.textContent = "";
}

function exibirEndereco(dados) {
  document.getElementById("r-cep").textContent = dados.cep || "—";
  document.getElementById("r-logradouro").textContent = dados.logradouro || "—";
  document.getElementById("r-bairro").textContent = dados.bairro || "—";
  document.getElementById("r-cidade").textContent = dados.cidade || "—";
  document.getElementById("r-estado").textContent = dados.estado || "—";
  resultado.hidden = false;
}

async function consultarCep() {
  const cep = campoCep.value.trim();
  resultado.hidden = true;

  // Campo vazio
  if (cep === "") {
    mostrarMensagem("Informe um CEP para realizar a consulta.", "erro");
    campoCep.focus();
    return;
  }

  botao.disabled = true;
  mostrarMensagem("Consultando CEP...", "carregando");

  try {
    const resposta = await fetch(`/api/cep/${encodeURIComponent(cep)}`);
    const dados = await resposta.json();

    if (!resposta.ok) {
      // Usa a mensagem enviada pelo backend (400, 404, 502, 504...)
      throw new Error(dados.erro || `Erro ${resposta.status}`);
    }

    exibirEndereco(dados);
    mostrarMensagem("Endereço encontrado.", "sucesso");
  } catch (erro) {
    // TypeError = servidor fora do ar / sem conexão
    const texto = erro instanceof TypeError
      ? "Falha na conexão com o servidor. Verifique sua internet e tente novamente."
      : erro.message;
    mostrarMensagem(texto, "erro");
  } finally {
    botao.disabled = false;
  }
}

botao.addEventListener("click", consultarCep);
campoCep.addEventListener("keydown", (e) => {
  if (e.key === "Enter") consultarCep();
});
campoCep.addEventListener("input", limparMensagem);
