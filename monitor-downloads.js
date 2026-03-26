const chokidar = require("chokidar");
const shell = require("shelljs");
const path = require("path");
const fs = require("fs");
const os = require("os");

// Configurações
const SENHA = "micaiovalente@gmail.com";
const DOWNLOADS_DIR = path.join(os.homedir(), "Downloads");
const BACKUP_DIR = path.join(DOWNLOADS_DIR); // Subpasta para PDFs processados

// Garante que o diretório de backup exista
if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

// Arquivo para rastrear PDFs já processados
const PROCESSED_FILE = path.join(DOWNLOADS_DIR, ".pdf-processed-list.json");
let processedPdfs = {};

// Carrega lista de PDFs já processados
if (fs.existsSync(PROCESSED_FILE)) {
    try {
        processedPdfs = JSON.parse(fs.readFileSync(PROCESSED_FILE, "utf-8"));
    } catch (e) {
        processedPdfs = {};
    }
}

// Função para salvar lista de processados
function saveProcessedList() {
    fs.writeFileSync(PROCESSED_FILE, JSON.stringify(processedPdfs, null, 2));
}

// Função para processar PDF
function processarPDF(filePath) {
    const fileName = path.basename(filePath);

    // Pula se já foi processado
    if (processedPdfs[fileName]) {
        return;
    }

    // Pula se não é PDF
    if (!fileName.toLowerCase().endsWith(".pdf")) {
        return;
    }

    // Aguarda um pouco para garantir que o arquivo terminou de fazer download
    setTimeout(() => {
        // Verifica se o arquivo ainda existe
        if (!fs.existsSync(filePath)) {
            return;
        }

        console.log(`\n📥 PDF detectado: ${fileName}`);
        console.log(`⏳ Removendo senha...`);

        // Tenta remover a senha - com aspas na senha para caracteres especiais
        const result = shell.exec(
            `pdftk "${filePath}" input_pw "${SENHA}" output "${filePath}.temp.pdf"`,
            { silent: false },
        );

        if (result.code === 0 && fs.existsSync(`${filePath}.temp.pdf`)) {
            // Sucesso - substitui o original
            fs.renameSync(`${filePath}.temp.pdf`, filePath);
            console.log(`✅ Senha removida: ${fileName}`);

            // Cria cópia na subpasta sem-senha
            const destinoBackup = path.join(BACKUP_DIR, fileName);
            fs.copyFileSync(filePath, destinoBackup);
            console.log(`💾 Cópia salva em: pdf-sem-senha/${fileName}`);
        } else {
            // Falha - mostra o erro
            if (fs.existsSync(`${filePath}.temp.pdf`)) {
                fs.unlinkSync(`${filePath}.temp.pdf`);
            }
            console.log(`❌ Erro ao remover senha: ${fileName}`);
            if (result.stderr) {
                console.log(`   Erro: ${result.stderr}`);
            }
        }

        // Marca como processado
        processedPdfs[fileName] = new Date().toISOString();
        saveProcessedList();
    }, 2000); // Aguarda 2 segundos
}

// Monitora a pasta Downloads
console.log(`🔍 Monitorando pasta: ${DOWNLOADS_DIR}`);
console.log(`💾 PDFs sem senha serão salvos em: ${BACKUP_DIR}\n`);

const watcher = chokidar.watch(DOWNLOADS_DIR, {
    persistent: true,
    ignored: /(^|[\/\\])\.|\.temp\.pdf/,
    awaitWriteFinish: {
        stabilityThreshold: 2000,
        pollInterval: 100,
    },
});

watcher.on("add", (filePath) => {
    processarPDF(filePath);
});

console.log("✨ Monitor iniciado. Pressione Ctrl+C para parar.\n");

// Trata interrupção do script
process.on("SIGINT", () => {
    console.log("\n\n👋 Monitor encerrado.");
    watcher.close();
    process.exit(0);
});
