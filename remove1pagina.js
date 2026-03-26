const shell = require("shelljs");
const path = require("path");
const fs = require("fs");

const DIR = "pdf-bizurados";

// Verifica se a pasta existe
if (!fs.existsSync(DIR)) {
  console.error(`❌ Pasta não encontrada: ${DIR}`);
  process.exit(1);
}

// Percorre todos os arquivos PDF da pasta
fs.readdirSync(DIR).forEach((file) => {
  if (!file.toLowerCase().endsWith(".pdf")) return;

  const filepath = path.join(DIR, file);
  const tempFile = path.join(DIR, `temp-${file}`);

  console.log(`📂 Processando: ${file}`);

  // 1. Remover primeira página (cat 2-end)
  if (
    shell.exec(`pdftk "${filepath}" cat 2-end output "${tempFile}"`).code !== 0
  ) {
    shell.echo(`❌ Falha ao remover primeira página: ${file}`);
    return;
  }

  // 2. Substituir o arquivo original pelo temporário
  fs.renameSync(tempFile, filepath);

  console.log(`✅ Pronto: ${file}`);
});

console.log("🚀 Todos os PDFs processados com sucesso!");
