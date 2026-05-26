/**
 * lib/parseSpreadsheet.ts
 * Parseia arquivos Excel (.xlsx, .xls) e CSV para texto estruturado.
 * Pense nisso como um tradutor: converte a planilha binária em texto
 * que o Gemini consegue entender e raciocinar sobre.
 */

import * as XLSX from "xlsx";

export interface ParsedSheet {
  name: string;
  headers: string[];
  rows: Record<string, string | number | null>[];
  rawText: string;
  rowCount: number;
}

export interface ParsedSpreadsheet {
  sheets: ParsedSheet[];
  summary: string;
  totalRows: number;
  fileName: string;
}

/**
 * Parseia um buffer de arquivo Excel ou CSV.
 * Suporta .xlsx, .xls, .csv, .ods
 */
export function parseSpreadsheetBuffer(
  buffer: ArrayBuffer,
  fileName: string
): ParsedSpreadsheet {
  const workbook = XLSX.read(buffer, { type: "array", cellDates: true });

  const sheets: ParsedSheet[] = [];
  let totalRows = 0;

  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];

    // Converte para JSON (array de objetos)
    const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(
      worksheet,
      { defval: null, raw: false }
    );

    // Converte para CSV legível (para enviar ao Gemini como texto)
    const csvText = XLSX.utils.sheet_to_csv(worksheet);

    const headers =
      jsonData.length > 0
        ? Object.keys(jsonData[0]).filter((k) => k !== "__rowNum__")
        : [];

    const rows = jsonData.map((row) => {
      const cleanRow: Record<string, string | number | null> = {};
      for (const key of headers) {
        const val = row[key];
        cleanRow[key] =
          val === null || val === undefined
            ? null
            : typeof val === "number"
            ? val
            : String(val).trim();
      }
      return cleanRow;
    });

    const sheet: ParsedSheet = {
      name: sheetName,
      headers,
      rows,
      rawText: csvText,
      rowCount: rows.length,
    };

    sheets.push(sheet);
    totalRows += rows.length;
  }

  // Monta um resumo estruturado para o Gemini
  const summaryParts = sheets.map((s) => {
    const headerList = s.headers.slice(0, 20).join(", ");
    const sampleRows = s.rows
      .slice(0, 5)
      .map((r) =>
        s.headers
          .slice(0, 10)
          .map((h) => `${h}: ${r[h] ?? "—"}`)
          .join(" | ")
      )
      .join("\n");

    return `--- ABA: "${s.name}" (${s.rowCount} linhas) ---
Colunas: ${headerList}${s.headers.length > 20 ? ` ...e mais ${s.headers.length - 20}` : ""}
Primeiras linhas:
${sampleRows}`;
  });

  const summary = `PLANILHA: ${fileName}
Abas: ${sheets.map((s) => s.name).join(", ")}
Total de registros: ${totalRows}

${summaryParts.join("\n\n")}`;

  return { sheets, summary, totalRows, fileName };
}

/**
 * Converte a planilha parseada em um prompt de contexto para o Gemini.
 * Limita o tamanho para não estourar o contexto do modelo.
 */
export function buildSpreadsheetContext(
  parsed: ParsedSpreadsheet,
  maxCharsPerSheet = 8000
): string {
  const sheetContexts = parsed.sheets.map((sheet) => {
    const truncated =
      sheet.rawText.length > maxCharsPerSheet
        ? sheet.rawText.slice(0, maxCharsPerSheet) +
          `\n[... +${sheet.rowCount - 50} linhas truncadas por limite de contexto]`
        : sheet.rawText;

    return `=== ABA: ${sheet.name} ===\n${truncated}`;
  });

  return `DADOS DA PLANILHA AGRONÔMICA: ${parsed.fileName}

${sheetContexts.join("\n\n")}

---
Use APENAS os dados acima para responder às perguntas do produtor.`;
}
