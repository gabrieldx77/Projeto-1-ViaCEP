const express = require("express");
const path = require("path");
const router = require("./router");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());


app.use(express.static(path.join(__dirname, "public")));

// Rotas da API
app.use("/api", router);

// Rota de API não encontrada
app.use("/api", (req, res) => {
  res.status(404).json({ erro: "Rota não encontrada." });
});

// Tratamento global de erros inesperados
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ erro: "Erro interno do servidor." });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
