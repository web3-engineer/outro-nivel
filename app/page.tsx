"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Navbar from "@/src/components/navbar";

// --- DADOS DO TEMA ---
const ecosystemCards = [
  { id: 1, icon: "💸", title: "Cashback Descentralizado", desc: "Receba recompensas instantâneas direto na sua carteira Web3 a cada compra." },
  { id: 2, icon: "📈", title: "Yield Passivo (Staking)", desc: "Seu cashback não fica parado. Faça staking do seu saldo e gere rendimentos automáticos." },
  { id: 3, icon: "🛍️", title: "Marketplace Web3", desc: "Utilize seus tokens em uma rede de parceiros globais com descontos exclusivos." },
  { id: 4, icon: "⚖️", title: "Governança DAO", desc: "Tenha poder de voto nas decisões do protocolo. A comunidade decide as parcerias." },
];

const techData = [
  { icon: "⚡", label: "Liquidez Imediata", imageText: "[Gráfico de Transações em Tempo Real]" },
  { icon: "🛡️", label: "Smart Contracts", imageText: "[Visualização de Contrato Auditado]" },
  { icon: "🔗", label: "Multi-Chain", imageText: "[Redes (Ethereum, Solana, Polygon)]" },
  { icon: "🪙", label: "Zero Taxas Ocultas", imageText: "[Comparativo de Taxas Web3]" }
];

export default function Home() {
  const [activeExp, setActiveExp] = useState(0);
  const [showPreloader, setShowPreloader] = useState(true);

  // Controle do Preloader
  useEffect(() => {
    const timer = setTimeout(() => setShowPreloader(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  // Interseção para revelar elementos ao scrollar
  useEffect(() => {
    if (showPreloader) return;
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
      <Navbar />

      {/* 🚀 PRELOADER */}
      {showPreloader && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#F2F4F7] dark:bg-[#050505] transition-opacity duration-1000">
          <div className="flex flex-col items-center animate-blur-reveal">
            {/* Logo do projeto Kaxis */}
            <div className="relative w-32 h-32 flex items-center justify-center">
              <img
                src="/kaxis-logo.png"
                alt="Kaxis Logo"
                className="w-full h-full object-contain dark:brightness-0 dark:invert"
              />
            </div>
            <p className="text-black/50 dark:text-white/50 text-[10px] mt-6 tracking-[0.4em] uppercase font-mono">
              Web3 Cashback Protocol
            </p>
          </div>
        </div>
      )}

      <main className={`flex flex-col items-center overflow-hidden transition-opacity duration-1000 bg-[#F2F4F7] dark:bg-[#050505] min-h-screen ${showPreloader ? 'opacity-0' : 'opacity-100'}`}>

        {/* 1. HERO SECTION */}
        <section id="home" className="relative w-full max-w-7xl px-4 md:px-12 pt-32 md:pt-48 pb-24 mx-auto flex flex-col md:flex-row items-center justify-between gap-16">

          <div className="flex flex-col items-start z-10 reveal-on-scroll flex-1 w-full text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-6 rounded-full bg-white/40 dark:bg-white/5 border border-black/5 dark:border-white/10 shadow-sm backdrop-blur-md">
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
              <span className="text-[10px] md:text-xs font-mono tracking-wide text-black/80 dark:text-white/80 uppercase">
                Protocolo Ativo na Mainnet
              </span>
            </div>

            <h1 className="text-5xl md:text-7xl lg:text-8xl font-sans font-medium tracking-tight mb-6 text-black dark:text-white leading-[1.05]">
              Cashback. <br />
              <span className="animate-crypto font-light italic">Reinventado.</span>
            </h1>

            <p className="text-black/60 dark:text-white/60 text-base md:text-lg max-w-md font-light leading-relaxed mb-8">
              O único clube de benefícios que converte seus gastos em rendimentos automáticos através da tecnologia blockchain.
            </p>

            <button className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-2xl text-sm font-medium transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)]">
              Conectar Carteira
            </button>
          </div>

          {/* 🃏 ANIMAÇÃO DE CARTAS (Com brilho adicionado) */}
          <div className="flex-1 flex justify-center items-center w-full reveal-on-scroll delay-100 min-h-[400px]">
            <div className="deck-wrapper cursor-pointer">
              {[
                { id: 1, icon: "💳", text: "CASHBACK" },
                { id: 2, icon: "🏷️", text: "DISCOUNT" },
                { id: 3, icon: "💎", text: "PREMIUM" },
                { id: 4, icon: "🤝", text: "AGENTS" },
                { id: 5, icon: "🎟️", text: "COUPONS" }
              ].map((card) => (
                <div
                  key={card.id}
                  className={`playing-card card-${card.id} group overflow-hidden border border-white/40 dark:border-white/10 bg-white/60 dark:bg-zinc-900/80 backdrop-blur-xl shadow-2xl flex flex-col items-center justify-center`}
                >
                  {/* ✨ Efeito de Brilho Holográfico (Shine) */}
                  <div className="absolute top-0 -left-full w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 dark:via-white/10 to-transparent -skew-x-20 group-hover:left-[200%] transition-all duration-1000 ease-in-out z-20 pointer-events-none"></div>

                  {card.id === 3 ? (
                    <div className="relative z-10 flex flex-col items-center">
                      <div className="w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center text-4xl mb-4 shadow-[0_0_20px_rgba(59,130,246,0.3)] border border-blue-400/30">{card.icon}</div>
                      <span className="font-mono text-lg font-bold tracking-widest text-black dark:text-white">{card.text}</span>
                    </div>
                  ) : (
                    <div className="relative z-10 flex flex-col items-center">
                      <div className="text-3xl mb-3 opacity-60 grayscale group-hover:grayscale-0 transition-all">{card.icon}</div>
                      <span className="font-mono text-xs tracking-widest text-black/50 dark:text-white/50">{card.text}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. ECOSSISTEMA */}
        <section id="ecossistema" className="w-full max-w-7xl px-4 md:px-6 py-24 mx-auto reveal-on-scroll">
          <div className="max-w-4xl mx-auto mb-16 text-center">
            <span className="text-blue-600 dark:text-blue-400 text-xs md:text-sm font-mono tracking-widest uppercase mb-3 block">Infraestrutura</span>
            <h2 className="text-3xl md:text-5xl font-sans font-medium text-black dark:text-white mb-6">Ecossistema Completo.</h2>
            <p className="text-black/60 dark:text-white/60 text-base md:text-lg max-w-2xl mx-auto font-light leading-relaxed">
              Diferente dos sistemas tradicionais de pontos que expiram, seu saldo aqui gera rendimentos contínuos e acesso a vantagens exclusivas.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {ecosystemCards.map((card) => (
              <div key={card.id} className="group relative flex flex-col p-8 rounded-[2rem] bg-white/50 dark:bg-white/5 border border-white/60 dark:border-white/10 backdrop-blur-xl shadow-lg hover:shadow-2xl hover:bg-white/80 dark:hover:bg-white/10 hover:-translate-y-2 transition-all duration-300 overflow-hidden">
                {/* Shine individual nos cards de ecossistema também */}
                <div className="absolute top-0 -left-full w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-20 group-hover:left-[200%] transition-all duration-[1.5s] ease-in-out pointer-events-none"></div>

                <div className="relative w-14 h-14 rounded-2xl bg-white dark:bg-black/20 flex items-center justify-center text-2xl mb-6 border border-black/5 dark:border-white/5 shadow-sm group-hover:scale-110 transition-transform duration-300">
                  <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <span className="relative z-10">{card.icon}</span>
                </div>
                <h3 className="text-xl font-sans font-medium text-black dark:text-white mb-3 leading-tight">{card.title}</h3>
                <p className="text-sm font-light text-black/60 dark:text-white/50 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. TIERS DE CARTÕES */}
        <section id="tiers" className="w-full max-w-7xl px-4 md:px-6 py-24 scroll-mt-20">
          <div className="max-w-4xl mx-auto mb-16 text-center reveal-on-scroll">
            <span className="text-purple-600 dark:text-purple-400 text-xs md:text-sm font-mono tracking-widest uppercase mb-3 block">NFT Access Cards</span>
            <h2 className="text-3xl md:text-5xl font-sans font-medium text-black dark:text-white mb-6">Coleção de Níveis.</h2>
          </div>

          <div className="flex gap-6 md:gap-10 overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-12 px-4 md:justify-center items-center reveal-on-scroll delay-100">
            {[
              { id: 1, name: "STANDARD", perc: "1.5%", color: "from-slate-200 to-slate-400", darkColor: "dark:from-slate-700 dark:to-slate-900", border: "border-slate-300 dark:border-slate-600", shadow: "hover:shadow-[0_0_40px_rgba(148,163,184,0.4)]" },
              { id: 2, name: "GOLD PASS", perc: "3.0%", color: "from-yellow-200 to-amber-500", darkColor: "dark:from-amber-600 dark:to-yellow-900", border: "border-yellow-400 dark:border-amber-500", shadow: "hover:shadow-[0_0_40px_rgba(245,158,11,0.5)]" },
              { id: 3, name: "PLATINUM", perc: "5.0%", color: "from-cyan-100 via-blue-300 to-cyan-400", darkColor: "dark:from-cyan-700 dark:via-blue-800 dark:to-cyan-900", border: "border-cyan-300 dark:border-cyan-500", shadow: "hover:shadow-[0_0_40px_rgba(6,182,212,0.5)]" },
              { id: 4, name: "OBSIDIAN", perc: "8.0%", color: "from-zinc-800 via-black to-zinc-900", darkColor: "dark:from-black dark:via-zinc-900 dark:to-black", border: "border-zinc-700 dark:border-zinc-800", shadow: "hover:shadow-[0_0_50px_rgba(168,85,247,0.4)]", isSpecial: true }
            ].map((tier) => (
              <div
                key={tier.id}
                className={`collectible-card group relative shrink-0 w-[280px] h-[400px] rounded-[2rem] p-3 snap-center cursor-pointer hover:-translate-y-6 transition-all duration-500 ${tier.shadow}`}
              >
                <div className={`absolute inset-0 rounded-[2rem] bg-gradient-to-br ${tier.color} ${tier.darkColor} border-2 ${tier.border} opacity-90 group-hover:opacity-100 transition-opacity`}></div>

                <div className="absolute inset-2 rounded-[1.5rem] border border-white/30 dark:border-white/10 bg-white/10 dark:bg-black/20 backdrop-blur-sm z-10 flex flex-col justify-between p-6 overflow-hidden">
                  <div className="holo-shine z-20"></div>

                  <div className="flex justify-between items-start z-30">
                    <span className={`font-mono text-xs tracking-widest font-bold ${tier.isSpecial ? 'text-zinc-400' : 'text-black/50 dark:text-white/50'}`}>
                      KAxis #{tier.id}
                    </span>
                    <div className="w-8 h-8 rounded-full border border-white/40 flex items-center justify-center">
                      <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                    </div>
                  </div>

                  <div className="text-center z-30">
                    <div className={`font-sans text-5xl md:text-6xl font-black tracking-tighter ${tier.isSpecial ? 'text-white' : 'text-black/80 dark:text-white'}`}>
                      {tier.perc}
                    </div>
                    <span className={`font-mono text-xs uppercase tracking-widest ${tier.isSpecial ? 'text-purple-400' : 'text-blue-600 dark:text-cyan-300'}`}>
                      Cashback Tier
                    </span>
                  </div>

                  <div className="flex justify-between items-end z-30">
                    <h3 className={`font-serif text-2xl tracking-wide ${tier.isSpecial ? 'text-white' : 'text-black/90 dark:text-white'}`}>
                      {tier.name}
                    </h3>
                    <button className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-md flex items-center justify-center transition-colors text-white">
                      →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. TECNOLOGIA */}
        <section id="tecnologia" className="w-full max-w-6xl px-4 md:px-6 py-24 scroll-mt-20">
          <div className="p-6 md:p-16 rounded-[3rem] bg-white/30 dark:bg-white/5 border border-white/50 dark:border-white/10 backdrop-blur-xl shadow-2xl relative overflow-hidden">
            <div className="relative z-10 grid md:grid-cols-2 gap-10 items-center">
              <div>
                <h2 className="text-3xl md:text-5xl font-sans font-medium text-black dark:text-white mb-8">Tecnologia <br /> Invisível.</h2>
                <div className="grid grid-cols-2 gap-4">
                  {techData.map((item, i) => (
                    <button key={i} onClick={() => setActiveExp(i)} className={`p-5 rounded-3xl text-left transition-all border backdrop-blur-md ${activeExp === i ? "bg-blue-50 dark:bg-blue-500/20 border-blue-200 dark:border-blue-500/50 shadow-lg" : "bg-white/50 dark:bg-white/5 border-transparent dark:border-white/5 hover:bg-white/80 dark:hover:bg-white/10"}`}>
                      <span className="text-2xl mb-2 block grayscale group-hover:grayscale-0">{item.icon}</span>
                      <span className={`text-xs font-mono tracking-tight ${activeExp === i ? "text-blue-900 dark:text-blue-100 font-bold" : "text-black/60 dark:text-white/50"}`}>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-[300px] md:h-[400px] rounded-[2rem] bg-white/50 dark:bg-black/30 border border-white/60 dark:border-white/10 shadow-inner flex items-center justify-center text-black/40 dark:text-white/30 text-xs font-mono p-6 text-center backdrop-blur-md">
                {techData[activeExp].imageText}
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="w-full border-t border-black/5 dark:border-white/10 py-16 px-6 flex flex-col items-center bg-[#F2F4F7] dark:bg-[#050505]">
        <span className="font-bold font-serif tracking-[0.2em] text-2xl text-black dark:text-white mb-6">KAXIS</span>
        <div className="flex gap-8 mb-8 text-xs font-mono uppercase tracking-widest text-black/50 dark:text-white/40">
          <a href="#" className="hover:text-blue-500 transition-colors">Whitepaper</a>
          <a href="#" className="hover:text-blue-500 transition-colors">Twitter</a>
          <a href="#" className="hover:text-blue-500 transition-colors">Discord</a>
        </div>
        <p className="text-[10px] text-black/30 dark:text-white/20 text-center font-mono uppercase">
          © {new Date().getFullYear()} Kaxis Protocol.
        </p>
      </footer>
    </>
  );
}