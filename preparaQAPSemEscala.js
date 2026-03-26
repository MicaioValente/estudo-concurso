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

  // Arquivo temporário desbloqueado
  const tempUnlocked = `temp-unlocked-${file}`;

  console.log(`📂 Processando: ${file}`);

  // 1. Remover senha
  if (
    shell.exec(`pdftk "${entrada}" input_pw ${SENHA} output "${tempUnlocked}"`)
      .code !== 0
  ) {
    shell.echo("❌ Falha ao remover senha.");
    return;
  }

  // 2. Converter para preto e branco
  if (
    shell.exec(
      `gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dProcessColorModel=/DeviceGray -dColorConversionStrategy=/Gray -dPDFSETTINGS=/default -dNOPAUSE -dBATCH -sOutputFile="${saida}" "${tempUnlocked}"`
    ).code !== 0
  ) {
    shell.echo("❌ Falha ao converter para preto e branco.");
    shell.rm(tempUnlocked);
    return;
  }

  // 3. Remover temporário
  shell.rm(tempUnlocked);

  console.log(`✅ Pronto: ${saida}`);
});
