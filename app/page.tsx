"use client";

import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import Navbar from "@/src/components/navbar";

// --- COMPONENTE DO SISTEMA DE PARTÍCULAS (NÉVOA) ---
const MistParticles = () => {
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

      constructor() {
        this.reset(true);
      }

      reset(initial = false) {
        if (!canvas) return;

        // CONCENTRAÇÃO À ESQUERDA: Nasce fora da tela na esquerda, ou espalhado no primeiro render
        this.x = initial ? Math.random() * canvas.width : -(Math.random() * 150 + 150);

        // ALTURA (METADE DA IMAGEM PARA BAIXO): Nascem a partir de 45% do topo até a base
        this.y = canvas.height * 0.45 + Math.random() * (canvas.height * 0.45);

        // VARIAÇÃO DE TAMANHO: 70% menores (fundo), 30% maiores (frente)
        if (Math.random() > 0.3) {
          this.size = Math.random() * 70 + 40; // Nuvens pequenas/médias
        } else {
          this.size = Math.random() * 150 + 100; // Nuvens grandes
        }

        // FLUXO CALMO E ESQUERDA -> DIREITA:
        this.speedX = (Math.random() * 0.5 + 0.15); // Vento suave para a direita (positivo)
        this.speedY = (Math.random() - 0.5) * 0.1; // Levíssima oscilação vertical

        this.opacity = Math.random() * 0.2 + 0.05; // Opacidade suave para não bloquear a imagem
        this.currentOpacity = 0;
      }

      update() {
        if (!canvas) return;
        this.x += this.speedX;
        this.y += this.speedY;
        this.size += 0.05; // Expansão super lenta

        // EFEITO DE FADE BASEADO NA POSIÇÃO
        const edgeFade = 200;

        if (this.x < edgeFade) {
          // Entrando pela esquerda (Fade In)
          this.currentOpacity = (this.x / edgeFade) * this.opacity;
        } else if (this.x > canvas.width - edgeFade) {
          // Saindo pela direita (Fade Out)
          this.currentOpacity = ((canvas.width - this.x) / edgeFade) * this.opacity;
        } else {
          // Meio da tela (Visível)
          this.currentOpacity = this.opacity;
        }

        if (this.currentOpacity < 0) this.currentOpacity = 0;

        // Reseta apenas quando sai totalmente da tela pela direita
        if (this.x > canvas.width + this.size) {
          this.reset();
        }
      }

      draw() {
        if (!ctx) return;
        ctx.beginPath();
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);

        // Nuvem branca/creme bem neutra
        gradient.addColorStop(0, `rgba(255, 255, 255, ${this.currentOpacity})`);
        gradient.addColorStop(1, `rgba(255, 255, 255, 0)`);

        ctx.fillStyle = gradient;
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    let particles: Particle[] = [];

    if (canvas.width > 0 && canvas.height > 0) {
      // MAIS NUVENS PARA PREENCHER BEM O ESPAÇO
      particles = Array.from({ length: 85 }, () => new Particle());
    }

    const render = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.update();
        p.draw();
      });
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
      <canvas ref={canvasRef} className="w-full h-full mix-blend-screen dark:mix-blend-screen mix-blend-normal mask-image-bottom" />
    </div>
  );
};

// --- DADOS DO TEMA (AGÊNCIA DIGITAL) ---
const ecosystemCards = [
  { id: 1, icon: "🎨", title: "Design de Interfaces (UI/UX)", desc: "Criamos experiências visuais únicas e focadas em alta conversão para o seu negócio." },
  { id: 2, icon: "💻", title: "Desenvolvimento Web", desc: "Sites institucionais, e-commerces e landing pages ultra rápidas e otimizadas para SEO." },
  { id: 3, icon: "🚀", title: "Marketing & Growth", desc: "Estratégias de tráfego pago e funis de vendas para escalar sua presença digital." },
  { id: 4, icon: "🤖", title: "Automação e IA", desc: "Implementamos inteligência artificial para otimizar seus processos e atendimento ao cliente." },
];

const techData = [
  { icon: "🥷🏻", label: "Liderança Tecnológica", imageText: "[Engenharia de Software]" },
  { icon: "🛡️", label: "UI & UX", imageText: "[Design System]" },
  { icon: "🔗", label: "Inteligência Artificial", imageText: "[Agentes Autônomos]" },
  { icon: "🪙", label: "Marketing Digital", imageText: "[Growth Hacking]" }
];

export default function Home() {
  const [activeExp, setActiveExp] = useState(0);
  const [showPreloader, setShowPreloader] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowPreloader(false), 2000);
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
        
        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }

        /* Máscara de fade para o canvas não cortar seco */
        .mask-image-bottom {
          mask-image: linear-gradient(to top, black 30%, transparent 100%);
          -webkit-mask-image: linear-gradient(to top, black 30%, transparent 100%);
        }

        /* Máscara para suavizar as bordas da imagem no canto superior direito */
        .mask-radial-top-right {
          mask-image: radial-gradient(ellipse at top right, black 30%, transparent 85%);
          -webkit-mask-image: radial-gradient(ellipse at top right, black 30%, transparent 85%);
        }

        /* --- GLITCH EFFECT AZUL --- */
        .glitch-wrapper {
          position: relative;
          display: inline-block;
          color: #2563eb; /* blue-600 */
          font-weight: 300;
        }
        .glitch-wrapper::before,
        .glitch-wrapper::after {
          content: attr(data-text);
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: transparent;
        }
        .glitch-wrapper::before {
          left: 2px;
          text-shadow: -1px 0 #60a5fa; /* blue-400 */
          animation: glitch-anim-1 2s infinite linear alternate-reverse;
        }
        .glitch-wrapper::after {
          left: -2px;
          text-shadow: -1px 0 #1e3a8a; /* blue-900 */
          animation: glitch-anim-2 3s infinite linear alternate-reverse;
        }
        @keyframes glitch-anim-1 {
          0% { clip: rect(20px, 9999px, 85px, 0); }
          20% { clip: rect(92px, 9999px, 14px, 0); }
          40% { clip: rect(43px, 9999px, 65px, 0); }
          60% { clip: rect(10px, 9999px, 99px, 0); }
          80% { clip: rect(74px, 9999px, 21px, 0); }
          100% { clip: rect(55px, 9999px, 44px, 0); }
        }
        @keyframes glitch-anim-2 {
          0% { clip: rect(12px, 9999px, 59px, 0); }
          20% { clip: rect(86px, 9999px, 33px, 0); }
          40% { clip: rect(27px, 9999px, 72px, 0); }
          60% { clip: rect(94px, 9999px, 11px, 0); }
          80% { clip: rect(41px, 9999px, 88px, 0); }
          100% { clip: rect(63px, 9999px, 25px, 0); }
        }

        /* --- MARQUEE INFINITO --- */
        .marquee-container {
          display: flex;
          overflow: hidden;
          white-space: nowrap;
          width: 100%;
          mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
          -webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
        }
        .marquee-content {
          display: flex;
          gap: 4rem;
          padding-left: 4rem;
          animation: scroll 15s linear infinite;
        }
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>

      <Navbar />

      {/* 🚀 PRELOADER */}
      {showPreloader && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-sky-100 dark:bg-[#050505] transition-opacity duration-1000">
          <div className="flex flex-col items-center animate-blur-reveal">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <img
                src="/outro-nivel.png"
                alt="Outro Nivel Logo"
                className="w-full h-full object-contain dark:brightness-0 dark:invert"
              />
            </div>
            <p className="text-black/50 dark:text-white/50 text-[10px] mt-6 tracking-[0.4em] uppercase font-mono">
              Agência Digital Premium
            </p>
          </div>
        </div>
      )}

      {/* BACKGROUND DA TELA MUDA DE ACORDO COM O TEMA: Azul Céu Claro no Light, Preto no Dark */}
      <main className={`flex flex-col items-center transition-opacity duration-1000 min-h-screen bg-sky-100 dark:bg-[#050505] ${showPreloader ? 'opacity-0' : 'opacity-100'}`}>

        {/* 1. HERO SECTION - BACKGROUND ISOLADO */}
        <div className="absolute inset-0 w-full h-[100vh] z-0 pointer-events-none overflow-hidden">

          <img
            src="/olimpo.png"
            alt="Monte Olimpo"
            className="absolute top-20 right-0 w-[90%] md:w-[50%] max-w-[900px] h-auto object-contain object-right-top mask-radial-top-right opacity-90"
          />

          {/* Degradês dinâmicos para suportar Light (Céu azul suave) / Dark Mode suavemente */}
          <div className="absolute inset-0 bg-gradient-to-r from-sky-100 via-sky-100/60 dark:from-[#050505] dark:via-[#050505]/60 to-transparent z-0"></div>
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-sky-100 dark:from-[#050505] to-transparent z-0"></div>

          {/* Partículas fluindo da esquerda para a direita, concentradas na imagem */}
          <MistParticles />
        </div>

        {/* CONTEÚDO HERO */}
        <section id="home" className="relative z-10 w-full min-h-[90vh] flex items-center pt-24 pb-20">
          <div className="w-full max-w-7xl mx-auto px-4 md:px-12 flex flex-col items-start text-left reveal-on-scroll">

            <h1 className="text-5xl md:text-7xl font-sans font-medium tracking-tight mb-6 text-black dark:text-white leading-[1.05]">
              Eleve sua marca para <br />
              <span className="text-3xl md:text-5xl glitch-wrapper italic font-serif tracking-widest mt-2 block" data-text="OUTRO NIVEL.">
                OUTRO NIVEL.
              </span>
            </h1>

            <p className="text-black/80 dark:text-white/80 text-base md:text-lg max-w-lg font-light leading-relaxed mb-8 drop-shadow-sm dark:drop-shadow-lg">
              Transformamos ideias em plataformas digitais de alta performance. Design exclusivo, engenharia de ponta e resultados reais.
            </p>

            <button className="bg-blue-600 hover:bg-blue-500 text-white px-10 py-4 rounded-2xl text-sm font-medium transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)] dark:shadow-[0_0_20px_rgba(37,99,235,0.5)] hover:shadow-[0_0_40px_rgba(37,99,235,0.6)] dark:hover:shadow-[0_0_40px_rgba(37,99,235,0.8)]">
              Iniciar Projeto
            </button>
          </div>
        </section>

        {/* 2. ECOSSISTEMA / INFRAESTRUTURA */}
        <section id="ecossistema" className="w-full max-w-7xl px-4 md:px-6 py-24 mx-auto reveal-on-scroll relative z-20 bg-sky-100 dark:bg-[#050505]">
          <div className="max-w-4xl mx-auto mb-16 text-center">
            <span className="text-blue-600 dark:text-blue-400 text-xs md:text-sm font-mono tracking-widest uppercase mb-3 block">Infraestrutura</span>
            <h2 className="text-3xl md:text-5xl font-sans font-medium text-black dark:text-white mb-6">Padrão global, apenas uma solução.</h2>
            <p className="text-black/60 dark:text-white/60 text-base md:text-lg max-w-2xl mx-auto font-light leading-relaxed">
              Utilizamos as tecnologias mais robustas do mercado para escalar seu negócio.
            </p>
          </div>

          {/* CARROSSEL DE MARCAS HORIZONTAL */}
          <div className="w-full max-w-4xl mx-auto mb-20 overflow-hidden relative">
            <div className="absolute top-0 left-2 text-[10px] font-mono font-bold text-blue-600 dark:text-blue-500 bg-blue-500/10 px-2 py-1 rounded z-10">INTERNACIONAIS</div>
            <div className="marquee-container pt-8 pb-4">
              <div className="marquee-content items-center">
                {Array(2).fill(null).map((_, index) => (
                  <div key={index} className="flex gap-16">
                    <span className="text-2xl font-bold text-black/20 dark:text-white/20 uppercase tracking-widest">LogoFicticia</span>
                    <span className="text-2xl font-bold text-black/20 dark:text-white/20 uppercase tracking-widest">BrandName</span>
                    <span className="text-2xl font-bold text-black/20 dark:text-white/20 uppercase tracking-widest">StudioX</span>
                    <span className="text-2xl font-bold text-black/20 dark:text-white/20 uppercase tracking-widest">TechCorp</span>
                    <span className="text-2xl font-bold text-black/20 dark:text-white/20 uppercase tracking-widest">GlobalWeb</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {ecosystemCards.map((card) => (
              <div key={card.id} className="group relative flex flex-col p-8 rounded-[2rem] bg-white/70 dark:bg-white/5 border border-white/60 dark:border-white/10 backdrop-blur-xl shadow-lg hover:shadow-2xl hover:bg-white/90 dark:hover:bg-white/10 hover:-translate-y-2 transition-all duration-300 overflow-hidden">
                <div className="absolute top-0 -left-full w-full h-full bg-gradient-to-r from-transparent via-white/50 dark:via-white/5 to-transparent -skew-x-20 group-hover:left-[200%] transition-all duration-[1.5s] ease-in-out pointer-events-none"></div>

                <div className="relative w-14 h-14 rounded-2xl bg-white dark:bg-black/20 flex items-center justify-center text-2xl mb-6 border border-black/5 dark:border-white/5 shadow-sm group-hover:scale-110 transition-transform duration-300">
                  <div className="absolute inset-0 bg-blue-500/10 dark:bg-blue-500/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <span className="relative z-10">{card.icon}</span>
                </div>
                <h3 className="text-xl font-sans font-medium text-black dark:text-white mb-3 leading-tight">{card.title}</h3>
                <p className="text-sm font-light text-black/60 dark:text-white/50 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. TIERS DE CARTÕES (Planos da Agência) */}
        <section id="tiers" className="w-full max-w-7xl px-4 md:px-6 py-24 scroll-mt-20 bg-sky-100 dark:bg-[#050505]">
          <div className="max-w-4xl mx-auto mb-16 text-center reveal-on-scroll">
            <span className="text-blue-600 dark:text-blue-400 text-xs md:text-sm font-mono tracking-widest uppercase mb-3 block">Service Plans</span>
            <h2 className="text-3xl md:text-5xl font-sans font-medium text-black dark:text-white mb-6">Do Básico Ao Corporativo</h2>
          </div>

          <div className="flex gap-6 md:gap-10 overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-12 px-4 md:justify-center items-center reveal-on-scroll delay-100">
            {[
              { id: 1, name: "LITE", desc: "Site completo com design responsivo de alto nível e SEO. Ideal para quem está começando.", color: "from-slate-200 to-slate-400", darkColor: "dark:from-slate-700 dark:to-slate-900", border: "border-slate-300 dark:border-slate-600", shadow: "hover:shadow-[0_0_40px_rgba(148,163,184,0.4)]" },
              { id: 2, name: "PRO", desc: "Site completo com design responsivo de alto nível, SEO, integração de CRM e automações de e-mail marketing. Ideal para quem quer escalar.", color: "from-blue-100 to-blue-300", darkColor: "dark:from-blue-700 dark:to-blue-900", border: "border-blue-300 dark:border-blue-600", shadow: "hover:shadow-[0_0_40px_rgba(59,130,246,0.5)]" },
              { id: 3, name: "PREMIUM", desc: "Projeto escalável feito sob medida. Inclui painel administrativo e design system próprio. Ideal para quem quer dominar o mercado.", color: "from-purple-300 via-purple-400 to-purple-400", darkColor: "dark:from-purple-700 dark:via-purple-800 dark:to-purple-900", border: "border-purple-400 dark:border-purple-600", shadow: "hover:shadow-[0_0_40px_rgba(168,162,158,0.5)]" },
              { id: 4, name: "GOLD", desc: "Solução completa: App nativo em IOS, Android, Windows ou MacOS, IA integrada, infraestrutura dedicada e squad de marketing exclusivo. Ideal para quem quer ser referência no mercado.", color: "from-yellow-300 to-yellow-600", darkColor: "dark:from-yellow-700 dark:via-yellow-800 dark:to-yellow-900", border: "border-yellow-700 dark:border-yellow-800", shadow: "hover:shadow-[0_0_50px_rgba(59,130,246,0.4)]", isSpecial: true }
            ].map((tier) => (
              <div
                key={tier.id}
                className={`collectible-card group relative shrink-0 w-[280px] h-[400px] rounded-[2rem] p-3 snap-center cursor-pointer hover:-translate-y-6 transition-all duration-500 ${tier.shadow}`}
              >
                <div className={`absolute inset-0 rounded-[2rem] bg-gradient-to-br ${tier.color} ${tier.darkColor} border-2 ${tier.border} opacity-90 group-hover:opacity-100 transition-opacity`}></div>

                <div className="absolute inset-2 rounded-[1.5rem] border border-white/30 dark:border-white/10 bg-white/40 dark:bg-black/20 backdrop-blur-sm z-10 flex flex-col justify-between p-6 overflow-hidden">
                  <div className="holo-shine z-20"></div>

                  <div className="flex justify-between items-start z-30">
                    <span className={`font-mono text-xs tracking-widest font-bold ${tier.isSpecial ? 'text-zinc-600 dark:text-zinc-400' : 'text-black/60 dark:text-white/50'}`}>
                      Plano #{tier.id}
                    </span>
                    <div className="w-8 h-8 rounded-full border border-black/10 dark:border-white/40 flex items-center justify-center">
                      <div className={`w-3 h-3 rounded-full animate-pulse ${tier.isSpecial ? 'bg-blue-500' : 'bg-black dark:bg-white'}`}></div>
                    </div>
                  </div>

                  <div className="text-left z-30 flex-1 flex items-center justify-center py-4">
                    <p className={`font-sans text-sm font-light leading-relaxed ${tier.isSpecial ? 'text-black/90 dark:text-white/90' : 'text-black/80 dark:text-white/80'}`}>
                      {tier.desc}
                    </p>
                  </div>

                  <div className="flex justify-between items-end z-30 border-t border-black/10 dark:border-white/20 pt-4">
                    <h3 className={`font-serif text-2xl tracking-wide ${tier.isSpecial ? 'text-black dark:text-white' : 'text-black/90 dark:text-white'}`}>
                      {tier.name}
                    </h3>
                    <button className="w-10 h-10 rounded-full bg-black/5 dark:bg-white/20 hover:bg-black/10 dark:hover:bg-white/40 backdrop-blur-md flex items-center justify-center transition-colors text-black dark:text-white">
                      →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. TECNOLOGIA */}
        <section id="tecnologia" className="w-full max-w-6xl px-4 md:px-6 py-24 scroll-mt-20 bg-sky-100 dark:bg-[#050505]">
          <div className="p-6 md:p-16 rounded-[3rem] bg-white/50 dark:bg-white/5 border border-black/5 dark:border-white/10 backdrop-blur-xl shadow-2xl relative overflow-hidden">
            <div className="relative z-10 grid md:grid-cols-2 gap-10 items-center">
              <div>
                <h2 className="text-3xl md:text-5xl font-sans font-medium text-black dark:text-white mb-8">Os Melhores.<br /> Pelo Melhor Preço.</h2>
                <div className="grid grid-cols-2 gap-4">
                  {techData.map((item, i) => (
                    <button key={i} onClick={() => setActiveExp(i)} className={`p-5 rounded-3xl text-left transition-all border backdrop-blur-md ${activeExp === i ? "bg-blue-500/10 dark:bg-blue-500/20 border-blue-300 dark:border-blue-500/50 shadow-lg" : "bg-white/50 dark:bg-white/5 border-transparent hover:bg-white/80 dark:hover:bg-white/10"}`}>
                      <span className="text-2xl mb-2 block grayscale group-hover:grayscale-0">{item.icon}</span>
                      <span className={`text-xs font-mono tracking-tight ${activeExp === i ? "text-blue-700 dark:text-blue-400 font-bold" : "text-black/60 dark:text-white/50"}`}>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-[300px] md:h-[400px] rounded-[2rem] bg-white/60 dark:bg-black/30 border border-black/5 dark:border-white/10 shadow-inner flex items-center justify-center text-black/50 dark:text-white/30 text-xs font-mono p-6 text-center backdrop-blur-md">
                {techData[activeExp].imageText}
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="w-full border-t border-black/5 dark:border-white/10 py-16 px-6 flex flex-col items-center bg-sky-100 dark:bg-[#050505] relative z-20">
        <span className="font-bold font-serif tracking-[0.2em] text-2xl text-black dark:text-white mb-6">OUTRO NIVEL DIGITAL</span>
        <div className="flex gap-8 mb-8 text-xs font-mono uppercase tracking-widest text-black/60 dark:text-white/40">
          <a href="#" className="hover:text-blue-600 dark:hover:text-blue-500 transition-colors">Serviços</a>
          <a href="#" className="hover:text-blue-600 dark:hover:text-blue-500 transition-colors">Instagram</a>
          <a href="#" className="hover:text-blue-600 dark:hover:text-blue-500 transition-colors">Contato</a>
        </div>
        <p className="text-[10px] text-black/40 dark:text-white/20 text-center font-mono uppercase">
          © {new Date().getFullYear()} Outro Nivel.
        </p>
      </footer>
    </>
  );
}