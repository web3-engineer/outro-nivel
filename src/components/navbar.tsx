"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
    const [activeSection, setActiveSection] = useState("home");
    const [isDarkMode, setIsDarkMode] = useState(true);
    const pathname = usePathname();

    useEffect(() => {
        const root = window.document.documentElement;
        const isDark = localStorage.getItem("theme") === "dark" ||
            (!("theme" in localStorage) && window.matchMedia("(prefers-color-scheme: dark)").matches);

        setIsDarkMode(isDark);
        if (isDark) root.classList.add("dark");
        else root.classList.remove("dark");
    }, []);

    const toggleTheme = () => {
        const root = window.document.documentElement;
        if (isDarkMode) {
            root.classList.remove("dark");
            localStorage.setItem("theme", "light");
            setIsDarkMode(false);
        } else {
            root.classList.add("dark");
            localStorage.setItem("theme", "dark");
            setIsDarkMode(true);
        }
    };

    // Atualizado com os IDs das novas seções da página
    useEffect(() => {
        if (pathname !== "/") return;
        const handleScroll = () => {
            const sections = ["home", "ecossistema", "tiers", "tecnologia"];
            const scrollPosition = window.scrollY + 200;

            for (const section of sections) {
                const element = document.getElementById(section);
                if (element) {
                    const { offsetTop, offsetHeight } = element;
                    if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
                        setActiveSection(section);
                    }
                }
            }
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [pathname]);

    const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        if (pathname === "/") {
            e.preventDefault();
            const element = document.getElementById(id);
            if (element) {
                window.scrollTo({ top: element.offsetTop - 100, behavior: "smooth" });
            }
        }
    };

    return (
        <nav className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4">
            <div className="flex items-center gap-4 md:gap-8 px-6 py-3 rounded-full bg-white/60 dark:bg-zinc-900/50 backdrop-blur-2xl border border-white/40 dark:border-white/10 shadow-lg transition-all">

                {/* 🔹 LOGO TEXTUAL WEB3 */}
                <Link href="/" onClick={(e) => handleLinkClick(e, "home")} className="mr-2 transition-transform hover:scale-105">
                    <span className="font-serif font-bold text-xl tracking-[0.2em] text-black dark:text-white">
                        <img src="/outro-nivel-nav-logo.png" alt="Outro Nivel Logo" className="w-12 h-12 object-contain dark:brightness-0 dark:invert" />
                    </span>
                </Link>

                <div className="hidden md:flex items-center gap-8 text-[13px] font-medium font-sans">
                    <Link href="/#home" onClick={(e) => handleLinkClick(e, "home")}
                        className={`transition-all duration-300 ${pathname === "/" && activeSection === "home"
                            ? "text-blue-600 dark:text-blue-400 font-bold"
                            : "text-black/60 dark:text-white/50 hover:text-black dark:hover:text-white"
                            }`}>
                        O Outro Nivel
                    </Link>

                    {/* 🔹 DROPDOWN DOS CARTÕES / TIERS */}
                    <div className="relative group py-2">
                        <Link href="/#servicos" onClick={(e) => handleLinkClick(e, "servicos")}
                            className={`transition-all duration-300 ${pathname === "/" && activeSection === "servicos"
                                ? "text-blue-600 dark:text-blue-400 font-bold"
                                : "text-black/60 dark:text-white/50 hover:text-black dark:hover:text-white"
                                }`}>
                            Serviços
                        </Link>
                        <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                            <div className="flex flex-col w-48 p-2 rounded-2xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-white/50 dark:border-white/10 shadow-2xl">
                                <Link href="/#servicos" onClick={(e) => handleLinkClick(e, "servicos")} className="px-4 py-2.5 text-xs font-medium rounded-xl text-black/70 dark:text-white/60 hover:bg-black/5 dark:hover:bg-white/10 transition-colors flex justify-between">
                                    Lite
                                </Link>
                                <Link href="/#servicos" onClick={(e) => handleLinkClick(e, "servicos")} className="px-4 py-2.5 text-xs font-medium rounded-xl text-black/70 dark:text-white/60 hover:bg-black/5 dark:hover:bg-white/10 transition-colors flex justify-between">
                                    Plus
                                </Link>
                                <Link href="/#tiers" onClick={(e) => handleLinkClick(e, "tiers")} className="px-4 py-2.5 text-xs font-medium rounded-xl text-black/70 dark:text-white/60 hover:bg-black/5 dark:hover:bg-white/10 transition-colors flex justify-between">
                                    Premium
                                </Link>
                                <Link href="/#tiers" onClick={(e) => handleLinkClick(e, "tiers")} className="px-4 py-2.5 text-xs font-medium rounded-xl text-purple-600 dark:text-purple-400 hover:bg-black/5 dark:hover:bg-white/10 transition-colors flex justify-between">
                                    Gold
                                </Link>
                            </div>
                        </div>
                    </div>

                    <Link href="/#tecnologia" onClick={(e) => handleLinkClick(e, "tecnologia")}
                        className={`transition-all duration-300 ${pathname === "/" && activeSection === "tecnologia"
                            ? "text-blue-600 dark:text-blue-400 font-bold"
                            : "text-black/60 dark:text-white/50 hover:text-black dark:hover:text-white"
                            }`}>
                        Equipe
                    </Link>

                    <Link href="/whitepaper" className={`transition-all ${pathname === "/whitepaper" ? "text-blue-600 dark:text-blue-400 font-bold" : "text-black/60 dark:text-white/50 hover:text-black dark:hover:text-white"}`}>
                        Tecnologia
                    </Link>
                </div>

                <div className="flex items-center gap-3">
                    <button onClick={toggleTheme} className="p-2 text-black dark:text-white/70 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-all">
                        {isDarkMode ? "☀️" : "🌙"}
                    </button>

                    {/* 🔹 BOTÃO LAUNCH APP (Crypto style) */}
                    <button className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-full text-[12px] font-bold hover:scale-105 transition-all shadow-[0_0_15px_rgba(37,99,235,0.3)] hover:shadow-[0_0_25px_rgba(37,99,235,0.5)]">
                        Entrar
                    </button>
                </div>
            </div>
        </nav>
    );
}