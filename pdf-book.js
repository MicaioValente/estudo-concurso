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
  const saida = path.join(DIR_SAIDA, `booklet-${file}`);

  // Arquivos temporários
  const temp1 = `temp-${file}-1.pdf`;
  const temp2 = `temp-${file}-2.pdf`;
  const temp3 = `temp-${file}-3.pdf`;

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
  if (shell.exec(`pdftk "${temp1}" cat 2-r2 output "${temp2}"`).code !== 0) {
    shell.echo("❌ Falha ao remover primeira e última páginas.");
    return;
  }

  // 3. Organizar como booklet (2 por página, ordem tipo livro)
  if (
    shell.exec(`pdfbook2 "${temp2}" --short-edge --outfile "${temp3}"`).code !==
    0
  ) {
    shell.echo("❌ Falha ao gerar booklet.");
    return;
  }

  // 4. Reduzir escala para caber bem
  if (
    shell.exec(`pdfjam "${temp3}" --scale 0.87 --outfile "${saida}"`).code !== 0
  ) {
    shell.echo("❌ Falha ao aplicar escala final.");
    return;
  }

  // 5. Limpar temporários
  shell.rm([temp1, temp2, temp3]);

  console.log(`✅ Livro pronto: ${saida}`);
});
