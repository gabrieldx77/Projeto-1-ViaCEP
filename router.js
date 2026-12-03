const express = require("express");
const router = express.Router();

const TIMEOUT_MS = 5000; // tempo máximo da requisição externa: 5 segundos

// GET /api/cep/:cep
router.get("/cep/:cep", async (req, res) => {
  // 1. Validação: remove o hífen e exige exatamente 8 dígitos
  const cep = req.params.cep.trim().replace("-", "");

  if (!/^\d{8}$/.test(cep)) {
    return res.status(400).json({
      erro: "CEP inválido. Informe exatamente 8 dígitos numéricos (ex.: 01001-000)."
    });
  }

  try {
    // 2. Requisição à API externa com limite de tempo
    const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });

    // 3. Verificação do status HTTP
    if (!resposta.ok) {
      throw new Error(`ViaCEP respondeu com status ${resposta.status}`);
    }

    // 4. Interpretação do JSON
    const dados = await resposta.json();

    // O ViaCEP responde 200 com { "erro": true } quando o CEP não existe
    if (dados.erro) {
      return res.status(404).json({ erro: "CEP não encontrado." });
    }

    // 5. Retorna apenas os campos relevantes
    return res.status(200).json({
      cep: dados.cep,
      logradouro: dados.logradouro,
      bairro: dados.bairro,
      cidade: dados.localidade,
      estado: dados.uf
    });
  } catch (erro) {
    // Timeout
    if (erro.name === "TimeoutError" || erro.name === "AbortError") {
      return res.status(504).json({
        erro: "A consulta demorou mais de 5 segundos. Tente novamente."
      });
    }

    // Falha de conexão ou resposta inválida da API externa
    console.error("Falha ao consultar o ViaCEP:", erro.message);
    return res.status(502).json({
      erro: "Não foi possível consultar o serviço de CEP no momento. Tente novamente mais tarde."
    });
  }
});

module.exports = router;
