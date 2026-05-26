import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/src/components/navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AgroIA | Inteligência Artificial para o Campo",
  description: "Agente de IA que lê, interpreta e responde perguntas sobre sua planilha de adubação e correção de solo. Powered by Google Gemini.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-br"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased scroll-smooth`}
    >
      <head>
        <script dangerouslySetInnerHTML={{
          __html: `
            try {
              if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                document.documentElement.classList.add('dark')
              } else {
                document.documentElement.classList.remove('dark')
              }
            } catch (_) {}
          `,
        }} />
      </head>

      <body className="min-h-full flex flex-col bg-green-50 dark:bg-[#071a0e] text-green-950 dark:text-green-50 selection:bg-green-300 dark:selection:bg-green-900 transition-colors duration-500 overflow-x-hidden font-sans">

        {/* Luzes de Fundo — Verde Campo / Terra */}
        <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vh] rounded-full bg-green-400/20 dark:bg-green-800/15 blur-[140px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vh] rounded-full bg-lime-300/15 dark:bg-green-950/30 blur-[120px]" />
          <div className="absolute top-[40%] right-[20%] w-[30vw] h-[30vh] rounded-full bg-yellow-200/10 dark:bg-yellow-900/10 blur-[100px]" />
        </div>

        <Navbar />

        <div className="flex-grow flex flex-col items-center">
          {children}
        </div>

      </body>
    </html>
  );
}
