const shell = require("shelljs");
const path = require("path");
const fs = require("fs");

const SENHA = "micaiovalente@gmail.com";
const DIR_ENTRADA = "pdf-default";
const DIR_SAIDA = "pdf-bizurados";

// Garante que o diretório de saída exista
if (!fs.existsSync(DIR_SAIDA)) {
  fs.mkdirSync(DIR_SAIDA);
}

// Percorre todos os arquivos PDF da pasta de entrada
fs.readdirSync(DIR_ENTRADA).forEach((file) => {
  if (!file.toLowerCase().endsWith(".pdf")) return;

  const entrada = path.join(DIR_ENTRADA, file);
  const saida = path.join(DIR_SAIDA, file);

  console.log(`📂 Processando: ${file}`);

  // Remover senha e salvar diretamente no diretório de saída
  const result = shell.exec(
    `pdftk "${entrada}" input_pw ${SENHA} output "${saida}"`
  );

  if (result.code !== 0) {
    shell.echo("❌ Falha ao remover senha.");
    return;
  }

  console.log(`✅ Pronto: ${saida}`);
});
