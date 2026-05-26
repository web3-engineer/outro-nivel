"use client";

import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import Navbar from "@/src/components/navbar";

// --- PARTÍCULAS DE NÉVOA DO CAMPO ---
const FieldMist = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !canvasRef.current || !containerRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animationFrameId: number;

    const resizeCanvas = () => {
      if (containerRef.current && canvas) {
        canvas.width = containerRef.current.offsetWidth;
        canvas.height = containerRef.current.offsetHeight;
      }
    };

    resizeCanvas();

    class Particle {
      x!: number;
      y!: number;
      size!: number;
      speedX!: number;
      speedY!: number;
      opacity!: number;
      currentOpacity!: number;

      constructor() { this.reset(true); }

      reset(initial = false) {
        if (!canvas) return;
        this.x = initial ? Math.random() * canvas.width : -(Math.random() * 150 + 150);
        this.y = canvas.height * 0.5 + Math.random() * (canvas.height * 0.45);
        this.size = Math.random() > 0.3 ? Math.random() * 70 + 40 : Math.random() * 120 + 80;
        this.speedX = Math.random() * 0.4 + 0.1;
        this.speedY = (Math.random() - 0.5) * 0.08;
        this.opacity = Math.random() * 0.15 + 0.04;
        this.currentOpacity = 0;
      }

      update() {
        if (!canvas) return;
        this.x += this.speedX;
        this.y += this.speedY;
        this.size += 0.04;
        const edgeFade = 180;
        if (this.x < edgeFade) {
          this.currentOpacity = (this.x / edgeFade) * this.opacity;
        } else if (this.x > canvas.width - edgeFade) {
          this.currentOpacity = ((canvas.width - this.x) / edgeFade) * this.opacity;
        } else {
          this.currentOpacity = this.opacity;
        }
        if (this.currentOpacity < 0) this.currentOpacity = 0;
        if (this.x > canvas.width + this.size) this.reset();
      }

      draw() {
        if (!ctx) return;
        ctx.beginPath();
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
        // Névoa levemente esverdeada
        gradient.addColorStop(0, `rgba(220, 252, 231, ${this.currentOpacity})`);
        gradient.addColorStop(1, `rgba(220, 252, 231, 0)`);
        ctx.fillStyle = gradient;
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    let particles: Particle[] = [];
    if (canvas.width > 0 && canvas.height > 0) {
      particles = Array.from({ length: 70 }, () => new Particle());
    }

    const render = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => { p.update(); p.draw(); });
      animationFrameId = requestAnimationFrame(render);
    };

    render();
    window.addEventListener("resize", resizeCanvas);
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-x-0 bottom-0 h-full pointer-events-none z-10 flex items-end">
      <canvas ref={canvasRef} className="w-full h-full" style={{ maskImage: 'linear-gradient(to top, black 30%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to top, black 30%, transparent 100%)' }} />
    </div>
  );
};

// --- CHATBOT DEMO ---
type ChatMessage = { role: "user" | "ai"; text: string };

const DEMO_MESSAGES: ChatMessage[] = [
  { role: "user", text: "Qual a dose de calcário para pH 5.2?" },
  { role: "ai",  text: "Para elevar o pH de 5,2 para 6,0 com calcário PRNT 70%, a dose recomendada é de 2,8 t/ha para solo argiloso. A planilha indica aplicação incorporada com 90 dias de antecedência ao plantio." },
  { role: "user", text: "Quanto de NPK para milho com CTC 12?" },
  { role: "ai",  text: "Com CTC 12 cmolc/dm³ e produtividade esperada de 120 sc/ha: N=160 kg/ha, P₂O₅=90 kg/ha e K₂O=110 kg/ha. Recomendo parcelamento do nitrogênio: 30% no plantio e 70% em cobertura no V4." },
];

const ChatDemo = () => {
  const [visibleCount, setVisibleCount] = useState(0);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (visibleCount >= DEMO_MESSAGES.length) return;
    const current = DEMO_MESSAGES[visibleCount];
    if (current.role === "ai") {
      setIsTyping(true);
      const t = setTimeout(() => {
        setIsTyping(false);
        setVisibleCount(v => v + 1);
      }, 1800);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => setVisibleCount(v => v + 1), 900);
      return () => clearTimeout(t);
    }
  }, [visibleCount]);

  return (
    <div className="flex flex-col gap-3 h-full overflow-y-auto pr-1">
      {DEMO_MESSAGES.slice(0, visibleCount).map((msg, i) => (
        <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
          {msg.role === "ai" && (
            <div className="w-7 h-7 rounded-full bg-green-600 flex items-center justify-center text-white text-xs mr-2 mt-0.5 shrink-0">🌿</div>
          )}
          <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
            msg.role === "user"
              ? "bg-green-700 text-white rounded-br-sm"
              : "bg-white dark:bg-green-900/50 text-green-950 dark:text-green-100 border border-green-100 dark:border-green-800 rounded-bl-sm shadow-sm"
          }`}>
            {msg.text}
          </div>
        </div>
      ))}
      {isTyping && (
        <div className="flex justify-start">
          <div className="w-7 h-7 rounded-full bg-green-600 flex items-center justify-center text-white text-xs mr-2 mt-0.5 shrink-0">🌿</div>
          <div className="bg-white dark:bg-green-900/50 border border-green-100 dark:border-green-800 px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm flex gap-1.5 items-center">
            <span className="typing-dot w-2 h-2 rounded-full bg-green-500 inline-block"></span>
            <span className="typing-dot w-2 h-2 rounded-full bg-green-500 inline-block"></span>
            <span className="typing-dot w-2 h-2 rounded-full bg-green-500 inline-block"></span>
          </div>
        </div>
      )}
    </div>
  );
};

// --- DADOS DO PRODUTO ---
const featureCards = [
  {
    id: 1,
    icon: "📊",
    title: "Leitura de Planilhas",
    desc: "Carregue sua planilha de adubação e correção de solo. O agente interpreta automaticamente todas as abas, fórmulas NPK e recomendações.",
  },
  {
    id: 2,
    icon: "🤖",
    title: "Chat com IA Agronômica",
    desc: "Faça perguntas em linguagem natural. Receba respostas precisas sobre doses, deficiências, pH e correção de solo com base nos seus dados reais.",
  },
  {
    id: 3,
    icon: "🌾",
    title: "Análise NPK Inteligente",
    desc: "Cálculo automático de necessidade de nitrogênio, fósforo e potássio por cultura, considerando CTC, textura do solo e produtividade esperada.",
  },
  {
    id: 4,
    icon: "☁️",
    title: "Powered by Google",
    desc: "Tecnologia Gemini da Google para raciocínio agronômico de ponta. Integração com Google Sheets para dados sempre sincronizados.",
  },
];

const googleTechStack = [
  { icon: "✨", label: "Google Gemini", desc: "Modelo de linguagem para interpretação dos dados" },
  { icon: "📋", label: "Google Sheets API", desc: "Leitura e sincronização das planilhas" },
  { icon: "☁️", label: "Google Cloud", desc: "Infraestrutura escalável e segura" },
  { icon: "🔍", label: "Vertex AI", desc: "Pipeline de IA com dados agronômicos" },
];

const plans = [
  {
    id: 1,
    name: "CAMPO",
    desc: "Ideal para produtores independentes. Upload de planilha + chat com IA. Até 5 consultas/dia.",
    color: "from-green-100 to-green-200",
    darkColor: "dark:from-green-900 dark:to-green-950",
    border: "border-green-300 dark:border-green-700",
    shadow: "hover:shadow-[0_0_40px_rgba(34,197,94,0.25)]",
  },
  {
    id: 2,
    name: "FAZENDA",
    desc: "Múltiplas glebas, histórico de recomendações, exportação de relatórios e integração Google Sheets.",
    color: "from-lime-200 to-green-300",
    darkColor: "dark:from-green-800 dark:to-green-900",
    border: "border-green-400 dark:border-green-600",
    shadow: "hover:shadow-[0_0_40px_rgba(132,204,22,0.35)]",
  },
  {
    id: 3,
    name: "COOPERATIVA",
    desc: "Gestão de múltiplos produtores, painel analítico, alertas de correção e API de integração.",
    color: "from-green-300 via-emerald-300 to-teal-300",
    darkColor: "dark:from-green-700 dark:via-emerald-800 dark:to-teal-900",
    border: "border-emerald-400 dark:border-emerald-600",
    shadow: "hover:shadow-[0_0_45px_rgba(16,185,129,0.4)]",
  },
  {
    id: 4,
    name: "AGRONEGÓCIO",
    desc: "Solução enterprise: IA customizada para sua operação, integração ERP, squad técnico dedicado e SLA garantido.",
    color: "from-yellow-200 to-amber-300",
    darkColor: "dark:from-yellow-900 dark:to-amber-950",
    border: "border-yellow-500 dark:border-yellow-700",
    shadow: "hover:shadow-[0_0_50px_rgba(234,179,8,0.4)]",
    isSpecial: true,
  },
];

// --- PÁGINA PRINCIPAL ---
export default function Home() {
  const [activeStack, setActiveStack] = useState(0);
  const [showPreloader, setShowPreloader] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowPreloader(false), 2200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (showPreloader || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );
    document.querySelectorAll(".reveal-on-scroll").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [showPreloader]);

  return (
    <>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }

        .glitch-wrapper { color: #16a34a; }
        .glitch-wrapper::before { text-shadow: -1px 0 #4ade80; }
        .glitch-wrapper::after  { text-shadow: -1px 0 #14532d; }
      `}</style>

      <Navbar />

      {/* PRELOADER */}
      {showPreloader && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-green-50 dark:bg-[#071a0e] transition-opacity duration-1000">
          <div className="flex flex-col items-center animate-blur-reveal">
            <div className="w-20 h-20 rounded-2xl bg-green-700 flex items-center justify-center text-4xl shadow-xl shadow-green-900/30">
              🌱
            </div>
            <p className="text-green-800/60 dark:text-green-400/60 text-[10px] mt-5 tracking-[0.5em] uppercase font-mono">
              AgroIA · Inteligência no Campo
            </p>
          </div>
        </div>
      )}

      <main className={`flex flex-col items-center transition-opacity duration-1000 min-h-screen bg-green-50 dark:bg-[#071a0e] ${showPreloader ? 'opacity-0' : 'opacity-100'}`}>

        {/* ===== 1. HERO ===== */}
        <div className="absolute inset-0 w-full h-[100vh] z-0 pointer-events-none overflow-hidden">
          {/* Gradiente de fundo campo */}
          <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-green-50/80 dark:from-[#071a0e] dark:via-[#071a0e]/80 to-transparent z-0" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-green-50 dark:from-[#071a0e] to-transparent z-0" />
          <FieldMist />
        </div>

        <section id="home" className="relative z-10 w-full min-h-[92vh] flex items-center pt-28 pb-16">
          <div className="w-full max-w-7xl mx-auto px-4 md:px-12 flex flex-col lg:flex-row items-center gap-12 lg:gap-20">

            {/* TEXTO DO HERO */}
            <div className="flex-1 flex flex-col items-start text-left reveal-on-scroll">
              <div className="inline-flex items-center gap-2 bg-green-100 dark:bg-green-900/40 border border-green-200 dark:border-green-800 rounded-full px-4 py-1.5 mb-6">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-green-700 dark:text-green-400 text-xs font-mono tracking-widest uppercase">Powered by Google Gemini</span>
              </div>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-sans font-semibold tracking-tight mb-6 text-green-950 dark:text-green-50 leading-[1.05]">
                IA que entende<br />
                <span
                  className="glitch-wrapper italic font-serif tracking-wide mt-1 block text-4xl md:text-5xl"
                  data-text="seu solo."
                >
                  seu solo.
                </span>
              </h1>

              <p className="text-green-900/70 dark:text-green-100/60 text-base md:text-lg max-w-lg font-light leading-relaxed mb-8">
                Carregue sua planilha de adubação e correção de solo. O agente de IA lê, interpreta e responde suas perguntas sobre NPK, calcário e manejo — em segundos.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <button className="bg-green-700 hover:bg-green-600 text-white px-8 py-4 rounded-xl text-sm font-semibold transition-all shadow-[0_0_20px_rgba(22,163,74,0.3)] hover:shadow-[0_0_35px_rgba(22,163,74,0.5)] hover:-translate-y-0.5">
                  Enviar Planilha Agora →
                </button>
                <button className="bg-white/60 dark:bg-green-900/30 hover:bg-white dark:hover:bg-green-900/50 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800 px-8 py-4 rounded-xl text-sm font-medium transition-all backdrop-blur-sm">
                  Ver Demonstração
                </button>
              </div>

              {/* LOGOS GOOGLE */}
              <div className="flex items-center gap-4 mt-10">
                <span className="text-xs text-green-800/40 dark:text-green-400/40 font-mono uppercase tracking-widest">Tecnologia</span>
                <div className="h-px flex-1 max-w-[60px] bg-green-200 dark:bg-green-800" />
                {["Google Gemini", "Sheets API", "Vertex AI"].map((t) => (
                  <span key={t} className="text-[10px] font-mono font-bold text-green-700/50 dark:text-green-500/50 uppercase tracking-widest border border-green-200 dark:border-green-800/50 rounded-full px-2 py-1 bg-white/40 dark:bg-green-900/20">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* CHATBOT DEMO */}
            <div className="flex-1 w-full max-w-[480px] reveal-on-scroll">
              <div className="rounded-3xl overflow-hidden border border-green-200 dark:border-green-800 shadow-2xl shadow-green-900/10 bg-white/80 dark:bg-green-950/60 backdrop-blur-xl">
                {/* Header do chat */}
                <div className="flex items-center gap-3 px-5 py-4 border-b border-green-100 dark:border-green-800 bg-green-700">
                  <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-lg">🌿</div>
                  <div>
                    <p className="text-white font-semibold text-sm">AgroIA Assistant</p>
                    <p className="text-green-200 text-[11px] font-mono">Planilha: Adubação e Correção de Solo</p>
                  </div>
                  <div className="ml-auto flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-300 animate-pulse" />
                    <span className="text-[10px] text-green-200 font-mono">online</span>
                  </div>
                </div>

                {/* Mensagens */}
                <div className="h-[300px] p-4 overflow-hidden">
                  <ChatDemo />
                </div>

                {/* Input */}
                <div className="px-4 pb-4">
                  <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/40 border border-green-200 dark:border-green-700 rounded-2xl px-4 py-3">
                    <input
                      type="text"
                      placeholder="Pergunte sobre sua planilha..."
                      className="flex-1 bg-transparent text-sm text-green-900 dark:text-green-100 placeholder-green-400/60 outline-none"
                      readOnly
                    />
                    <button className="w-8 h-8 rounded-xl bg-green-700 hover:bg-green-600 flex items-center justify-center text-white text-sm transition-colors">
                      ↑
                    </button>
                  </div>
                </div>
              </div>

              {/* Badge planilha conectada */}
              <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-green-700/60 dark:text-green-400/50 font-mono">
                <span>📎</span>
                <span>Adubação_e_Correção_de_Solo.xlsx</span>
                <span className="text-green-500">✓ conectado</span>
              </div>
            </div>
          </div>
        </section>

        {/* ===== 2. SOLUÇÃO / FEATURES ===== */}
        <section id="solucao" className="w-full max-w-7xl px-4 md:px-6 py-24 mx-auto reveal-on-scroll relative z-20 bg-green-50 dark:bg-[#071a0e]">
          <div className="max-w-3xl mx-auto mb-16 text-center">
            <span className="text-green-600 dark:text-green-400 text-xs md:text-sm font-mono tracking-widest uppercase mb-3 block">Como funciona</span>
            <h2 className="text-3xl md:text-5xl font-sans font-semibold text-green-950 dark:text-green-50 mb-5">
              Do Excel à resposta.<br />Em segundos.
            </h2>
            <p className="text-green-900/60 dark:text-green-100/50 text-base md:text-lg font-light leading-relaxed">
              O agente lê sua planilha de adubação, entende o contexto agronômico e responde com precisão técnica.
            </p>
          </div>

          {/* MARQUEE — CULTURAS */}
          <div className="w-full max-w-4xl mx-auto mb-20 overflow-hidden relative">
            <div className="absolute top-0 left-2 text-[10px] font-mono font-bold text-green-700 dark:text-green-500 bg-green-100 dark:bg-green-900/40 px-2 py-1 rounded z-10 border border-green-200 dark:border-green-800">CULTURAS SUPORTADAS</div>
            <div className="marquee-container pt-8 pb-4">
              <div className="marquee-content items-center">
                {Array(2).fill(null).map((_, index) => (
                  <div key={index} className="flex gap-14 items-center">
                    {["🌽 Milho", "🌱 Soja", "🍅 Tomate", "🌾 Trigo", "☕ Café", "🎋 Cana", "🥜 Amendoim", "🌿 Pastagem"].map((c) => (
                      <span key={c} className="text-base font-semibold text-green-700/30 dark:text-green-400/30 uppercase tracking-widest whitespace-nowrap">{c}</span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* CARDS DE FEATURES */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featureCards.map((card) => (
              <div
                key={card.id}
                className="group relative flex flex-col p-8 rounded-3xl bg-white/80 dark:bg-green-900/20 border border-green-100 dark:border-green-800/50 shadow-md hover:shadow-xl hover:bg-white dark:hover:bg-green-900/30 hover:-translate-y-2 transition-all duration-300 overflow-hidden"
              >
                <div className="absolute top-0 -left-full w-full h-full bg-gradient-to-r from-transparent via-green-100/60 dark:via-green-800/10 to-transparent -skew-x-20 group-hover:left-[200%] transition-all duration-[1.5s] ease-in-out pointer-events-none" />
                <div className="relative w-14 h-14 rounded-2xl bg-green-50 dark:bg-green-900/40 flex items-center justify-center text-2xl mb-6 border border-green-100 dark:border-green-800 shadow-sm group-hover:scale-110 transition-transform duration-300">
                  {card.icon}
                </div>
                <h3 className="text-lg font-semibold text-green-950 dark:text-green-50 mb-3 leading-tight">{card.title}</h3>
                <p className="text-sm font-light text-green-900/60 dark:text-green-100/50 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ===== 3. PLANOS ===== */}
        <section id="planos" className="w-full max-w-7xl px-4 md:px-6 py-24 bg-green-50 dark:bg-[#071a0e]">
          <div className="max-w-3xl mx-auto mb-16 text-center reveal-on-scroll">
            <span className="text-green-600 dark:text-green-400 text-xs md:text-sm font-mono tracking-widest uppercase mb-3 block">Planos</span>
            <h2 className="text-3xl md:text-5xl font-sans font-semibold text-green-950 dark:text-green-50 mb-4">
              Do Produtor ao Agronegócio
            </h2>
          </div>

          <div className="flex gap-6 md:gap-8 overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-12 px-4 md:justify-center items-center reveal-on-scroll">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`collectible-card group relative shrink-0 w-[270px] h-[390px] rounded-[2rem] p-3 snap-center cursor-pointer hover:-translate-y-5 transition-all duration-500 ${plan.shadow}`}
              >
                <div className={`absolute inset-0 rounded-[2rem] bg-gradient-to-br ${plan.color} ${plan.darkColor} border-2 ${plan.border} opacity-90 group-hover:opacity-100 transition-opacity`} />
                <div className="absolute inset-2 rounded-[1.5rem] border border-white/40 dark:border-white/10 bg-white/50 dark:bg-black/10 backdrop-blur-sm z-10 flex flex-col justify-between p-6 overflow-hidden">
                  <div className="holo-shine z-20" />
                  <div className="flex justify-between items-start z-30">
                    <span className="font-mono text-xs tracking-widest font-bold text-green-900/50 dark:text-green-100/40">
                      Plano #{plan.id}
                    </span>
                    <div className="w-7 h-7 rounded-full border border-green-400/30 dark:border-green-500/40 flex items-center justify-center">
                      <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${plan.isSpecial ? 'bg-yellow-500' : 'bg-green-600'}`} />
                    </div>
                  </div>
                  <div className="text-left z-30 flex-1 flex items-center justify-center py-4">
                    <p className="font-sans text-sm font-light leading-relaxed text-green-950/80 dark:text-green-50/80">
                      {plan.desc}
                    </p>
                  </div>
                  <div className="flex justify-between items-end z-30 border-t border-green-400/20 dark:border-green-600/30 pt-4">
                    <h3 className="font-serif text-2xl tracking-wide text-green-950 dark:text-green-50">{plan.name}</h3>
                    <button className="w-9 h-9 rounded-full bg-green-700/10 dark:bg-green-500/20 hover:bg-green-700/20 dark:hover:bg-green-500/40 flex items-center justify-center transition-colors text-green-800 dark:text-green-300">
                      →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ===== 4. TECNOLOGIA GOOGLE ===== */}
        <section id="tecnologia" className="w-full max-w-6xl px-4 md:px-6 py-24 bg-green-50 dark:bg-[#071a0e] scroll-mt-20">
          <div className="p-6 md:p-16 rounded-[3rem] bg-white/60 dark:bg-green-900/15 border border-green-100 dark:border-green-800/50 backdrop-blur-xl shadow-2xl shadow-green-900/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-green-300/10 dark:bg-green-700/10 blur-[80px] rounded-full pointer-events-none" />

            <div className="relative z-10 grid md:grid-cols-2 gap-10 items-center">
              <div className="reveal-on-scroll">
                <span className="text-green-600 dark:text-green-400 text-xs font-mono tracking-widest uppercase mb-4 block">Stack Tecnológica</span>
                <h2 className="text-3xl md:text-4xl font-sans font-semibold text-green-950 dark:text-green-50 mb-8">
                  Construído sobre<br />
                  <span className="text-green-600 dark:text-green-400">Google Cloud.</span>
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  {googleTechStack.map((item, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveStack(i)}
                      className={`p-4 rounded-2xl text-left transition-all border ${
                        activeStack === i
                          ? "bg-green-100 dark:bg-green-800/40 border-green-300 dark:border-green-600 shadow-md"
                          : "bg-white/60 dark:bg-green-900/20 border-transparent hover:bg-white dark:hover:bg-green-900/30"
                      }`}
                    >
                      <span className="text-xl mb-1.5 block">{item.icon}</span>
                      <span className={`text-xs font-mono tracking-tight font-semibold block mb-0.5 ${activeStack === i ? "text-green-700 dark:text-green-400" : "text-green-900/60 dark:text-green-100/50"}`}>
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="reveal-on-scroll h-[280px] md:h-[360px] rounded-3xl bg-green-50/80 dark:bg-green-950/40 border border-green-100 dark:border-green-800 shadow-inner flex flex-col items-center justify-center p-8 text-center gap-4">
                <div className="text-4xl">{googleTechStack[activeStack].icon}</div>
                <h4 className="text-xl font-semibold text-green-900 dark:text-green-100">{googleTechStack[activeStack].label}</h4>
                <p className="text-sm text-green-700/60 dark:text-green-400/60 font-light leading-relaxed">
                  {googleTechStack[activeStack].desc}
                </p>
                <div className="mt-2 text-[10px] font-mono text-green-600/40 dark:text-green-500/30 tracking-widest uppercase border-t border-green-100 dark:border-green-800 pt-3 w-full">
                  google.cloud · gemini · sheets
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== CTA FINAL ===== */}
        <section className="w-full max-w-4xl px-4 md:px-6 py-20 mx-auto text-center reveal-on-scroll">
          <div className="p-10 md:p-16 rounded-[2.5rem] bg-green-700 dark:bg-green-800 text-white relative overflow-hidden shadow-2xl shadow-green-900/30">
            <div className="absolute inset-0 bg-gradient-to-br from-green-600 to-green-900 opacity-80" />
            <div className="relative z-10">
              <div className="text-4xl mb-4">🌱</div>
              <h2 className="text-2xl md:text-4xl font-semibold mb-4 leading-tight">
                Sua planilha já tem as respostas.<br />
                <span className="text-green-200">A IA sabe onde estão.</span>
              </h2>
              <p className="text-green-100/80 mb-8 font-light max-w-xl mx-auto leading-relaxed">
                Carregue sua planilha de adubação e comece a fazer perguntas agora. Sem configuração. Sem código.
              </p>
              <button className="bg-white text-green-800 font-bold px-10 py-4 rounded-2xl text-sm hover:bg-green-50 transition-all hover:scale-105 shadow-lg shadow-green-900/30">
                Começar Gratuitamente →
              </button>
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="w-full border-t border-green-100 dark:border-green-900 py-14 px-6 flex flex-col items-center bg-green-50 dark:bg-[#071a0e] relative z-20">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-green-700 flex items-center justify-center text-base">🌱</div>
          <span className="font-bold tracking-tight text-xl text-green-950 dark:text-green-100">AgroIA</span>
        </div>
        <div className="flex gap-8 mb-8 text-xs font-mono uppercase tracking-widest text-green-900/50 dark:text-green-100/30">
          <a href="#" className="hover:text-green-700 dark:hover:text-green-400 transition-colors">Solução</a>
          <a href="#" className="hover:text-green-700 dark:hover:text-green-400 transition-colors">Planos</a>
          <a href="#" className="hover:text-green-700 dark:hover:text-green-400 transition-colors">Contato</a>
        </div>
        <p className="text-[10px] text-green-900/30 dark:text-green-100/20 text-center font-mono uppercase">
          © {new Date().getFullYear()} AgroIA · Inteligência no Campo · Powered by Google Gemini
        </p>
      </footer>
    </>
  );
}
