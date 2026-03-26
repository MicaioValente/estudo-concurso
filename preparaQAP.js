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

  // Arquivos temporários
  const temp1 = `temp-${file}-1.pdf`;
  const temp2 = `temp-${file}-2.pdf`;

  console.log(`📂 Processando: ${file}`);

  // 1. Remover senha
  if (
    shell.exec(`pdftk "${entrada}" input_pw ${SENHA} output "${temp1}"`)
      .code !== 0
  ) {
    shell.echo("❌ Falha ao remover senha.");
    return;
  }

  // 2. Remover primeira e última páginas
  if (shell.exec(`pdftk "${temp1}" cat 2-end output "${temp2}"`).code !== 0) {
    shell.echo("❌ Falha ao remover primeira página.");
    return;
  }

  // 3. Reduzir escala + 2 por folha
  if (
    shell.exec(`pdfjam "${temp2}" --nup 1x2 --scale 0.87 --outfile "${saida}"`)
      .code !== 0
  ) {
    shell.echo("❌ Falha ao aplicar layout final.");
    return;
  }

  // 4. Limpar temporários
  shell.rm([temp1, temp2]);

  console.log(`✅ Pronto: ${saida}`);
});
