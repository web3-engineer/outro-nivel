/**
 * app/api/sheets/route.ts
 *
 * POST /api/sheets
 * Integração com Google Sheets API.
 * Recebe uma URL do Google Sheets e retorna os dados formatados.
 *
 * Analogia: em vez de o usuário exportar a planilha e fazer upload,
 * a gente vai direto buscar os dados na nuvem — como um assistente
 * que acessa o arquivo original no Google Drive.
 *
 * Suporta dois modos:
 * 1. Planilha PÚBLICA → usa apenas a API Key
 * 2. Planilha PRIVADA → usa Service Account (o produtor compartilha com o email da service account)
 *
 * Body esperado:
 * { url: string }  // URL completa do Google Sheets
 */

import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import { getGeminiModel } from "@/lib/gemini";
import { buildSpreadsheetContext } from "@/lib/parseSpreadsheet";
import type { ParsedSpreadsheet, ParsedSheet } from "@/lib/parseSpreadsheet";

/**
 * Extrai o ID da planilha de qualquer URL do Google Sheets.
 * Exemplo: https://docs.google.com/spreadsheets/d/SHEET_ID/edit → SHEET_ID
 */
function extractSheetId(url: string): string | null {
  const patterns = [
    /spreadsheets\/d\/([a-zA-Z0-9-_]+)/,
    /spreadsheets\/([a-zA-Z0-9-_]+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

/**
 * Cria o cliente autenticado do Google Sheets.
 * Tenta Service Account primeiro, cai para API Key como fallback.
 */
function getSheetsClient() {
  const hasServiceAccount =
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
    process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

  if (hasServiceAccount) {
    // Modo Service Account: acessa planilhas privadas
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        private_key: process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(
          /\\n/g,
          "\n"
        ),
      },
      scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
    });
    return google.sheets({ version: "v4", auth });
  }

  // Modo API Key: apenas planilhas públicas
  if (process.env.GOOGLE_SHEETS_API_KEY) {
    return google.sheets({
      version: "v4",
      auth: process.env.GOOGLE_SHEETS_API_KEY,
    });
  }

  throw new Error(
    "Configure GOOGLE_SHEETS_API_KEY ou GOOGLE_SERVICE_ACCOUNT_* no .env.local"
  );
}

export async function POST(request: NextRequest) {
  // 1. Valida o body
  let body: { url: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Body inválido. Envie { url: string }" },
      { status: 400 }
    );
  }

  const { url } = body;

  if (!url?.trim()) {
    return NextResponse.json(
      { error: "Campo 'url' é obrigatório." },
      { status: 400 }
    );
  }

  // 2. Valida e extrai o ID da planilha
  if (!url.includes("docs.google.com/spreadsheets")) {
    return NextResponse.json(
      {
        error:
          "URL inválida. Envie uma URL do Google Sheets (docs.google.com/spreadsheets/...)",
      },
      { status: 400 }
    );
  }

  const sheetId = extractSheetId(url);
  if (!sheetId) {
    return NextResponse.json(
      {
        error:
          "Não foi possível extrair o ID da planilha. Verifique se a URL está correta.",
      },
      { status: 400 }
    );
  }

  try {
    // 3. Conecta ao Google Sheets API
    const sheets = getSheetsClient();

    // 4. Busca metadados da planilha (título e abas)
    const metadata = await sheets.spreadsheets.get({
      spreadsheetId: sheetId,
      fields: "properties.title,sheets.properties",
    });

    const spreadsheetTitle =
      metadata.data.properties?.title ?? "Planilha sem título";
    const sheetList = metadata.data.sheets ?? [];

    if (sheetList.length === 0) {
      return NextResponse.json(
        { error: "A planilha não contém abas." },
        { status: 422 }
      );
    }

    // 5. Busca os dados de cada aba
    const ranges = sheetList
      .map((s) => s.properties?.title)
      .filter(Boolean) as string[];

    const batchResponse = await sheets.spreadsheets.values.batchGet({
      spreadsheetId: sheetId,
      ranges,
    });

    const valueRanges = batchResponse.data.valueRanges ?? [];

    // 6. Converte para o formato ParsedSpreadsheet
    const parsedSheets: ParsedSheet[] = valueRanges.map((vr, index) => {
      const sheetName = ranges[index];
      const allRows = (vr.values ?? []) as string[][];

      if (allRows.length === 0) {
        return {
          name: sheetName,
          headers: [],
          rows: [],
          rawText: "",
          rowCount: 0,
        };
      }

      const headers = allRows[0].map((h) => String(h ?? "").trim());
      const dataRows = allRows.slice(1);

      const rows = dataRows.map((row) => {
        const obj: Record<string, string | number | null> = {};
        headers.forEach((header, i) => {
          const val = row[i] ?? null;
          if (val === null || val === "") {
            obj[header] = null;
          } else {
            const num = Number(val);
            obj[header] = isNaN(num) ? String(val).trim() : num;
          }
        });
        return obj;
      });

      // Monta texto CSV para o Gemini
      const rawText = [
        headers.join(","),
        ...dataRows.map((row) =>
          headers.map((_, i) => `"${(row[i] ?? "").replace(/"/g, '""')}"`).join(",")
        ),
      ].join("\n");

      return {
        name: sheetName,
        headers,
        rows,
        rawText,
        rowCount: rows.length,
      };
    });

    const totalRows = parsedSheets.reduce((sum, s) => sum + s.rowCount, 0);

    const parsed: ParsedSpreadsheet = {
      sheets: parsedSheets,
      summary: "",
      totalRows,
      fileName: spreadsheetTitle,
    };

    // 7. Constrói contexto e interpreta com Gemini
    const spreadsheetContext = buildSpreadsheetContext(parsed);

    const model = getGeminiModel();
    const result = await model.generateContent(
      `Analise esta planilha do Google Sheets e forneça:
1. Identificação do tipo de planilha
2. Culturas e áreas contempladas
3. Dados principais (pH, NPK, CTC, etc.)
4. Descrição de cada aba
5. Alertas ou valores críticos
6. 3 perguntas que o produtor pode fazer

${spreadsheetContext}`
    );

    return NextResponse.json({
      success: true,
      file: {
        name: spreadsheetTitle,
        source: "google_sheets",
        sheetId,
        url,
        sheets: parsedSheets.map((s) => ({
          name: s.name,
          rowCount: s.rowCount,
          headers: s.headers.slice(0, 15),
        })),
        totalRows,
      },
      interpretation: result.response.text(),
      spreadsheetContext,
    });
  } catch (error) {
    console.error("[/api/sheets] Erro:", error);

    const msg = error instanceof Error ? error.message : String(error);

    // Erros específicos da Google API
    if (msg.includes("403") || msg.includes("PERMISSION_DENIED")) {
      return NextResponse.json(
        {
          error:
            "Sem permissão para acessar esta planilha. Certifique-se de que ela é pública, ou compartilhe com o e-mail da service account informado no painel.",
          hint: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
            ? `Compartilhe a planilha com: ${process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL}`
            : "Configure GOOGLE_SERVICE_ACCOUNT_EMAIL no .env.local",
        },
        { status: 403 }
      );
    }

    if (msg.includes("404") || msg.includes("NOT_FOUND")) {
      return NextResponse.json(
        { error: "Planilha não encontrada. Verifique se a URL está correta." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        error: "Erro ao acessar o Google Sheets. Tente novamente.",
        details:
          process.env.NODE_ENV === "development" ? msg : undefined,
      },
      { status: 500 }
    );
  }
}
