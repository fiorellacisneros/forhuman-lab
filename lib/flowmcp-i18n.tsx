"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Lang = "es" | "en";

const STORAGE_KEY = "flowmcp-lang";

type LangContextValue = { lang: Lang; setLang: (lang: Lang) => void };

const LangContext = createContext<LangContextValue>({ lang: "es", setLang: () => {} });

/**
 * Spanish is the server-rendered default so the first paint matches the HTML.
 * After mount we pick the saved choice, or the browser language (Spanish → es, anything else → en).
 */
export function FlowmcpLangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("es");

  useEffect(() => {
    const apply = (next: Lang) => setLangState(next);
    let next: Lang;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      next = saved === "es" || saved === "en" ? saved : navigator.language?.toLowerCase().startsWith("es") ? "es" : "en";
    } catch {
      next = navigator.language?.toLowerCase().startsWith("es") ? "es" : "en";
    }
    apply(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // storage can be blocked (private mode); the choice just won't persist
    }
  }, []);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useFlowmcpLang() {
  return useContext(LangContext);
}

/** Plain-text copy for the flowmcp window. Copy that embeds components (highlights, inline code) lives next to its JSX. */
export const COPY = {
  sections: {
    es: ["Inicio", "Problema", "Cómo funciona", "Conectores", "Seguridad", "Agencias"],
    en: ["Home", "Problem", "How it works", "Connectors", "Security", "Agencies"],
  },
  microFeatures: {
    es: ["JSON-first para agentes", "Diagnóstico incluido", "Bilingüe (ES/EN)", "Open source · MIT"],
    en: ["JSON-first for agents", "Diagnostics built in", "Bilingual (ES/EN)", "Open source · MIT"],
  },
  versions: {
    es: [
      { version: "0.2.0", date: "9 sep 2026", latest: true, summary: "Ahora también funciona en Windows (antes solo macOS y Linux)." },
      { version: "0.1.1", date: "4 sep 2026", latest: false, summary: "Correcciones internas: mejoras en los mensajes de ayuda y en cómo se publica cada nueva versión." },
      { version: "0.1.0", date: "3 sep 2026", latest: false, summary: "Primera versión pública: soporte para Claude Code, Claude Desktop, Cursor, ChatGPT y Codex, con mensajes en español e inglés." },
    ],
    en: [
      { version: "0.2.0", date: "Sep 9, 2026", latest: true, summary: "Now works on Windows too (previously macOS and Linux only)." },
      { version: "0.1.1", date: "Sep 4, 2026", latest: false, summary: "Internal fixes: better help messages and a cleaner release process." },
      { version: "0.1.0", date: "Sep 3, 2026", latest: false, summary: "First public release: support for Claude Code, Claude Desktop, Cursor, ChatGPT and Codex, with messages in Spanish and English." },
    ],
  },
  whatsNew: {
    es: { kicker: "Novedades", title: "Historial de versiones", npm: "Ver en npm" },
    en: { kicker: "What's new", title: "Version history", npm: "View on npm" },
  },
  hero: {
    es: {
      badge: "CLI de código abierto · MIT",
      subtitle: "flowmcp gestiona cada conexión por separado: agrega tantos clientes como necesites, sin mezclar tokens entre ellos.",
      github: "Ver en GitHub",
      npm: "Ver en npm",
    },
    en: {
      badge: "Open-source CLI · MIT",
      subtitle: "flowmcp manages each connection separately: add as many clients as you need, without mixing tokens between them.",
      github: "View on GitHub",
      npm: "View on npm",
    },
  },
  problem: {
    es: {
      kicker: "El problema",
      title: "Webflow solo te deja tener un cliente conectado a la vez",
      colDay: "Un día con 2 clientes",
      colWithout: "Sin flowmcp",
      colWith: "Con flowmcp",
      whyLabel: "¿Por qué pasa?",
      why: "Es una limitación del conector oficial: la documentación de Webflow indica que cada autorización da acceso a un solo workspace y que, para usar otro, hay que volver a autenticarse. flowmcp guarda una sesión por cliente para que no tengas que repetirlo.",
      story: [
        {
          time: "9:00",
          event: "Empiezas con el cliente A",
          without: "Inicias sesión en Webflow con la cuenta de A y autorizas el conector. Todo funciona.",
          with: "Conectas a A una sola vez con flowmcp connect. Queda guardado con su propio nombre: webflow-a.",
        },
        {
          time: "11:30",
          event: "Te escribe el cliente B",
          without: "Cierras la sesión de A (o quitas el conector) e inicias sesión con la cuenta de B. Hasta que lo haces, tu agente no puede tocar su sitio.",
          with: "Conectas a B una sola vez. Los dos quedan listos al mismo tiempo, cada uno con su sesión aparte.",
        },
        {
          time: "15:00",
          event: "Vuelve el cliente A",
          without: "Otra vez: cierras la sesión de B y vuelves a entrar con la cuenta de A. Y así con cada cambio, todos los días.",
          with: "Le dices a tu agente “Usa el conector webflow-a…”. No hay nada que cerrar ni reconectar.",
        },
      ],
    },
    en: {
      kicker: "The problem",
      title: "Webflow only lets you have one client connected at a time",
      colDay: "A day with 2 clients",
      colWithout: "Without flowmcp",
      colWith: "With flowmcp",
      whyLabel: "Why does this happen?",
      why: "It's a limit of the official connector: Webflow's documentation says each authorization gives access to a single workspace, and that to use another one you have to authenticate again. flowmcp keeps one session per client so you don't have to.",
      story: [
        {
          time: "9:00",
          event: "You start with client A",
          without: "You log in to Webflow with A's account and authorize the connector. Everything works.",
          with: "You connect A once with flowmcp connect. It's saved under its own name: webflow-a.",
        },
        {
          time: "11:30",
          event: "Client B writes to you",
          without: "You log out of A (or remove the connector) and log in with B's account. Until you do, your agent can't touch their site.",
          with: "You connect B once. Both are ready at the same time, each with its own separate session.",
        },
        {
          time: "15:00",
          event: "Client A is back",
          without: "Again: you log out of B and log back in with A's account. And so on at every switch, every day.",
          with: "You tell your agent “Use the webflow-a connector…”. Nothing to log out of or reconnect.",
        },
      ],
    },
  },
  setup: {
    es: {
      kicker: "Setup · 5 pasos",
      title: "Elige tu app de IA",
      subtitle: "Todas siguen los mismos cinco pasos: instalar, conectar tu proyecto, instalarlo en tu agente, revisar y probar. Elige la tuya y copia cada comando en orden.",
      tabs: "Elige tu app de IA",
      copy: "Copiar",
      copied: "Copiado ✓",
      copyAria: "Copiar comando",
      mcpLabel: "¿Qué es un MCP?",
      mcp: "Es un complemento para apps de IA. Una vez conectado flowmcp, tu agente puede leer y editar tu sitio de Webflow — sin que tu token pase por el chat.",
    },
    en: {
      kicker: "Setup · 5 steps",
      title: "Pick your AI app",
      subtitle: "Every app follows the same five steps: install, connect your project, install it in your agent, check and try it. Pick yours and copy each command in order.",
      tabs: "Pick your AI app",
      copy: "Copy",
      copied: "Copied ✓",
      copyAria: "Copy command",
      mcpLabel: "What's an MCP?",
      mcp: "It's an add-on for AI apps. Once flowmcp is connected, your agent can read and edit your Webflow site — without your token ever going through the chat.",
    },
  },
  connectors: {
    es: {
      kicker: "Cómo hablarle a tu agente",
      subtitle: "Al conectar un proyecto, flowmcp lo registra como webflow-<proyecto>. Si tienes varios sitios conectados, díselo a tu agente explícitamente para que no haya ambigüedad sobre a cuál se está conectando.",
      prompt: "Usa el conector webflow-acme y dame la lista de páginas.",
      note: "Así nunca hay riesgo de mezclar clientes, aunque tengas varios sitios de Webflow conectados al mismo agente.",
    },
    en: {
      kicker: "How to talk to your agent",
      subtitle: "When you connect a project, flowmcp registers it as webflow-<project>. If you have several sites connected, tell your agent explicitly so there's no ambiguity about which one it's using.",
      prompt: "Use the webflow-acme connector and give me the list of pages.",
      note: "That way there's no risk of mixing clients, even with several Webflow sites connected to the same agent.",
    },
  },
  security: {
    es: { kicker: "Seguridad", title: "El token nunca pasa por el agente" },
    en: { kicker: "Security", title: "The token never goes through the agent" },
  },
  agencies: {
    es: {
      kicker: "Para agencias y freelancers",
      subtitle: "Maneja tantos sitios de Webflow como necesites, de distintos clientes, sin mezclar credenciales entre ellos. flowmcp connect <proyecto> por cada cliente — sin límite de cuántos manejas.",
    },
    en: {
      kicker: "For agencies and freelancers",
      subtitle: "Manage as many Webflow sites as you need, for different clients, without mixing credentials between them. flowmcp connect <project> for each client — no limit on how many you handle.",
    },
  },
  promptImageAlt: {
    es: "Un agente de IA construyendo un componente de pricing en Ship Studio",
    en: "An AI agent building a pricing component in Ship Studio",
  },
  cta: {
    es: { title: "Instala flowmcp", github: "Ver en GitHub" },
    en: { title: "Install flowmcp", github: "View on GitHub" },
  },
  footer: {
    es: {
      projects: "Proyectos",
      social: "Social",
      contact: "Contacto",
      news: "Recibe novedades de nuestros próximos cursos, eventos, etc.",
      done: "¡Listo! Ya estás suscrito.",
      send: "Enviar",
      error: "Algo salió mal",
    },
    en: {
      projects: "Projects",
      social: "Social",
      contact: "Contact",
      news: "Get news about our upcoming courses, events and more.",
      done: "Done! You're subscribed.",
      send: "Send",
      error: "Something went wrong",
    },
  },
} as const;
