# pdfEdit - Ferramentas de Manipulação de PDFs

Conjunto de scripts Node.js para manipular PDFs: remover senhas, organizar em booklet, converter para P&B, unir arquivos, etc.

---

## Pré-requisitos

### Dependências Node.js

```bash
npm install
```

Isso instala: `pdf-lib`, `shelljs`, `chokidar`.

### Ferramentas externas (precisam estar instaladas no sistema)

| Ferramenta         | Instalação (macOS)         | Usado por                      |
| ------------------ | -------------------------- | ------------------------------ |
| `pdftk`            | `brew install pdftk-java`  | Quase todos os scripts         |
| `pdfbook2`         | `brew install texlive`     | `pdf-book.js`                  |
| `pdfjam`           | `brew install texlive`     | `pdf-book.js`, `preparaQAP.js` |
| `gs` (Ghostscript) | `brew install ghostscript` | `preparaQAPSemEscala.js`       |

---

## Estrutura de Pastas

```
pdf-default/       ← Coloque os PDFs originais (com senha) aqui
  sem-senha/       ← Subpasta auxiliar
pdf-bizurados/     ← Saída dos scripts de processamento
```

---

## Scripts Disponíveis

### 1. `removePass.js` — Remover senha dos PDFs

**O que faz:** Remove a senha de todos os PDFs da pasta `pdf-default/` e salva os arquivos desbloqueados em `pdf-bizurados/`.

**Como usar:**

1. Coloque os PDFs protegidos na pasta `pdf-default/`
2. Execute:

```bash
node removePass.js
```

3. Os PDFs sem senha estarão em `pdf-bizurados/`

---

### 2. `monitor-downloads.js` — Monitorar Downloads e remover senha automaticamente

**O que faz:** Fica monitorando a pasta `~/Downloads` em tempo real. Quando um novo PDF aparece, tenta remover a senha automaticamente e substitui o arquivo original.

**Como usar:**

```bash
node monitor-downloads.js
# ou
npm run monitor
```

- O script fica rodando continuamente (como um daemon)
- Para parar, pressione `Ctrl+C`
- PDFs já processados são rastreados para não serem reprocessados

---

### 3. `pdf-book.js` — Criar booklet (formato de livrinho)

**O que faz:** Pega os PDFs de `pdf-default/`, remove a senha, remove a primeira e última página, organiza em formato booklet (estilo livrinho para imprimir e dobrar) e reduz a escala para 87%.

**Como usar:**

1. Coloque os PDFs na pasta `pdf-default/`
2. Execute:

```bash
node pdf-book.js
```

3. Os booklets estarão em `pdf-bizurados/` com prefixo `booklet-`

**Pipeline interno:**

1. Remove senha → 2. Remove primeira e última páginas → 3. Gera booklet (short-edge) → 4. Aplica escala 0.87 → 5. Limpa temporários

---

### 4. `preparaQAP.js` — Preparar PDF em 2 por folha (com escala)

**O que faz:** Remove a senha, remove a primeira página, e gera um PDF com 2 páginas por folha (layout 1x2) com escala reduzida a 87%.

**Como usar:**

1. Coloque os PDFs na pasta `pdf-default/`
2. Execute:

```bash
node preparaQAP.js
```

3. Os PDFs prontos estarão em `pdf-bizurados/`

**Pipeline interno:**

1. Remove senha → 2. Remove primeira página → 3. Gera layout 1x2 com escala 0.87 → 4. Limpa temporários

---

### 5. `preparaQAPSemEscala.js` — Preparar PDF em P&B (sem escala)

**O que faz:** Remove a senha e converte o PDF para preto e branco (escala de cinza) usando Ghostscript.

**Como usar:**

1. Coloque os PDFs na pasta `pdf-default/`
2. Execute:

```bash
node preparaQAPSemEscala.js
```

3. Os PDFs em P&B estarão em `pdf-bizurados/`

**Pipeline interno:**

1. Remove senha → 2. Converte para escala de cinza (DeviceGray) → 3. Limpa temporários

---

### 6. `remove1pagina.js` — Remover a primeira página

**O que faz:** Remove a primeira página de todos os PDFs que estão na pasta `pdf-bizurados/`. Modifica os arquivos diretamente (sobrescreve o original).

**Como usar:**

1. Certifique-se de que os PDFs já estão em `pdf-bizurados/`
2. Execute:

```bash
node remove1pagina.js
```

> ⚠️ **Atenção:** Este script modifica os arquivos diretamente na pasta `pdf-bizurados/`. Não há backup automático.

---

### 7. `unir-pdfs.js` — Unir todos os PDFs em um só

**O que faz:** Pega todos os PDFs da pasta `pdf-bizurados/`, ordena por nome e junta tudo em um único arquivo chamado `saida-final.pdf`.

**Como usar:**

1. Certifique-se de que os PDFs que quer unir estão em `pdf-bizurados/`
2. Execute:

```bash
node unir-pdfs.js
```

3. O arquivo final será salvo como `saida-final.pdf` na raiz do projeto

---

## Fluxos Típicos de Uso

### Fluxo 1: Remover senha e unir PDFs

```bash
node removePass.js        # Remove senhas → pdf-bizurados/
node unir-pdfs.js         # Une tudo → saida-final.pdf
```

### Fluxo 2: Criar material de estudo compacto (2 por folha)

```bash
node preparaQAP.js        # Remove senha + 2 por folha → pdf-bizurados/
node unir-pdfs.js         # Une tudo → saida-final.pdf
```

### Fluxo 3: Criar booklet para impressão

```bash
node pdf-book.js          # Remove senha + booklet → pdf-bizurados/
```

### Fluxo 4: PDFs em preto e branco (economia de tinta)

```bash
node preparaQAPSemEscala.js   # Remove senha + P&B → pdf-bizurados/
```

### Fluxo 5: Monitorar downloads em tempo real

```bash
npm run monitor           # Fica escutando ~/Downloads
```

---

## Observações

- A senha padrão usada em todos os scripts é configurada diretamente no código (variável `SENHA`).
- Todos os scripts que leem de `pdf-default/` processam **todos** os `.pdf` da pasta de uma vez.
- O `unir-pdfs.js` usa `pdf-lib` (JavaScript puro), então não precisa de ferramentas externas.
- Os demais scripts dependem do `pdftk` e outras ferramentas de linha de comando.
