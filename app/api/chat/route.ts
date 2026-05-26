/**
 * app/api/chat/route.ts
 *
 * POST /api/chat
 * Recebe uma mensagem do usuário + o contexto da planilha.
 * Retorna a resposta do Gemini via streaming (SSE).
 *
 * Analogia: o streaming é como ver o agrônomo escrever a resposta
 * em tempo real — você não precisa esperar ele terminar de pensar
 * para começar a ler.
 *
 * Body esperado:
 * {
 *   message: string,                  // Pergunta do usuário
 *   spreadsheetContext: string,        // Contexto retornado pelo /api/upload
 *   history: Array<{role, content}>   // Histórico da conversa
 * }
 */

import { NextRequest } from "next/server";
import { getGeminiStreamModel } from "@/lib/gemini";

type MessageRole = "user" | "model";

interface ChatMessage {
  role: MessageRole;
  content: string;
}

interface ChatRequestBody {
  message: string;
  spreadsheetContext: string;
  history?: ChatMessage[];
}

export async function POST(request: NextRequest) {
  // 1. Valida o body
  let body: ChatRequestBody;
  try {
    body = await request.json();
  } catch {
    return new Response(
      JSON.stringify({ error: "Body inválido. Envie JSON." }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const { message, spreadsheetContext, history = [] } = body;

  if (!message?.trim()) {
    return new Response(
      JSON.stringify({ error: "Campo 'message' é obrigatório." }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  if (!spreadsheetContext?.trim()) {
    return new Response(
      JSON.stringify({
        error:
          "Contexto da planilha não encontrado. Faça o upload primeiro via /api/upload",
      }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    // 2. Configura o modelo com o contexto agronômico
    const model = getGeminiStreamModel();

    // 3. Constrói o histórico para manter a conversa coerente
    // O Gemini usa "parts" para representar cada turno da conversa
    const chatHistory = history.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.content }],
    }));

    // 4. Cria a sessão de chat com o contexto da planilha embutido
    const systemContext = `Você é o AgroIA, assistente agronômico especializado.
Responda SEMPRE com base nos dados reais da planilha abaixo.
Use linguagem técnica mas acessível. Responda em português brasileiro.
Quando citar valores, mencione de qual aba/coluna vieram.

${spreadsheetContext}`;

    const chat = model.startChat({
      history: [
        // O primeiro turno injeta o contexto da planilha como "memória" do agente
        {
          role: "user",
          parts: [
            {
              text: `${systemContext}\n\nEntendeu o contexto da planilha? Pode responder perguntas sobre ela.`,
            },
          ],
        },
        {
          role: "model",
          parts: [
            {
              text: "Sim! Analisei a planilha e estou pronto para responder suas perguntas sobre adubação, correção de solo, doses e recomendações. Pode perguntar!",
            },
          ],
        },
        // Histórico real da conversa
        ...chatHistory,
      ],
    });

    // 5. Envia a mensagem e obtém stream de resposta
    const streamResult = await chat.sendMessageStream(message);

    // 6. Cria um ReadableStream para enviar os chunks via SSE
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of streamResult.stream) {
            const text = chunk.text();
            if (text) {
              // Formato SSE: "data: ...\n\n"
              const sseData = `data: ${JSON.stringify({ text })}\n\n`;
              controller.enqueue(encoder.encode(sseData));
            }
          }
          // Sinaliza o fim do stream
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (streamError) {
          console.error("[/api/chat] Erro no stream:", streamError);
          const errorMsg = `data: ${JSON.stringify({ error: "Erro ao gerar resposta." })}\n\n`;
          controller.enqueue(encoder.encode(errorMsg));
          controller.close();
        }
      },
    });

    // 7. Retorna o stream como SSE
    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no", // Desativa buffering no Nginx
      },
    });
  } catch (error) {
    console.error("[/api/chat] Erro:", error);

    if (error instanceof Error && error.message.includes("API_KEY")) {
      return new Response(
        JSON.stringify({
          error: "Chave Gemini inválida. Verifique o .env.local",
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Erro interno. Tente novamente." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
