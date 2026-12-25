/*
    *  ---------------------------------------------------------------------------  *
    *  -----  post-prettier-style.mjs  --  /scripts/post-prettier-style.mjs  -----  *
    *  --------------------------------------------------------------------------- *
 */

import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";


const ROOT = process.cwd();
const EXTENSIONS = new Set([".js", ".ts", ".astro", ".mjs"]);
const IGNORED_DIRS = new Set(["node_modules", "dist", ".astro"]);

/**
 * Recorre el proyecto y devuelve rutas de archivos formateables.
 *
 * @param {string} dir
 * @param {string[]} files
 * @returns {string[]}
 */
function collectFiles(dir, files = []) {
    for (const entry of readdirSync(dir)) {
        const filePath = join(dir, entry);
        const stats = statSync(filePath);

        if (stats.isDirectory()) {
            if (!IGNORED_DIRS.has(entry)) {
                collectFiles(filePath, files);
            }

            continue;
        }

        if (EXTENSIONS.has(extname(entry))) {
            files.push(filePath);
        }
    }

    return files;
}

/**
 * Restaura la indentación interna del banner del archivo.
 *
 * @param {string} content
 * @returns {string}
 */
function fixBannerIndent(content) {
    return content.replace(
        /\/\*\n((?: \*[^\n]*\n){3}) \*\//g,
        (match, innerLines) => {
            const fixedInnerLines = innerLines.replace(/^ /gm, "    ");
            return `/*\n${fixedInnerLines} */`;
        },
    );
}

/**
 * Indica si la línea abre una sentencia import.
 *
 * @param {string} line
 * @returns {boolean}
 */
function isImportStart(line) {
    //  -----  reconocer imports de una línea y multilínea  -----
    return line.startsWith("import ");
}

/**
 * Copia una sentencia import completa, incluidas las multilínea.
 *
 * @param {string[]} lines
 * @param {number} index
 * @param {string[]} result
 * @returns {number}
 */
function consumeImportStatement(lines, index, result) {
    //  -----  recorrer la sentencia hasta el punto y coma final  -----
    while (index < lines.length) {
        /** - `línea actual del import` */
        const line = lines[index];

        //  -----  omitir saltos internos de un import todavía abierto  -----
        if (line.trim() === "") {
            index += 1;
            continue;
        }

        //  -----  conservar la línea útil del import  -----
        result.push(line);
        index += 1;

        //  -----  cerrar la sentencia cuando termina en punto y coma  -----
        if (line.trim().endsWith(";")) {
            break;
        }
    }

    //  -----  devolver el índice siguiente al import  -----
    return index;
}

/**
 * Garantiza dos líneas en blanco tras un bloque de imports.
 *
 * @param {string} content
 * @returns {string}
 */
function fixDoubleBlankAfterImports(content) {
    /** - `líneas del archivo` */
    const lines = content.split("\n");
    /** - `líneas ya normalizadas` */
    const result = [];
    /** - `índice de lectura` */
    let index = 0;

    //  -----  recorrer el archivo buscando bloques de import  -----
    while (index < lines.length) {
        //  -----  copiar cualquier línea que no abra un import  -----
        if (!isImportStart(lines[index])) {
            result.push(lines[index]);
            index += 1;
            continue;
        }

        //  -----  consumir imports consecutivos, también los multilínea  -----
        while (index < lines.length && isImportStart(lines[index])) {
            index = consumeImportStatement(lines, index, result);
        }

        /** - `saltos en blanco después del bloque de imports` */
        let blankCount = 0;

        //  -----  contar las líneas vacías que siguen al bloque  -----
        while (index < lines.length && lines[index].trim() === "") {
            blankCount += 1;
            index += 1;
        }

        //  -----  dejar dos saltos si todavía queda contenido  -----
        if (index < lines.length && blankCount < 2) {
            result.push("");
            result.push("");
        }
        //  -----  conservar los saltos que ya eran suficientes  -----
        else {
            //  -----  reponer cada línea en blanco original  -----
            for (let blankIndex = 0; blankIndex < blankCount; blankIndex += 1) {
                result.push("");
            }
        }
    }

    //  -----  reconstruir el archivo  -----
    return result.join("\n");
}

/**
 * Garantiza dos líneas en blanco antes de exports de módulo tras un bloque.
 *
 * @param {string} content
 * @returns {string}
 */
function fixDoubleBlankBeforeExport(content) {
    return content.replace(
        /(\}\);)\n(\n*)(export )/g,
        (match, close, middle, exportKeyword) => {
            const totalNewlines = 1 + middle.length;

            if (totalNewlines >= 3) {
                return match;
            }

            return `${close}\n\n\n${exportKeyword}`;
        },
    );
}

/**
 * Garantiza una línea en blanco tras el banner y antes del primer import.
 *
 * @param {string} content
 * @returns {string}
 */
function fixBlankAfterBanner(content) {
    return content.replace(/( \*\/)\n(import )/g, "$1\n\n$2");
}

/**
 * Garantiza una línea en blanco tras el --- inicial y antes del --- final.
 *
 * @param {string} content
 * @returns {string}
 */
function fixAstroFrontmatterSpacing(content) {
    const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---\n/);

    if (!frontmatterMatch) {
        return content;
    }

    const body = frontmatterMatch[1].replace(/^\n+/, "").replace(/\n+$/, "");
    const rest = content.slice(frontmatterMatch[0].length);

    return `---\n\n${body}\n\n---\n${rest}`;
}

/**
 * Aplica el estilo del proyecto sobre el contenido ya formateado por Prettier.
 *
 * @param {string} content
 * @param {string} filePath
 * @returns {string}
 */
function applyProjectStyle(content, filePath) {
    let formatted = content;
    formatted = fixBannerIndent(formatted);
    formatted = fixBlankAfterBanner(formatted);
    formatted = fixDoubleBlankAfterImports(formatted);
    formatted = fixDoubleBlankBeforeExport(formatted);

    if (filePath.endsWith(".astro")) {
        formatted = fixAstroFrontmatterSpacing(formatted);
    }

    return formatted;
}

/**
 * Procesa un archivo si su contenido cambia tras el post-formateo.
 *
 * @param {string} filePath
 * @returns {boolean}
 */
function processFile(filePath) {
    const original = readFileSync(filePath, "utf8");
    const updated = applyProjectStyle(original, filePath);

    if (updated !== original) {
        writeFileSync(filePath, updated, "utf8");
        return true;
    }

    return false;
}

const files = collectFiles(ROOT);
let changedCount = 0;

for (const filePath of files) {
    if (processFile(filePath)) {
        changedCount += 1;
    }
}

console.log(`post-prettier-style: ${changedCount} archivo(s) actualizado(s).`);
