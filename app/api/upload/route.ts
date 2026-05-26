/**
 * app/api/upload/route.ts
 *
 * POST /api/upload
 * Recebe o arquivo Excel/CSV, parseia e instrui o Gemini a interpretar.
 * Retorna um resumo agronômico e o contexto que será usado no chat.
 *
 * Analogia: é como dar a planilha para um agrônomo ler antes da reunião —
 * ele estuda tudo e está pronto para responder qualquer pergunta.
 */

import { NextRequest, NextResponse } from "next/server";
import { getGeminiModel } from "@/lib/gemini";
import {
  parseSpreadsheetBuffer,
  buildSpreadsheetContext,
} from "@/lib/parseSpreadsheet";

// Limite de tamanho do arquivo (10 MB)
const MAX_FILE_SIZE = parseInt(process.env.MAX_UPLOAD_SIZE_MB ?? "10") * 1024 * 1024;

// Tipos de arquivo aceitos
const ACCEPTED_TYPES = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
  "application/vnd.ms-excel",                                            // .xls
  "text/csv",                                                             // .csv
  "application/vnd.oasis.opendocument.spreadsheet",                      // .ods
];

export async function POST(request: NextRequest) {
  try {
    // 1. Recebe o FormData com o arquivo
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "Nenhum arquivo enviado. Envie o arquivo no campo 'file'." },
        { status: 400 }
      );
    }

    // 2. Valida o tipo do arquivo
    const isAccepted =
      ACCEPTED_TYPES.includes(file.type) ||
      file.name.match(/\.(xlsx|xls|csv|ods)$/i);

    if (!isAccepted) {
      return NextResponse.json(
        {
          error: `Tipo de arquivo não suportado: ${file.type}. Envie arquivos .xlsx, .xls, .csv ou .ods`,
        },
        { status: 415 }
      );
    }

    // 3. Valida o tamanho
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error: `Arquivo muito grande. Limite: ${process.env.MAX_UPLOAD_SIZE_MB ?? 10}MB. Seu arquivo: ${(file.size / 1024 / 1024).toFixed(1)}MB`,
        },
        { status: 413 }
      );
    }

    // 4. Converte o arquivo para buffer e parseia
    const arrayBuffer = await file.arrayBuffer();
    const parsed = parseSpreadsheetBuffer(arrayBuffer, file.name);

    if (parsed.totalRows === 0) {
      return NextResponse.json(
        { error: "A planilha está vazia ou não foi possível ler os dados." },
        { status: 422 }
      );
    }

    // 5. Constrói o contexto para o Gemini
    const spreadsheetContext = buildSpreadsheetContext(parsed);

    // 6. Pede ao Gemini que interprete a planilha e gere um briefing inicial
    const model = getGeminiModel();
    const interpretationPrompt = `Analise esta planilha agronômica e forneça:

1. **Identificação**: Que tipo de planilha é esta? (adubação, análise de solo, recomendação de corretivos, etc.)
2. **Culturas**: Quais culturas estão contempladas?
3. **Dados principais**: Quais são os dados mais relevantes encontrados? (pH, NPK, CTC, etc.)
4. **Abas encontradas**: Descreva brevemente o conteúdo de cada aba
5. **Alertas**: Há algum valor crítico ou fora do padrão agronômico que o produtor deve saber?
6. **Como posso ajudar**: Liste 3 perguntas que o produtor pode me fazer com base nesta planilha

Seja objetivo e técnico, mas acessível para um produtor rural.

${spreadsheetContext}`;

    const result = await model.generateContent(interpretationPrompt);
    const interpretation = result.response.text();

    // 7. Retorna o contexto e a interpretação
    return NextResponse.json({
      success: true,
      file: {
        name: file.name,
        size: file.size,
        sheets: parsed.sheets.map((s) => ({
          name: s.name,
          rowCount: s.rowCount,
          headers: s.headers.slice(0, 15),
        })),
        totalRows: parsed.totalRows,
      },
      interpretation,
      // O contexto é enviado de volta para o cliente guardar e usar no chat
      // Em produção, armazene no servidor com um sessionId
      spreadsheetContext,
    });
  } catch (error) {
    console.error("[/api/upload] Erro:", error);

    // Erros específicos do Gemini
    if (error instanceof Error && error.message.includes("API_KEY")) {
      return NextResponse.json(
        {
          error:
            "Chave da API Gemini inválida ou não configurada. Verifique o .env.local",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        error: "Erro ao processar a planilha. Tente novamente.",
        details:
          process.env.NODE_ENV === "development"
            ? String(error)
            : undefined,
      },
      { status: 500 }
    );
  }
}

// Configura o limite de tamanho do body para o Next.js
export const config = {
  api: {
    bodyParser: false,
  },
};
