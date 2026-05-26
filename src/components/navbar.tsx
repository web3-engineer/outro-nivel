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

    useEffect(() => {
        if (pathname !== "/") return;
        const handleScroll = () => {
            const sections = ["home", "solucao", "planos", "tecnologia"];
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

    const navLinkClass = (section: string) =>
        `transition-all duration-300 ${pathname === "/" && activeSection === section
            ? "text-green-700 dark:text-green-400 font-bold"
            : "text-green-950/60 dark:text-green-100/50 hover:text-green-800 dark:hover:text-green-200"
        }`;

    return (
        <nav className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4">
            <div className="flex items-center gap-4 md:gap-8 px-6 py-3 rounded-full bg-white/70 dark:bg-green-950/60 backdrop-blur-2xl border border-green-200/60 dark:border-green-800/40 shadow-lg shadow-green-900/5 transition-all">

                {/* LOGO */}
                <Link href="/" onClick={(e) => handleLinkClick(e, "home")} className="mr-2 transition-transform hover:scale-105 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center text-white text-base font-bold shadow-md shadow-green-600/30">
                        🌱
                    </div>
                    <span className="font-bold text-sm tracking-tight text-green-900 dark:text-green-100 hidden md:block">
                        AgroIA
                    </span>
                </Link>

                <div className="hidden md:flex items-center gap-8 text-[13px] font-medium font-sans">
                    <Link href="/#home" onClick={(e) => handleLinkClick(e, "home")} className={navLinkClass("home")}>
                        Início
                    </Link>

                    <Link href="/#solucao" onClick={(e) => handleLinkClick(e, "solucao")} className={navLinkClass("solucao")}>
                        Solução
                    </Link>

                    <Link href="/#planos" onClick={(e) => handleLinkClick(e, "planos")} className={navLinkClass("planos")}>
                        Planos
                    </Link>

                    <Link href="/#tecnologia" onClick={(e) => handleLinkClick(e, "tecnologia")} className={navLinkClass("tecnologia")}>
                        Tecnologia
                    </Link>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={toggleTheme}
                        className="p-2 text-green-800 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/50 rounded-full transition-all"
                        aria-label="Alternar tema"
                    >
                        {isDarkMode ? "☀️" : "🌙"}
                    </button>

                    <button className="bg-green-700 hover:bg-green-600 text-white px-5 py-2.5 rounded-full text-[12px] font-bold hover:scale-105 transition-all shadow-[0_0_15px_rgba(22,163,74,0.3)] hover:shadow-[0_0_25px_rgba(22,163,74,0.5)]">
                        Começar
                    </button>
                </div>
            </div>
        </nav>
    );
}
