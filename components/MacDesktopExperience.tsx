"use client";

import { CSSProperties, FormEvent, ReactElement, ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useInView, useScroll, useTransform } from "framer-motion";
import { Tag } from "@/components/design-system/Tag";
import { PrincipalButton } from "@/components/design-system/PrincipalButton";
import { TextButton } from "@/components/design-system/TextButton";
import { Header } from "@/components/design-system/Header";
import { CardAprendizaje } from "@/components/design-system/CardAprendizaje";
import { CardPricing } from "@/components/design-system/CardPricing";
import { PromoCard } from "@/components/design-system/PromoCard";
import { Loader } from "@/components/design-system/Loader";
import { COPY, FlowmcpLangProvider, Lang, useFlowmcpLang } from "@/lib/flowmcp-i18n";

type AppId = "figma" | "webflow" | "flowmcp" | "finder" | "photos" | "notas" | "spotify" | null;
type HoverId = "figma" | "webflow" | "flowmcp" | "photos" | "finder" | "notas" | "spotify" | null;

type WhatsAppContact = { name: string; firstName: string; phone: string; photo: string };

const WHATSAPP_CONTACTS: WhatsAppContact[] = [
  { name: "Fio Cisneros", firstName: "Fio", phone: "51936098806", photo: "/forhuman-lab/fio-cisneros.jpg" },
  { name: "Dani Rosas", firstName: "Dani", phone: "51937845233", photo: "/forhuman-lab/mentor-1.jpg" },
];

function beginDrag(
  e: { clientX: number; clientY: number },
  origin: { x: number; y: number },
  setPos: (p: { x: number; y: number }) => void,
  onClick: () => void
) {
  const startX = e.clientX;
  const startY = e.clientY;
  const DRAG_THRESHOLD = 6;
  let moved = false;
  const onMove = (ev: MouseEvent) => {
    const dx = ev.clientX - startX;
    const dy = ev.clientY - startY;
    if (!moved && Math.abs(dx) < DRAG_THRESHOLD && Math.abs(dy) < DRAG_THRESHOLD) return;
    moved = true;
    setPos({ x: origin.x + dx, y: origin.y + dy });
  };
  const onUp = () => {
    window.removeEventListener("mousemove", onMove);
    window.removeEventListener("mouseup", onUp);
    if (!moved) onClick();
  };
  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);
}

const WEATHER_LABELS: Record<number, string> = {
  0: "Despejado",
  1: "Mayormente despejado",
  2: "Parcialmente nublado",
  3: "Nublado",
  45: "Neblina",
  48: "Neblina con escarcha",
  51: "Llovizna ligera",
  53: "Llovizna",
  55: "Llovizna intensa",
  56: "Llovizna helada",
  57: "Llovizna helada intensa",
  61: "Lluvia ligera",
  63: "Lluvia",
  65: "Lluvia intensa",
  66: "Lluvia helada",
  67: "Lluvia helada intensa",
  71: "Nieve ligera",
  73: "Nieve",
  75: "Nieve intensa",
  77: "Nieve granulada",
  80: "Chubascos ligeros",
  81: "Chubascos",
  82: "Chubascos intensos",
  95: "Tormenta",
  96: "Tormenta con granizo",
  99: "Tormenta con granizo intenso",
};

type WeatherInfo = { city: string; temp: number; max: number; min: number; code: number };

const FALLBACK_WEATHER: WeatherInfo = { city: "Lima", temp: 19, max: 25, min: 19, code: 3 };

function WeatherIcon({ code, size = 26 }: { code: number; size?: number }) {
  const group = code === 0 ? "sun" : [1, 2, 3, 45, 48].includes(code) ? "cloud" : "rain";

  if (group === "sun") {
    return (
      <svg width={size} height={size} viewBox="0 0 26 26" fill="none" style={{ marginTop: 2 }}>
        <circle cx="13" cy="13" r="5.5" stroke="rgba(247,247,247,0.85)" strokeWidth="1.4" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1={13 + Math.cos((deg * Math.PI) / 180) * 8.5}
            y1={13 + Math.sin((deg * Math.PI) / 180) * 8.5}
            x2={13 + Math.cos((deg * Math.PI) / 180) * 11}
            y2={13 + Math.sin((deg * Math.PI) / 180) * 11}
            stroke="rgba(247,247,247,0.85)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        ))}
      </svg>
    );
  }

  if (group === "rain") {
    return (
      <svg width={size} height="24" viewBox="0 0 26 24" fill="none" style={{ marginTop: 2 }}>
        <path
          d="M6.5 13.5C3.46 13.5 1 11.14 1 8.25C1 5.36 3.46 3 6.5 3C7.03 3 7.54 3.08 8.02 3.22C8.98 1.5 10.87 0.5 13 0.5C15.99 0.5 18.46 2.63 18.94 5.4C21.24 5.75 23 7.68 23 10C23 12.49 20.98 14.5 18.5 14.5H7C6.83 14.5 6.66 14.5 6.5 14.5"
          stroke="rgba(247,247,247,0.85)"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="8" y1="17.5" x2="6.5" y2="21.5" stroke="rgba(247,247,247,0.85)" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="13" y1="17.5" x2="11.5" y2="21.5" stroke="rgba(247,247,247,0.85)" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="18" y1="17.5" x2="16.5" y2="21.5" stroke="rgba(247,247,247,0.85)" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg width={size} height="18" viewBox="0 0 26 18" fill="none" style={{ marginTop: 2 }}>
      <path
        d="M6.5 13.5C3.46 13.5 1 11.14 1 8.25C1 5.36 3.46 3 6.5 3C7.03 3 7.54 3.08 8.02 3.22C8.98 1.5 10.87 0.5 13 0.5C15.99 0.5 18.46 2.63 18.94 5.4C21.24 5.75 23 7.68 23 10C23 12.49 20.98 14.5 18.5 14.5H7C6.83 14.5 6.66 14.5 6.5 14.5"
        stroke="rgba(247,247,247,0.85)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function easeInOutQuad(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function openMentorWhatsApp(phone: string, firstName: string) {
  const text = encodeURIComponent(`Hola ${firstName}, quiero información sobre los cursos`);
  window.open(`https://api.whatsapp.com/send/?phone=%2B51${phone}&text=${text}&type=phone_number&app_absent=0`, "_blank", "noopener,noreferrer");
}

function smoothScrollToId(id: string, duration = 500) {
  const target = document.getElementById(id);
  if (!target) return;
  const container = (target.closest(".shs-scroll") as HTMLElement | null) ?? document.scrollingElement;
  if (!container) return;

  const startY = container.scrollTop;
  const targetY = startY + target.getBoundingClientRect().top - container.getBoundingClientRect().top;
  const distance = targetY - startY;
  const startTime = performance.now();

  function step(now: number) {
    const t = Math.min((now - startTime) / duration, 1);
    container!.scrollTop = startY + distance * easeInOutQuad(t);
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const FIGMA_BENEFITS_LIVE = [
  "10 clases en vivo (24 horas)",
  "Acceso ilimitado al material y las clases",
  "Librería de componentes Figma incluida",
  "Certificado al completar el programa",
];
const FIGMA_BENEFITS_RECORDED = [
  "10 clases grabadas (24 horas)",
  "Acceso limitado al material y las clases",
  "Librería de componentes Figma incluida",
  "Certificado al completar el programa",
];
const WEBFLOW_BENEFITS_LIVE = [
  "12 clases en vivo (30 horas)",
  "Acceso al material y las clases",
  "Relume Pro 2 meses gratis",
  "Interacción en vivo con instructores y alumnos",
  "2 sesiones 1:1 para feedback y dudas (45min c/u)",
  "Retos semanales prácticos con feedback",
  "Ejercicios para practicar lo aprendido",
  "Certificado al completar el programa",
];
const WEBFLOW_BENEFITS_RECORDED = [
  "12 clases grabadas (30 horas)",
  "Acceso al material y las clases",
  "2 sesiones grupales para feedback y dudas (1 sesión por mes)",
  "Ejercicios para practicar lo aprendido",
  "Certificado al completar el programa",
];

const WEBFLOW_MODULES = [
  { number: "01", title: "Comprender el valor de Webflow", body: "Qué es Webflow y cómo utilizarlo para crear sitios web sin código. Aprenderás Client-First, naming conventions y organización profesional de proyectos." },
  { number: "02", title: "Identificar y construir layouts profesionales", body: "Usarás Flexbox y Grid para construir layouts responsivos y eficientes. Implementarás buenas prácticas en la maquetación." },
  { number: "03", title: "Gestionar contenido dinámico", body: "Crearás y gestionarás Collections, templates y contenido dinámico. Configurarás relaciones entre colecciones y estructuras escalables." },
  { number: "04", title: "Acelerar con herramientas profesionales", body: "Usarás Relume para construir 10x más rápido con componentes profesionales y workflows optimizados que mejoran tu productividad." },
  { number: "05", title: "Mejorar la experiencia del usuario", body: "Interacciones y animaciones para mejorar la experiencia. Scroll effects, micro-animaciones y transiciones que elevan tu diseño." },
  { number: "06", title: "Publicar y optimizar para resultados", body: "Optimizar y publicar tu sitio web en Webflow, asegurando un rendimiento óptimo, mejor posicionamiento SEO y resultados medibles." },
];

type MotivoIconKind = "layers" | "shield" | "link" | "globe" | "zap";

function MotivoIcon({ kind }: { kind: MotivoIconKind }) {
  const common = { width: 20, height: 20, viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const paths: Record<MotivoIconKind, ReactNode> = {
    layers: (
      <>
        <path d="M10 2 2 6l8 4 8-4-8-4Z" />
        <path d="M2 10l8 4 8-4" />
        <path d="M2 14l8 4 8-4" />
      </>
    ),
    shield: (
      <>
        <path d="M10 2 3 5v5c0 4.5 3 7.5 7 8 4-.5 7-3.5 7-8V5l-7-3Z" />
        <path d="M7 10l2 2 4-4" />
      </>
    ),
    link: (
      <>
        <path d="M8 12a4 4 0 0 0 5.66 0l2-2a4 4 0 1 0-5.66-5.66l-1 1" />
        <path d="M12 8a4 4 0 0 0-5.66 0l-2 2a4 4 0 1 0 5.66 5.66l1-1" />
      </>
    ),
    globe: (
      <>
        <circle cx="10" cy="10" r="8" />
        <path d="M2 10h16M10 2c2.5 2.2 2.5 13.8 0 16M10 2c-2.5 2.2-2.5 13.8 0 16" />
      </>
    ),
    zap: <path d="M11 2 4 12h5l-1 6 7-10h-5l1-6Z" strokeLinejoin="round" />,
  };
  return (
    <div style={{ width: 40, height: 40, borderRadius: 10, background: "var(--blue-light)", color: "var(--blue)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <svg {...common}>{paths[kind]}</svg>
    </div>
  );
}

const FIGMA_MOTIVOS: { title: string; body: string; icon: MotivoIconKind }[] = [
  { title: "Diseña sistemas, no solo pantallas", body: "Aprende a crear componentes y variables reutilizables: la base de cualquier proyecto real.", icon: "layers" },
  { title: "Sé alguien menos reemplazable", body: "La IA genera una pantalla en segundos, pero no estructura un sistema ni defiende una decisión de UX.", icon: "shield" },
  { title: "El puente entre diseño, código e IA", body: "Figma es el lenguaje común entre diseño, desarrollo e IA. Entrega archivos listos para producción.", icon: "link" },
];

const WEBFLOW_MOTIVOS: { title: string; body: string; icon: MotivoIconKind }[] = [
  { title: "Construye proyectos reales", body: "Crearás un sitio web profesional completo, de cero a publicado, que puedes usar en tu portfolio.", icon: "globe" },
  { title: "Sé alguien menos reemplazable", body: "La IA acelera el build, pero no reemplaza el criterio: entender al cliente y defender una decisión de diseño.", icon: "shield" },
  { title: "Acelera con IA, sin depender de ella", body: "Aprende a usar Figma, Relume e IA para construir más rápido — el mismo flujo que usamos con clientes reales.", icon: "zap" },
];

const FIGMA_PERKS = [
  { variant: "blue" as const, heading: "Comunidad forHuman", note: "*Acceso de por vida", body: "Únete a la comunidad privada de estudiantes y egresados de forHuman Studio, para compartir proyectos y resolver dudas.", icon: "/forhuman-lab/icon-figma.svg", iconKind: "color" as const },
  { variant: "light" as const, heading: "Relume Pro — 2 meses gratis", note: "*Durante el curso", body: "Acceso completo a la librería de componentes profesionales. Webflow + Figma integrados. Construye 10x más rápido con componentes pre-diseñados y workflows optimizados.", icon: "/forhuman-lab/icon-relume.png", iconKind: "color" as const },
  { variant: "yellow" as const, heading: "Merch oficial", note: "*Válido para Perú", body: "Participa de las actividades que tendremos presenciales y llévate merch oficial de superHuman School.", icon: "/forhuman-lab/logo-superhuman.svg", iconKind: "mask" as const },
];

const FIGMA_FAQ = [
  {
    q: "¿Necesito saber diseño?",
    a: "No. Figma Camp es un curso de nivel básico, pensado para personas que están empezando. No necesitas experiencia previa en diseño para llevar el curso con éxito.",
  },
  {
    q: "¿Necesito saber código?",
    a: "Tampoco. Figma es una herramienta 100% visual — no vas a escribir una sola línea de código. Trabajarás con auto layout, componentes y variables para armar interfaces reales.",
  },
  { q: "¿Las clases quedan grabadas?", a: "Sí. Todas las clases se graban y se suben al día siguiente para que puedas verlas con calma o ponerte al día si no pudiste asistir en vivo." },
  {
    q: "¿Cómo funciona la modalidad On-Demand?",
    a: "Las clases principales se dictan en vivo martes y jueves de 7 a 9pm Perú y se graban. Como estudiante On-Demand recibirás las grabaciones al día siguiente. Además tendrás acceso a 2 sesiones grupales en vivo al mes para resolver dudas junto a otros estudiantes On-Demand.",
  },
  { q: "¿Cómo funcionan los retos semanales?", a: "Cada semana tendrás un reto práctico donde aplicarás lo aprendido en clase. Estos retos te ayudan a consolidar el conocimiento y avanzar paso a paso en tu proyecto final." },
  { q: "¿Qué necesito técnicamente?", a: "• Laptop\n• Conexión a internet estable\n• Ganas de construir" },
  {
    q: "¿Se puede pagar en 2 cuotas?",
    a: "Sí. Ofrecemos pago en 2 partes: 50% al momento de inscribirte y 50% antes de que inicien las clases.",
  },
];

const WEBFLOW_PERKS = [
  { variant: "blue" as const, heading: "Figma Educator", note: "*Solo proyectos personales", body: "Accede gratis al plan Professional de Figma como participante del camp.", icon: "/forhuman-lab/icon-figma.svg", iconKind: "color" as const },
  { variant: "light" as const, heading: "Relume Pro — 2 meses gratis", note: "*Durante el curso", body: "Acceso completo a la librería de componentes profesionales. Webflow + Figma integrados. Construye 10x más rápido con componentes pre-diseñados y workflows optimizados.", icon: "/forhuman-lab/icon-relume.png", iconKind: "color" as const },
  { variant: "yellow" as const, heading: "Merch oficial", note: "*Válido para Perú", body: "Participa de las actividades que tendremos presenciales y llévate merch oficial.", icon: "/forhuman-lab/icon-webflow-mark.svg", iconKind: "mask" as const },
];

const WEBFLOW_FAQ = [
  {
    q: "¿Necesito saber código?",
    a: "No. Webflow Camp es un curso de nivel básico, pensado para personas que están empezando. No necesitas conocimientos previos de programación para llevar el curso con éxito.",
  },
  {
    q: "¿Necesito saber diseño?",
    a: "Tampoco. Durante el curso trabajaremos con un diseño en Figma que usaremos en clase para desarrollarlo paso a paso en Webflow. Además, para el proyecto final podrás usar una herramienta con IA que te ayudará a generar un diseño base, llevarlo a Figma y luego desarrollarlo en Webflow.",
  },
  { q: "¿Las clases quedan grabadas?", a: "Sí. Todas las clases se graban y se suben al día siguiente para que puedas verlas con calma o ponerte al día si no pudiste asistir en vivo." },
  {
    q: "¿Cómo funciona la modalidad On-Demand?",
    a: "Las clases principales se dictan en vivo martes y jueves de 7 a 9pm Perú y se graban. Como estudiante On-Demand recibirás las grabaciones al día siguiente. Además tendrás acceso a 2 sesiones grupales en vivo al mes para resolver dudas junto a otros estudiantes On-Demand.",
  },
  { q: "¿Cómo funcionan los retos semanales?", a: "Cada semana tendrás un reto práctico donde aplicarás lo aprendido en clase. Estos retos te ayudan a consolidar el conocimiento y avanzar paso a paso en tu proyecto final." },
  { q: "¿Qué necesito técnicamente?", a: "• Laptop\n• Conexión a internet estable\n• Ganas de construir" },
  {
    q: "¿Se puede pagar en 2 cuotas?",
    a: "Sí. Ofrecemos pago en 2 partes: 50% al momento de inscribirte y 50% antes de que inicien las clases.",
  },
];

const REAL_PHOTOS = ["/forhuman-lab/mentor-1.jpg", "/forhuman-lab/mentor-2.jpg", "/forhuman-lab/fio-cisneros.jpg"];
const MASCOTAS_PHOTOS = [
  "/forhuman-lab/pet-1.jpg",
  "/forhuman-lab/pet-2.jpg",
  "/forhuman-lab/pet-3.jpg",
  "/forhuman-lab/pet-4.jpg",
  "/forhuman-lab/pet-5.jpg",
  "/forhuman-lab/pet-6.jpg",
];
const FAVORITOS_PHOTOS = [
  "/forhuman-lab/team-12.jpg",
  "/forhuman-lab/team-11.jpg",
  "/forhuman-lab/team-9.jpg",
  "/forhuman-lab/team-13.jpg",
  "/forhuman-lab/team-7.jpg",
  "/forhuman-lab/team-14.jpg",
];
const RECIENTES_PHOTOS = [
  "/forhuman-lab/team-8.jpg",
  "/forhuman-lab/team-2.jpg",
  "/forhuman-lab/team-4.jpg",
  "/forhuman-lab/team-6.jpg",
  "/forhuman-lab/team-10.jpg",
  "/forhuman-lab/team-15.jpg",
];

function PhotoSlot({ index, photos = REAL_PHOTOS }: { index: number; photos?: string[] }) {
  const src = photos[index % photos.length];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt="Foto"
      loading="lazy"
      style={{ width: "100%", aspectRatio: "1 / 1", borderRadius: 10, objectFit: "cover", display: "block" }}
    />
  );
}

function TrafficLights({ onClose, hovered, onHoverChange }: { onClose: () => void; hovered: boolean; onHoverChange: (v: boolean) => void }) {
  const dot = (bg: string, glyph: ReactNode, onClick?: () => void) => (
    <div
      onClick={onClick}
      style={{
        width: 16,
        height: 16,
        borderRadius: "50%",
        background: bg,
        boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.45)",
        cursor: onClick ? "pointer" : undefined,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {hovered && glyph}
    </div>
  );
  return (
    <div style={{ display: "flex", gap: 8 }} onMouseEnter={() => onHoverChange(true)} onMouseLeave={() => onHoverChange(false)}>
      {dot("#FF5C60", <div style={{ width: 11, height: 11, background: "url(/forhuman-lab/icon-traffic-close.svg) center / contain no-repeat" }} />, onClose)}
      {dot("#FAC800", <div style={{ width: 11, height: 2, background: "url(/forhuman-lab/icon-traffic-minimize.svg) center / contain no-repeat" }} />)}
      {dot("#35C759", <div style={{ width: 11, height: 11, background: "url(/forhuman-lab/icon-traffic-maximize.svg) center / contain no-repeat" }} />)}
    </div>
  );
}

function WindowChrome({
  title,
  bg = "var(--white)",
  onClose,
  closing = false,
  sidebar,
  sidebarOpen,
  onToggleSidebar,
  inset = { top: "5%", left: "7%", right: "7%", bottom: "5%" },
  titleBarVariant = "dark",
  titleBarAction,
  fullscreen = false,
  floatingAction,
  children,
}: {
  title: string;
  bg?: string;
  onClose: () => void;
  closing?: boolean;
  sidebar?: ReactNode;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  inset?: { top?: string; left: string; right: string; bottom?: string };
  titleBarVariant?: "dark" | "light";
  titleBarAction?: ReactNode;
  /** Fills the screen below the menu bar. */
  fullscreen?: boolean;
  floatingAction?: ReactNode;
  children: ReactNode;
}) {
  const titleColor = titleBarVariant === "light" ? "#0D0D0D" : "#F7F7F7";
  const fitHeight = !inset.bottom;
  if (fullscreen) inset = { top: "28px", left: "0px", right: "0px", bottom: "0px" };
  const [trafficHover, setTrafficHover] = useState(false);
  const [contentFade, setContentFade] = useState(1);
  const [prevSidebarOpen, setPrevSidebarOpen] = useState(sidebarOpen);
  if (sidebarOpen !== prevSidebarOpen) {
    setPrevSidebarOpen(sidebarOpen);
    setContentFade(0.4);
  }
  useEffect(() => {
    if (contentFade === 1) return;
    const t = setTimeout(() => setContentFade(1), 20);
    return () => clearTimeout(t);
  }, [contentFade]);
  const appWindow = (
    <div
      className={`shs-app-window${closing ? " shs-app-window-closing" : ""}`}
      style={{
        position: fitHeight ? "relative" : "absolute",
        top: fitHeight ? undefined : inset.top,
        left: fitHeight ? undefined : inset.left,
        right: fitHeight ? undefined : inset.right,
        bottom: fitHeight ? undefined : inset.bottom,
        width: fitHeight ? "100%" : undefined,
        maxHeight: fitHeight ? "100%" : undefined,
        background: bg,
        borderRadius: fullscreen ? 0 : 14,
        overflow: "hidden",
        boxShadow: fullscreen ? "none" : "0 30px 80px rgba(0,0,0,0.55)",
        display: "flex",
        flexDirection: "column",
        transition: "top 0.3s var(--ease-out), left 0.3s var(--ease-out), right 0.3s var(--ease-out), bottom 0.3s var(--ease-out), border-radius 0.3s var(--ease-out)",
      }}
      onClick={(e) => e.stopPropagation()}
    >
        <div
          style={{
            height: 32,
            background:
              titleBarVariant === "light"
                ? "rgba(128,128,128,0.55)"
                : "linear-gradient(rgba(30,30,30,0.55),rgba(30,30,30,0.55)),#1E1E1E",
            backdropFilter: titleBarVariant === "light" ? "blur(80px)" : "blur(5px)",
            display: "flex",
            alignItems: "center",
            padding: "0 14px",
            position: "relative",
            flexShrink: 0,
            boxShadow: "inset 0 0 0 0.67px rgba(255,255,255,0.1)",
          }}
        >
          <TrafficLights onClose={onClose} hovered={trafficHover} onHoverChange={setTrafficHover} />
          {onToggleSidebar && (
            <div
              onClick={onToggleSidebar}
              style={{
                width: 26,
                height: 24,
                marginLeft: 14,
                borderRadius: 6,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  width: 19,
                  height: 15,
                  backgroundColor: titleColor,
                  WebkitMaskImage: "url(/forhuman-lab/icon-sidebar-toggle.svg)",
                  maskImage: "url(/forhuman-lab/icon-sidebar-toggle.svg)",
                  WebkitMaskSize: "contain",
                  maskSize: "contain",
                  WebkitMaskRepeat: "no-repeat",
                  maskRepeat: "no-repeat",
                  WebkitMaskPosition: "center",
                  maskPosition: "center",
                }}
              />
            </div>
          )}
          <span
            style={{
              position: "absolute",
              left: "50%",
              transform: "translateX(-50%)",
              font: "500 13px/1 'Work Sans',sans-serif",
              color: titleColor,
              whiteSpace: "nowrap",
            }}
          >
            {title}
          </span>
          {titleBarAction && <div style={{ marginLeft: "auto", position: "relative", zIndex: 1 }}>{titleBarAction}</div>}
        </div>
        <div style={{ display: "flex", flex: 1, overflow: "hidden", position: "relative" }}>
          {sidebar}
          <div
            className="shs-scroll"
            style={{
              overflowY: "auto",
              flex: 1,
              background: bg,
              opacity: contentFade,
              transition: "opacity 0.3s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            {children}
          </div>
          {floatingAction && (
            <div style={{ position: "absolute", right: 20, bottom: 20, zIndex: 50 }}>{floatingAction}</div>
          )}
        </div>
      </div>
  );

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 100,
        background: "rgba(0,0,0,0.3)",
        opacity: closing ? 0 : 1,
        transition: closing ? "opacity 0.22s ease" : undefined,
        pointerEvents: closing ? "none" : undefined,
      }}
      onClick={onClose}
    >
      {fitHeight ? (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: inset.left,
            right: inset.right,
            transform: "translateY(-50%)",
            maxHeight: "80%",
            display: "flex",
          }}
        >
          {appWindow}
        </div>
      ) : (
        appWindow
      )}
    </div>
  );
}

const FINDER_SECTIONS = [
  { id: "nosotras", label: "Nosotras" },
  { id: "cifras", label: "Cifras" },
  { id: "mentores", label: "Mentores" },
];

const FIGMA_SECTIONS = [
  { id: "figma-inicio", label: "Inicio" },
  { id: "figma-programa", label: "Programa" },
  { id: "figma-motivos", label: "Motivos" },
  { id: "figma-bono", label: "Regalos" },
  { id: "figma-precios", label: "Precios" },
  { id: "figma-mentores", label: "Mentoras" },
  { id: "figma-faq", label: "Preguntas" },
];

const WEBFLOW_SECTIONS = [
  { id: "webflow-inicio", label: "Inicio" },
  { id: "webflow-programa", label: "Programa" },
  { id: "webflow-motivos", label: "Motivos" },
  { id: "webflow-bono", label: "Regalos" },
  { id: "webflow-testimonios", label: "Testimonios" },
  { id: "webflow-precios", label: "Precios" },
  { id: "webflow-mentores", label: "Mentoras" },
  { id: "webflow-faq", label: "Preguntas" },
];

const FLOWMCP_SECTION_IDS = ["flowmcp-inicio", "flowmcp-problema", "flowmcp-como-funciona", "flowmcp-hablar-agente", "flowmcp-seguridad", "flowmcp-agencias"];

function flowmcpSections(lang: Lang) {
  return FLOWMCP_SECTION_IDS.map((id, i) => ({ id, label: COPY.sections[lang][i] }));
}

const WEBFLOW_TESTIMONIALS = [
  {
    quote: "Disfruté mucho las energías de quienes dictaron las clases, y los espacios 1:1 para resolver dudas de nuestros proyectos.",
    date: "28 may 2026",
  },
  {
    quote: "Un programa muy bueno para cualquier nivel de experiencia en Webflow. Dani y Fio son accesibles y orientadas a las buenas prácticas.",
    date: "29 may 2026",
  },
  {
    quote: "Excelente curso, siembra muy buenas bases para trabajar con Webflow.",
    date: "29 may 2026",
  },
  {
    quote: "Aparte de las clases, la retroalimentación con los invitados fue lo que más disfruté. Es muy bueno para iniciar en Webflow.",
    date: "29 may 2026",
  },
  {
    quote: "Lo que más disfruté fue poder construir un proyecto propio por mí misma.",
    date: "29 may 2026",
  },
  {
    quote: "Sin duda la interacción con las tutoras — muy buena onda y con mucha paciencia.",
    date: "3 jun 2026",
  },
];

const FOTOS_SECTIONS = [
  { id: "favoritos", label: "Favoritos", icon: "/forhuman-lab/icon-favoritos.svg" },
  { id: "mascotas", label: "Mascotas", icon: "/forhuman-lab/icon-mascotas.svg" },
  { id: "recientes", label: "Reciente", icon: "/forhuman-lab/icon-reciente.svg" },
];

function AppSidebar({
  label = "Secciones",
  sections,
  active,
  onSelect,
  open,
}: {
  label?: string;
  sections: { id: string; label: string; icon?: string }[];
  active: string;
  onSelect: (id: string) => void;
  open: boolean;
}) {
  return (
    <div
      style={{
        width: open ? 190 : 0,
        flexShrink: 0,
        background: "#E6E6E6",
        borderRight: open ? "1px solid rgba(13,13,13,0.08)" : "none",
        overflow: "hidden",
        transition: "width 0.24s cubic-bezier(0.22, 1, 0.36, 1)",
        boxSizing: "border-box",
      }}
    >
      <div style={{ width: 190, padding: "20px 10px", boxSizing: "border-box" }}>
        <div style={{ font: "600 11px/1 'Inconsolata',monospace", letterSpacing: "0.12em", color: "#6B6B6B", textTransform: "uppercase", padding: "0 10px", marginBottom: 10 }}>
          {label}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {sections.map((s) => {
            const isActive = active === s.id;
            return (
              <div
                key={s.id}
                onClick={() => onSelect(s.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 9,
                  padding: "8px 10px",
                  borderRadius: 7,
                  background: isActive ? "#F2F2F2" : "transparent",
                  boxShadow: isActive ? "0 0 0 1px rgba(13,13,13,0.06)" : "none",
                  transition: "background 0.22s ease, box-shadow 0.22s ease",
                  cursor: "pointer",
                }}
              >
                <div
                  style={{
                    width: 14,
                    height: 14,
                    flexShrink: 0,
                    backgroundColor: "#0078F0",
                    WebkitMaskImage: `url(${s.icon ?? "/forhuman-lab/icon-doc.svg"})`,
                    maskImage: `url(${s.icon ?? "/forhuman-lab/icon-doc.svg"})`,
                    WebkitMaskSize: "contain",
                    maskSize: "contain",
                    WebkitMaskRepeat: "no-repeat",
                    maskRepeat: "no-repeat",
                    WebkitMaskPosition: "center",
                    maskPosition: "center",
                  }}
                />
                <span style={{ font: "400 13px/1.2 'Work Sans',sans-serif", color: "#0D0D0D" }}>{s.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MobileScreen({
  title,
  bg,
  onClose,
  closing = false,
  floatingAction,
  titleBarAction,
  children,
}: {
  title: string;
  bg: string;
  onClose: () => void;
  closing?: boolean;
  titleBarAction?: ReactNode;
  floatingAction?: ReactNode;
  children: ReactNode;
}) {
  const [trafficHover, setTrafficHover] = useState(false);
  return (
    <div
      className={`shs-app-window${closing ? " shs-app-window-closing" : ""}`}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 60,
        background: bg,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          height: "calc(env(safe-area-inset-top, 0px) + 32px)",
          background: "linear-gradient(rgba(30,30,30,0.55),rgba(30,30,30,0.55)),#1E1E1E",
          display: "flex",
          alignItems: "flex-end",
          padding: "0 14px 8px",
          position: "relative",
          zIndex: 5,
          flexShrink: 0,
          boxShadow: "inset 0 0 0 0.67px rgba(255,255,255,0.1)",
        }}
      >
        <TrafficLights onClose={onClose} hovered={trafficHover} onHoverChange={setTrafficHover} />
        <span
          style={{
            position: "absolute",
            left: "50%",
            bottom: 8,
            transform: "translateX(-50%)",
            font: "500 13px/1 'Work Sans',sans-serif",
            color: "#F7F7F7",
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </span>
        {titleBarAction && <div style={{ marginLeft: "auto", position: "relative", zIndex: 1 }}>{titleBarAction}</div>}
      </div>
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <div className="shs-scroll" style={{ height: "100%", overflowY: "auto", background: bg, WebkitOverflowScrolling: "touch" }}>
          {children}
        </div>
        {floatingAction && (
          <div style={{ position: "absolute", right: 20, bottom: 20, zIndex: 50 }}>{floatingAction}</div>
        )}
      </div>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Loader size={30} />
    </div>
  );
}

function FaqAccordion({ items }: { items: { q: string; a: ReactNode }[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1, minWidth: 320 }}>
      {items.map((item, i) => {
        const isOpen = openIndex === i;
        return (
          <div
            key={i}
            style={{
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.16)",
              padding: "20px 24px",
              cursor: "pointer",
            }}
            onClick={() => setOpenIndex(isOpen ? null : i)}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
              <span style={{ font: "500 18px/1.3 'Work Sans',sans-serif", color: "var(--white)" }}>{item.q}</span>
              <span
                style={{
                  font: "400 22px/1 'Work Sans',sans-serif",
                  color: "var(--white)",
                  transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                  transition: "transform 0.2s ease",
                  flexShrink: 0,
                }}
              >
                +
              </span>
            </div>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.33, 1, 0.68, 1] }}
                  style={{ overflow: "hidden" }}
                >
                  <p style={{ font: "300 15px/1.5 'Work Sans',sans-serif", color: "rgba(255,255,255,0.75)", margin: "16px 0 0", whiteSpace: "pre-line" }}>
                    {item.a}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

function Reveal({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: CSSProperties;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay, ease: [0.33, 1, 0.68, 1] }}
      style={style}
    >
      {children}
    </motion.div>
  );
}

function RevealGroup({
  children,
  style,
  className,
  itemStyle,
  staggerDelay = 0.08,
}: {
  children: ReactNode[];
  style?: CSSProperties;
  className?: string;
  itemStyle?: CSSProperties;
  staggerDelay?: number;
}) {
  return (
    <div style={style} className={className}>
      {children.map((child, i) => (
        <Reveal key={i} delay={i * staggerDelay} style={itemStyle}>
          {child}
        </Reveal>
      ))}
    </div>
  );
}

function Marquee({ items, prefix }: { items: ReactNode[]; prefix?: string }) {
  // A short list (e.g. 5 agent names) doesn't fill wide screens on its own —
  // repeat it enough times first, then duplicate that whole run once, so
  // translating exactly -50% always loops seamlessly with no gap, regardless
  // of how few items were passed in.
  const repeat = Math.max(1, Math.ceil(24 / items.length));
  const half = Array.from({ length: repeat }, () => items).flat();
  const track = [...half, ...half];
  return (
    <div className="shs-marquee-wrap" style={{ width: "100%", overflow: "hidden", background: "var(--black)" }}>
      <div
        className="shs-marquee-track"
        style={{
          display: "flex",
          width: "max-content",
          padding: "9px 0",
          animation: `shs-marquee ${track.length * 1.6}s linear infinite`,
        }}
      >
        {track.map((item, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, paddingRight: 20, flexShrink: 0 }}>
            <span
              style={{
                font: "600 13px/1 'Inconsolata',monospace",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: "var(--white)",
                whiteSpace: "nowrap",
              }}
            >
              {prefix}
              {item}
            </span>
            <span style={{ color: "var(--yellow)", fontSize: 12 }}>✦</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MomentumCard({ children, style, onClick }: { children: ReactNode; style?: CSSProperties; onClick?: () => void }) {
  const [hover, setHover] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  return (
    <motion.div
      style={{ cursor: onClick ? "pointer" : "default", ...style }}
      onMouseEnter={() => setHover(true)}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        setOffset({ x: relX * 14, y: relY * 14 });
      }}
      onMouseLeave={() => {
        setHover(false);
        setOffset({ x: 0, y: 0 });
      }}
      onClick={onClick}
      animate={{ x: offset.x, y: offset.y - (hover ? 6 : 0) }}
      transition={{ type: "spring", stiffness: 200, damping: 18 }}
    >
      {children}
    </motion.div>
  );
}

type PerkItem = {
  variant: "yellow" | "dark" | "blue" | "light";
  heading: string;
  note: string;
  body: string;
  icon: string;
  iconKind: "color" | "mask";
};

function PerkIcon({ item, size }: { item: PerkItem; size: string }) {
  return item.iconKind === "mask" ? (
    <div
      style={{
        width: size,
        height: `calc(${size} * 0.63)`,
        backgroundColor: item.variant === "yellow" || item.variant === "light" ? "var(--black)" : "var(--white)",
        WebkitMaskImage: `url(${item.icon})`,
        maskImage: `url(${item.icon})`,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      }}
    />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={item.icon} alt="" style={{ width: size, height: size, objectFit: "contain" }} />
  );
}

function DescubreButton({ onClick, style }: { onClick: () => void; style?: CSSProperties }) {
  return (
    <button
      onClick={onClick}
      className="shs-perk-btn"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "14px 28px",
        borderRadius: "var(--radius-full)",
        border: "none",
        background: "var(--yellow)",
        color: "var(--black)",
        font: "500 18px/1 'Work Sans',sans-serif",
        cursor: "pointer",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 12a9 9 0 0 1 15.3-6.4L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-15.3 6.4L3 16" />
        <path d="M3 21v-5h5" />
      </svg>
      Descubre
    </button>
  );
}

function StackedPerks({ items }: { items: PerkItem[] }) {
  const [order, setOrder] = useState(items.map((_, i) => i));
  const next = () => setOrder((o) => [...o.slice(1), o[0]]);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 48 }}>
      <div style={{ position: "relative", width: "clamp(280px, 82vw, 410px)" }}>
        <div style={{ position: "relative", width: "clamp(280px, 82vw, 410px)", height: "clamp(400px, 100vw, 500px)" }}>
          {items.map((item, i) => {
            const pos = order.indexOf(i);
            const tilt = pos % 2 === 0 ? -4 - pos * 3 : 4 + pos * 3;
            const xOffset = pos % 2 === 0 ? -pos * 10 : pos * 10;
            return (
              <motion.div
                key={item.heading}
                animate={{ x: xOffset, y: pos * 16, scale: 1 - pos * 0.05, rotate: tilt, zIndex: items.length - pos }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
                style={{ position: "absolute", inset: 0, pointerEvents: pos === 0 ? "auto" : "none" }}
              >
                <PromoCard
                  variant={item.variant}
                  heading={item.heading}
                  note={item.note}
                  body={item.body}
                  linkText=""
                  iconPosition="top"
                  style={{ width: "clamp(280px, 82vw, 410px)", height: "clamp(400px, 100vw, 500px)" }}
                  icon={<PerkIcon item={item} size="clamp(48px, 14vw, 80px)" />}
                />
              </motion.div>
            );
          })}
        </div>
        <DescubreButton onClick={next} style={{ position: "absolute", left: "50%", bottom: 0, zIndex: 999, transform: "translate(-50%, 50%)" }} />
      </div>
    </div>
  );
}

const TESTIMONIAL_DOT_COLORS = ["var(--yellow)", "#4ADE80", "#38BDF8", "var(--blue)"];

function TestimonialsSection({ items }: { items: { quote: string; date: string }[] }) {
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [minHeight, setMinHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    const container = pinRef.current?.closest(".shs-scroll") as HTMLElement | null;
    if (container) setMinHeight(container.clientHeight);
  }, []);

  useEffect(() => {
    if (minHeight === undefined) return;
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    import("gsap").then(({ gsap }) => {
      import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
        if (cancelled || !pinRef.current || !trackRef.current) return;
        gsap.registerPlugin(ScrollTrigger);
        const scroller = pinRef.current.closest(".shs-scroll") as HTMLElement | null;

        ctx = gsap.context(() => {
          const track = trackRef.current!;
          const getDistance = () => Math.max(0, track.scrollWidth - pinRef.current!.clientWidth);
          gsap.to(track, {
            x: () => -getDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: pinRef.current!,
              scroller: scroller ?? undefined,
              start: "top top",
              end: () => "+=" + getDistance(),
              scrub: true,
              pin: true,
              pinType: "transform",
              invalidateOnRefresh: true,
            },
          });
        });
        ScrollTrigger.refresh();
      });
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [minHeight]);

  return (
    <div id="webflow-testimonios" ref={pinRef} style={{ background: "var(--black)", overflow: "hidden", minHeight }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: "clamp(28px, 5vw, 48px)",
          paddingTop: "clamp(28px, 6vw, 48px)",
          paddingBottom: "clamp(28px, 6vw, 48px)",
          boxSizing: "border-box",
          minHeight,
        }}
      >
        <div className="shs-inner-pad" style={{ padding: "0 64px" }}>
          <Reveal>
            <h2 style={{ font: "400 clamp(24px, 5.5vw, 42px)/1.25 'Manrope',sans-serif", letterSpacing: "-0.02em", margin: 0, maxWidth: 900 }}>
              <span style={{ color: "var(--white)" }}>¿Qué opinan de Webflow Camp? Ya son más de 150 alumnos formados. </span>
              <span style={{ color: "rgba(255,255,255,0.45)" }}>No te quedes solo con nuestra palabra — escúchalo directo de nuestra comunidad.</span>
            </h2>
          </Reveal>
        </div>
        <div ref={trackRef} className="shs-inner-pad" style={{ display: "flex", gap: 20, padding: "0 64px", width: "max-content" }}>
          {items.map((t, i) => (
            <div
              key={i}
              style={{
                width: "clamp(240px, 42vw, 340px)",
                height: "clamp(220px, 34vw, 280px)",
                flexShrink: 0,
                borderRadius: 16,
                border: "1px solid rgba(255,255,255,0.14)",
                padding: "clamp(20px, 4vw, 28px)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 16,
                boxSizing: "border-box",
                overflow: "hidden",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, font: "400 15px/1 'Work Sans',sans-serif", color: "rgba(255,255,255,0.7)" }}>
                  <span style={{ width: 9, height: 9, borderRadius: "50%", background: TESTIMONIAL_DOT_COLORS[i % TESTIMONIAL_DOT_COLORS.length] }} />
                  Webflow Camp
                </span>
                <span style={{ font: "400 14px/1 'Work Sans',sans-serif", color: "rgba(255,255,255,0.4)" }}>{t.date}</span>
              </div>
              <p
                style={{
                  font: "300 clamp(15px, 2.8vw, 18px)/1.5 'Work Sans',sans-serif",
                  color: "rgba(255,255,255,0.9)",
                  margin: 0,
                  display: "-webkit-box",
                  WebkitLineClamp: 6,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                &ldquo;{t.quote}&rdquo;
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SumateCTA({ courseName, weeks, targetId }: { courseName: string; weeks: string; targetId: string }) {
  return (
    <Reveal style={{ width: "100%", maxWidth: 900 }}>
      <div
        style={{
          background: "var(--blue)",
          borderRadius: "var(--radius-md)",
          padding: "clamp(32px, 8vw, 56px) clamp(24px, 6vw, 48px)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
          textAlign: "center",
        }}
      >
        <h2 style={{ font: "400 clamp(28px, 7.5vw, 48px)/1.15 'Manrope',sans-serif", letterSpacing: "-0.03em", color: "var(--white)", margin: 0, maxWidth: 640 }}>
          Súmate al {courseName}
        </h2>
        <p style={{ font: "300 clamp(16px, 4vw, 20px)/1.4 'Work Sans',sans-serif", color: "rgba(255,255,255,0.9)", margin: 0, maxWidth: 640 }}>
          <strong style={{ fontWeight: 600 }}>{weeks}</strong> intensivas donde construirás <strong style={{ fontWeight: 600 }}>2 proyectos publicados</strong>, obtén aprendizaje real y beneficios exclusivos de nuestro camp!
        </p>
        <button
          onClick={() => smoothScrollToId(targetId)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "12px 24px",
            borderRadius: "var(--radius-full)",
            border: "none",
            background: "var(--blue-light)",
            color: "var(--black)",
            font: "500 16px/1 'Work Sans',sans-serif",
            cursor: "pointer",
          }}
        >
          Ver cronograma
          <svg width="16" height="16" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true">
            <path d="M438.6 278.6c12.5-12.5 12.5-32.8 0-45.3l-160-160c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L338.8 224 32 224c-17.7 0-32 14.3-32 32s14.3 32 32 32l306.7 0L233.4 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l160-160z" />
          </svg>
        </button>
      </div>
    </Reveal>
  );
}

function FooterLink({ href, children, nowrap }: { href: string; children: ReactNode; nowrap?: boolean }) {
  const [hover, setHover] = useState(false);
  return (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        color: "var(--white)",
        font: "400 22px/1.1 'Manrope',sans-serif",
        textDecoration: "none",
        cursor: "pointer",
        whiteSpace: nowrap ? "nowrap" : undefined,
      }}
    >
      {children}
      <span
        style={{
          position: "absolute",
          left: 0,
          top: "50%",
          transform: "translateY(-50%)",
          height: 2,
          width: hover ? "100%" : "0%",
          background: "var(--white)",
          transition: "width 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
          pointerEvents: "none",
        }}
      />
    </a>
  );
}

function FooterLinkCol({ eyebrow, children, width = 180 }: { eyebrow: string; children: ReactNode; width?: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "clamp(14px, 4vw, 24px)", width }}>
      <span style={{ font: "400 15px/1 'Manrope',sans-serif", color: "rgba(247,247,247,0.5)" }}>{eyebrow}</span>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>{children}</div>
    </div>
  );
}

function EmailValidIcon({ size = 18, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M11.25 14.25L9 12" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15 10.5L11.25 14.25" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M3 12C3 16.9706 7.02943 21 12 21C16.9706 21 21 16.9706 21 12C21 7.02943 16.9706 3 12 3C7.02943 3 3 7.02943 3 12Z"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EmailInvalidIcon({ size = 18, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        opacity="0.1"
        d="M12 3C16.971 3 21 7.029 21 12C21 16.971 16.971 21 12 21C7.029 21 3 16.971 3 12C3 7.029 7.029 3 12 3Z"
        fill={color}
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 3C16.971 3 21 7.029 21 12C21 16.971 16.971 21 12 21C7.029 21 3 16.971 3 12C3 7.029 7.029 3 12 3Z"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 12.5V7.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M11.996 14.5C11.444 14.5 10.996 14.948 11 15.5C11 16.052 11.448 16.5 12 16.5C12.552 16.5 13 16.052 13 15.5C13 14.948 12.552 14.5 11.996 14.5Z"
        fill={color}
      />
    </svg>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function SiteFooter({ lang = "es" }: { lang?: Lang }) {
  const ft = COPY.footer[lang];
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const footerRef = useRef<HTMLDivElement>(null);
  const [scrollContainer, setScrollContainer] = useState<HTMLElement | null>(null);
  const [spacerHeight, setSpacerHeight] = useState(0);

  useEffect(() => {
    const container = footerRef.current?.closest(".shs-scroll") as HTMLElement | null;
    setScrollContainer(container);
    if (container) setSpacerHeight(Math.min(container.clientHeight * 0.35, 160));
  }, []);

  const { scrollYProgress } = useScroll({
    target: footerRef,
    container: scrollContainer ? { current: scrollContainer } : undefined,
    offset: ["start end", "start center"],
  });
  const innerY = useTransform(scrollYProgress, [0, 1], ["-25%", "0%"]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || ft.error);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : ft.error);
    }
  };

  return (
    <footer ref={footerRef} style={{ position: "relative", background: "var(--black)", paddingTop: "clamp(32px, 8vw, 64px)", overflow: "hidden" }}>
      <motion.div style={{ y: innerY, display: "flex", flexDirection: "column", minHeight: spacerHeight ? spacerHeight + 260 : undefined }}>
        <div className="shs-inner-pad" style={{ padding: "0 64px", display: "flex", flexDirection: "column", gap: "clamp(32px, 7vw, 56px)" }}>
          <div style={{ display: "flex", gap: "clamp(24px, 6vw, 48px)", flexWrap: "wrap" }}>
            <FooterLinkCol eyebrow={ft.projects}>
              <FooterLink href="https://www.forhuman.studio/">forHuman</FooterLink>
              <FooterLink href="https://superhuman-school.webflow.io" nowrap>superHuman School</FooterLink>
            </FooterLinkCol>
            <FooterLinkCol eyebrow={ft.social}>
              <FooterLink href="https://www.linkedin.com/company/forhuman-studio/">LinkedIn</FooterLink>
              <FooterLink href="https://www.instagram.com/superhuman.school/">Instagram</FooterLink>
            </FooterLinkCol>
            <FooterLinkCol eyebrow={ft.contact} width={300}>
              <FooterLink href="mailto:hola@forhuman.studio">hola@forhuman.studio</FooterLink>
              <FooterLink href="https://api.whatsapp.com/send/?phone=%2B51936098806&text=Hola%2C+quisiera+informaci%C3%B3n+sobre...&type=phone_number&app_absent=0">
                +51 936 098 806
              </FooterLink>
            </FooterLinkCol>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%", maxWidth: 340 }}>
            <span style={{ font: "400 13px/1.4 'Work Sans',sans-serif", color: "rgba(247,247,247,0.6)" }}>
              {ft.news}
            </span>
            {status === "done" ? (
              <span style={{ font: "500 14px/1 'Work Sans',sans-serif", color: "var(--white)" }}>
                {ft.done}
              </span>
            ) : (
              <form onSubmit={submit} style={{ display: "flex", gap: 8, width: "100%" }}>
                <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
                  <input
                    id="footer-email"
                    type="email"
                    required
                    placeholder="peter@parker.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{
                      padding: email ? "12px 38px 12px 14px" : "12px 14px",
                      borderRadius: "0.328125em",
                      border: "1px solid #efeeec",
                      background: "#efeeec",
                      color: "#131313",
                      font: "400 14px/1 'Work Sans',sans-serif",
                      width: "100%",
                      minWidth: 0,
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                  {email && (
                    <span
                      style={{
                        position: "absolute",
                        right: 10,
                        top: "50%",
                        transform: "translateY(-50%)",
                        display: "flex",
                        color: EMAIL_RE.test(email) ? "#1a7f37" : "#c1121f",
                        pointerEvents: "none",
                      }}
                    >
                      {EMAIL_RE.test(email) ? <EmailValidIcon size={18} /> : <EmailInvalidIcon size={18} />}
                    </span>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={status === "loading"}
                  style={{
                    padding: "12px 16px",
                    borderRadius: 5,
                    border: "1px solid var(--yellow)",
                    background: "var(--yellow)",
                    color: "var(--black)",
                    font: "500 14px/1 'Work Sans',sans-serif",
                    cursor: status === "loading" ? "default" : "pointer",
                    opacity: status === "loading" ? 0.7 : 1,
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  {status === "loading" ? "..." : ft.send}
                </button>
              </form>
            )}
            {status === "error" && (
              <span style={{ font: "400 12px/1.3 'Work Sans',sans-serif", color: "rgba(247,247,247,0.6)" }}>{errorMsg}</span>
            )}
          </div>
        </div>
        <div style={{ marginTop: "auto", paddingTop: "clamp(32px, 9vw, 120px)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/forhuman-lab/logo-forhuman-footer.svg" alt="forHuman" loading="lazy" style={{ width: "100%", display: "block" }} />
        </div>
      </motion.div>
    </footer>
  );
}

function FigmaBody() {
  return (
    <>
      <section id="figma-inicio" style={{ padding: "clamp(32px, 8vw, 64px) 64px clamp(24px, 6vw, 56px) 64px", display: "flex", flexDirection: "column", gap: 24 }}>
        <Reveal>
          <HeroPunchBlock
            kicker="La IA ya genera un mockup en Figma en segundos: acomoda cajas, alinea textos, hasta sugiere una paleta de colores. Si sientes que eso te vuelve prescindible, no es la herramienta lo que tienes que aprender — es el criterio que la IA todavía no tiene."
            headline={<>Aprende a ser<HeroHighlight>menos reemplazable</HeroHighlight>.</>}
          />
        </Reveal>
        <Reveal delay={0.04}>
          <Tag>Nuevo · Inicia 10 Marzo · 15 plazas · 4 semanas</Tag>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 style={{ font: "400 clamp(34px, 9vw, 56px)/1.05 'Manrope',sans-serif", letterSpacing: "-0.03em", color: "var(--black)", margin: 0, maxWidth: 820 }}>
            Figma Camp
          </h1>
        </Reveal>
        <Reveal delay={0.16}>
          <p style={{ font: "300 clamp(16px, 4vw, 22px)/1.4 'Work Sans',sans-serif", color: "var(--black)", maxWidth: 680, margin: 0 }}>
            Programa intensivo para dominar Figma: sistemas de diseño, prototipado y handoff con desarrollo. De cero a listo para producción.
          </p>
        </Reveal>
        <Reveal delay={0.24}>
          <div style={{ display: "flex", gap: 20, marginTop: 8, alignItems: "center", flexWrap: "wrap" }}>
            <PrincipalButton variant="primary">Quiero inscribirme</PrincipalButton>
            <TextButton href="#">Ver beneficios</TextButton>
          </div>
        </Reveal>
      </section>
      <section id="figma-programa" style={{ padding: "0 64px clamp(40px, 9vw, 80px) 64px", display: "flex", flexDirection: "column", gap: 32 }}>
        <Reveal>
          <Header
            kicker="Currículum"
            title="El programa"
            subtitle="Al finalizar tendrás el conocimiento y las herramientas para diseñar, prototipar y entregar interfaces listas para producción."
            align="left"
          />
        </Reveal>
        <RevealGroup
          className="shs-motivos-row"
          style={{ display: "flex", gap: 20, alignItems: "stretch" }}
          itemStyle={{ flex: "1 1 0", minWidth: 0 }}
        >
          <CardAprendizaje number="01" title="Fundamentos de Figma" body="Interfaz, componentes y auto layout para trabajar rápido y ordenado." style={{ width: "100%", height: "100%" }} />
          <CardAprendizaje number="02" title="Sistemas de diseño" body="Variables, estilos y librerías compartidas para escalar cualquier proyecto." style={{ width: "100%", height: "100%" }} />
          <CardAprendizaje number="03" title="Prototipado y handoff" body="Interacciones realistas y especificaciones claras para developers." style={{ width: "100%", height: "100%" }} />
        </RevealGroup>
      </section>
      <section id="figma-motivos" style={{ background: "var(--gray-100)", padding: "clamp(32px, 8vw, 64px) 64px", display: "flex", flexDirection: "column", gap: 32 }}>
        <Reveal>
          <Header kicker="Por qué este camp" title="De principiante a builder profesional" subtitle="Motivos para llevar el curso" align="left" />
        </Reveal>
        <RevealGroup
          className="shs-motivos-row"
          style={{ display: "flex", gap: 20, alignItems: "stretch" }}
          itemStyle={{ flex: "1 1 0", minWidth: 0 }}
        >
          {FIGMA_MOTIVOS.map((m) => (
            <div
              key={m.title}
              style={{
                height: "100%",
                background: "var(--pure-white)",
                borderRadius: "var(--radius-md)",
                padding: 28,
                display: "flex",
                flexDirection: "column",
                gap: 16,
                boxSizing: "border-box",
              }}
            >
              <MotivoIcon kind={m.icon} />
              <div style={{ font: "400 24px/1.15 'Manrope',sans-serif", letterSpacing: "-0.03em", color: "var(--black)" }}>{m.title}</div>
              <div style={{ font: "300 15px/1.4 'Work Sans',sans-serif", color: "var(--gray-500)" }}>{m.body}</div>
            </div>
          ))}
        </RevealGroup>
      </section>
      <section id="figma-bono" style={{ background: "var(--black)", padding: "clamp(32px, 8vw, 64px) 64px", display: "flex", flexDirection: "column", gap: 32, alignItems: "center" }}>
        <Reveal>
          <Header
            kicker="Beneficios"
            kickerColor="var(--yellow)"
            title="No solo aprendes. También tienes regalos."
            subtitle="Cada estudiante recibe acceso a herramientas profesionales de la industria."
            color="var(--white)"
          />
        </Reveal>
        <Reveal>
          <StackedPerks items={FIGMA_PERKS} />
        </Reveal>
      </section>
      <section id="figma-precios" style={{ padding: "clamp(40px, 9vw, 80px) 64px", display: "flex", flexDirection: "column", gap: 20, alignItems: "center" }}>
        <Reveal>
          <Header kicker="Precios" title="Inscríbete y potencia tus habilidades" subtitle="Transforma tus habilidades en oportunidades internacionales, tu propia agencia o proyectos independientes." />
        </Reveal>
        <StripeTag />
        <RevealGroup style={{ display: "flex", gap: 20, flexWrap: "wrap", justifyContent: "center" }}>
          <CardPricing variant="blue" title="En vivo" subtitle="Conecta y aprende" price="$150" oldPrice="$220" benefits={FIGMA_BENEFITS_LIVE} />
          <CardPricing variant="dark" title="On-Demand" subtitle="Aprende a tu ritmo" price="$100" oldPrice="$150" benefits={FIGMA_BENEFITS_RECORDED} />
        </RevealGroup>
      </section>
      <section id="figma-mentores" className="shs-mentores-row" style={{ background: "var(--black)", padding: "clamp(40px, 9vw, 80px) 64px", display: "flex", gap: 48, flexWrap: "nowrap", alignItems: "center" }}>
        <Reveal style={{ flex: "1 1 320px", minWidth: 0 }}>
          <Header
            kicker="Quiénes te enseñan"
            kickerColor="rgba(255,255,255,0.6)"
            title="Aprende de Figma Educators certificadas"
            subtitle="Al finalizar tendrás el conocimiento y las herramientas para diseñar, prototipar y entregar interfaces listas para producción."
            align="left"
            color="var(--white)"
          />
        </Reveal>
        <RevealGroup style={{ display: "flex", gap: 24, flexWrap: "nowrap", flexShrink: 0, minWidth: 0 }}>
          <MomentumCard
            style={{ width: 260, borderRadius: "var(--radius-md)", overflow: "hidden", position: "relative" }}
            onClick={() => openMentorWhatsApp("936098806", "Fio")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/forhuman-lab/fio-cisneros.jpg" alt="Fiorella Cisneros" loading="lazy" style={{ width: "100%", aspectRatio: "4 / 5", objectFit: "cover", display: "block" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "24px 20px", background: "linear-gradient(0deg, rgba(0,0,0,0.75), transparent)" }}>
              <div style={{ font: "500 20px/1 'Manrope',sans-serif", color: "var(--white)" }}>Fiorella Cisneros</div>
              <div style={{ font: "300 13px/1 'Work Sans',sans-serif", color: "rgba(255,255,255,0.8)" }}>Figma Educator</div>
            </div>
          </MomentumCard>
          <MomentumCard
            style={{ width: 260, borderRadius: "var(--radius-md)", overflow: "hidden", position: "relative" }}
            onClick={() => openMentorWhatsApp("937845233", "Dani")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/forhuman-lab/mentor-1.jpg" alt="Danitza Rosas" loading="lazy" style={{ width: "100%", aspectRatio: "4 / 5", objectFit: "cover", display: "block" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "24px 20px", background: "linear-gradient(0deg, rgba(0,0,0,0.75), transparent)" }}>
              <div style={{ font: "500 20px/1 'Manrope',sans-serif", color: "var(--white)" }}>Danitza Rosas</div>
              <div style={{ font: "300 13px/1 'Work Sans',sans-serif", color: "rgba(255,255,255,0.8)" }}>Product Designer</div>
            </div>
          </MomentumCard>
        </RevealGroup>
      </section>
      <section id="figma-cta" style={{ background: "var(--black)", padding: "clamp(32px, 8vw, 64px) 64px", display: "flex", justifyContent: "center" }}>
        <SumateCTA courseName="Figma Camp" weeks="4 semanas" targetId="figma-programa" />
      </section>
      <section id="figma-faq" style={{ background: "var(--black)", padding: "clamp(40px, 9vw, 80px) 64px", display: "flex", gap: "clamp(28px, 7vw, 64px)", flexWrap: "wrap" }}>
        <Reveal style={{ maxWidth: 400, display: "flex", flexDirection: "column", gap: 16 }}>
          <span style={{ font: "600 13px/1 'Inconsolata',monospace", letterSpacing: "0.1em", color: "var(--yellow)", textTransform: "uppercase" }}>
            Antes de empezar
          </span>
          <h2 style={{ font: "400 clamp(26px, 6.5vw, 40px)/1.15 'Manrope',sans-serif", letterSpacing: "-0.03em", color: "var(--white)", margin: 0 }}>
            ¿Tienes dudas? Aquí las resolvemos
          </h2>
          <p style={{ font: "300 16px/1.4 'Work Sans',sans-serif", color: "rgba(255,255,255,0.75)", margin: 0 }}>
            Sabemos que siempre surgen preguntas. Aquí te dejamos las respuestas a las dudas más frecuentes sobre Figma Camp.
          </p>
        </Reveal>
        <Reveal delay={0.1} style={{ flex: 1, minWidth: 320 }}>
          <FaqAccordion items={FIGMA_FAQ} />
        </Reveal>
      </section>
      <SiteFooter />
    </>
  );
}

function WebflowBody() {
  return (
    <>
      <section id="webflow-inicio" style={{ padding: "clamp(32px, 8vw, 64px) 64px clamp(24px, 6vw, 56px) 64px", display: "flex", flexDirection: "column", gap: 24 }}>
        <Reveal>
          <HeroPunchBlock
            kicker="La IA ya arma una web básica en minutos: crea secciones, aplica estilos, hasta escribe el copy. Si te preocupa que eso te vuelva prescindible, no es Webflow lo que tienes que dominar — es el criterio que la IA todavía no tiene."
            headline={<>Aprende a ser<HeroHighlight>menos reemplazable</HeroHighlight>.</>}
          />
        </Reveal>
        <Reveal delay={0.04}>
          <Tag>Early Bird · Inicia 25 Febrero · 15 plazas · 5 semanas</Tag>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 style={{ font: "400 clamp(34px, 9vw, 56px)/1.05 'Manrope',sans-serif", letterSpacing: "-0.03em", color: "var(--black)", margin: 0, maxWidth: 820 }}>
            Webflow Camp
          </h1>
        </Reveal>
        <Reveal delay={0.16}>
          <p style={{ font: "300 clamp(16px, 4vw, 22px)/1.4 'Work Sans',sans-serif", color: "var(--black)", maxWidth: 680, margin: 0 }}>
            Programa intensivo donde aprendes a construir sitios web profesionales desde la maquetación hasta la publicación, aplicando buenas prácticas. Sin código. Sin excusas.
          </p>
        </Reveal>
        <Reveal delay={0.24}>
          <div style={{ display: "flex", gap: 20, marginTop: 8, alignItems: "center", flexWrap: "wrap" }}>
            <PrincipalButton variant="primary">Quiero inscribirme</PrincipalButton>
            <TextButton href="#">Ver beneficios</TextButton>
          </div>
        </Reveal>
      </section>
      <section id="webflow-programa" style={{ padding: "0 64px clamp(40px, 9vw, 80px) 64px", display: "flex", flexDirection: "column", gap: 32 }}>
        <Reveal>
          <Header
            kicker="Currículum"
            title="El programa"
            subtitle="Al finalizar tendrás el conocimiento y las herramientas para crear y lanzar sitios web sin depender de código."
            align="left"
          />
        </Reveal>
        <RevealGroup style={{ display: "flex", gap: 20, flexWrap: "wrap" }} itemStyle={{ flex: "1 1 300px", minWidth: 0 }}>
          {WEBFLOW_MODULES.map((m) => (
            <CardAprendizaje key={m.number} number={m.number} title={m.title} body={m.body} style={{ width: "100%" }} />
          ))}
        </RevealGroup>
      </section>
      <section id="webflow-motivos" style={{ background: "var(--gray-100)", padding: "clamp(32px, 8vw, 64px) 64px", display: "flex", flexDirection: "column", gap: 32 }}>
        <Reveal>
          <Header kicker="Por qué este camp" title="De principiante a builder profesional" subtitle="Motivos para llevar el curso" align="left" />
        </Reveal>
        <RevealGroup
          className="shs-motivos-row"
          style={{ display: "flex", gap: 20, alignItems: "stretch" }}
          itemStyle={{ flex: "1 1 0", minWidth: 0 }}
        >
          {WEBFLOW_MOTIVOS.map((m) => (
            <div
              key={m.title}
              style={{
                height: "100%",
                background: "var(--pure-white)",
                borderRadius: "var(--radius-md)",
                padding: 28,
                display: "flex",
                flexDirection: "column",
                gap: 16,
                boxSizing: "border-box",
              }}
            >
              <MotivoIcon kind={m.icon} />
              <div style={{ font: "400 24px/1.15 'Manrope',sans-serif", letterSpacing: "-0.03em", color: "var(--black)" }}>{m.title}</div>
              <div style={{ font: "300 15px/1.4 'Work Sans',sans-serif", color: "var(--gray-500)" }}>{m.body}</div>
            </div>
          ))}
        </RevealGroup>
      </section>
      <section id="webflow-bono" style={{ background: "var(--black)", padding: "clamp(32px, 8vw, 64px) 64px", display: "flex", flexDirection: "column", gap: 32, alignItems: "center" }}>
        <Reveal>
          <Header
            kicker="Beneficios"
            kickerColor="var(--yellow)"
            title="No solo aprendes. También tienes regalos."
            subtitle="Cada estudiante recibe acceso a herramientas profesionales de la industria."
            color="var(--white)"
          />
        </Reveal>
        <Reveal>
          <StackedPerks items={WEBFLOW_PERKS} />
        </Reveal>
      </section>
      <section id="webflow-precios" style={{ padding: "clamp(40px, 9vw, 80px) 64px", display: "flex", flexDirection: "column", gap: 20, alignItems: "center" }}>
        <Reveal>
          <Header kicker="Precios" title="Inscríbete y potencia tus habilidades" subtitle="Transforma tus habilidades en oportunidades internacionales, tu propia agencia o proyectos independientes." />
        </Reveal>
        <StripeTag />
        <RevealGroup style={{ display: "flex", gap: 20, flexWrap: "wrap", justifyContent: "center" }}>
          <CardPricing
            variant="blue"
            title="En vivo"
            subtitle="Conecta y aprende"
            price="$180"
            oldPrice="$250"
            benefits={WEBFLOW_BENEFITS_LIVE}
            onCtaClick={() =>
              window.open(
                `https://api.whatsapp.com/send/?phone=%2B51936098806&text=${encodeURIComponent("Hola Fio, me interesa el curso en vivo")}&type=phone_number&app_absent=0`,
                "_blank",
                "noopener,noreferrer"
              )
            }
          />
          <CardPricing
            variant="dark"
            title="On-Demand"
            subtitle="Aprende a tu ritmo"
            price="$120"
            oldPrice="$180"
            footnote="*Pago único - La grabación es de las clases en vivo"
            benefits={WEBFLOW_BENEFITS_RECORDED}
            onCtaClick={() =>
              window.open(
                `https://api.whatsapp.com/send/?phone=%2B51936098806&text=${encodeURIComponent("Hola Fio, me interesa el curso on-demand")}&type=phone_number&app_absent=0`,
                "_blank",
                "noopener,noreferrer"
              )
            }
          />
        </RevealGroup>
      </section>
      <section id="webflow-mentores" className="shs-mentores-row" style={{ background: "var(--black)", padding: "clamp(40px, 9vw, 80px) 64px", display: "flex", gap: 48, flexWrap: "nowrap", alignItems: "center" }}>
        <Reveal style={{ flex: "1 1 320px", minWidth: 0 }}>
          <Header
            kicker="Quiénes te enseñan"
            kickerColor="rgba(255,255,255,0.6)"
            title="Aprende de Webflow Educators certificadas"
            subtitle="Al finalizar tendrás el conocimiento y las herramientas para crear y lanzar sitios web sin depender de código."
            align="left"
            color="var(--white)"
          />
        </Reveal>
        <RevealGroup style={{ display: "flex", gap: 24, flexWrap: "nowrap", flexShrink: 0, minWidth: 0 }}>
          <MomentumCard
            style={{ width: 260, borderRadius: "var(--radius-md)", overflow: "hidden", position: "relative" }}
            onClick={() => openMentorWhatsApp("936098806", "Fio")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/forhuman-lab/fio-cisneros.jpg" alt="Fiorella Cisneros" loading="lazy" style={{ width: "100%", aspectRatio: "4 / 5", objectFit: "cover", display: "block" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "24px 20px", background: "linear-gradient(0deg, rgba(0,0,0,0.75), transparent)" }}>
              <div style={{ font: "500 20px/1 'Manrope',sans-serif", color: "var(--white)" }}>Fiorella Cisneros</div>
              <div style={{ font: "300 13px/1 'Work Sans',sans-serif", color: "rgba(255,255,255,0.8)" }}>Webflow Educator</div>
            </div>
          </MomentumCard>
          <MomentumCard
            style={{ width: 260, borderRadius: "var(--radius-md)", overflow: "hidden", position: "relative" }}
            onClick={() => openMentorWhatsApp("937845233", "Dani")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/forhuman-lab/mentor-1.jpg" alt="Danitza Rosas" loading="lazy" style={{ width: "100%", aspectRatio: "4 / 5", objectFit: "cover", display: "block" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "24px 20px", background: "linear-gradient(0deg, rgba(0,0,0,0.75), transparent)" }}>
              <div style={{ font: "500 20px/1 'Manrope',sans-serif", color: "var(--white)" }}>Danitza Rosas</div>
              <div style={{ font: "300 13px/1 'Work Sans',sans-serif", color: "rgba(255,255,255,0.8)" }}>Webflow Designer</div>
            </div>
          </MomentumCard>
        </RevealGroup>
      </section>
      <section id="webflow-cta" style={{ background: "var(--black)", padding: "clamp(32px, 8vw, 64px) 64px", display: "flex", justifyContent: "center" }}>
        <SumateCTA courseName="Webflow Camp" weeks="6 semanas" targetId="webflow-programa" />
      </section>
      <section id="webflow-faq" style={{ background: "var(--black)", padding: "clamp(40px, 9vw, 80px) 64px", display: "flex", gap: "clamp(28px, 7vw, 64px)", flexWrap: "wrap" }}>
        <Reveal style={{ maxWidth: 400, display: "flex", flexDirection: "column", gap: 16 }}>
          <span style={{ font: "600 13px/1 'Inconsolata',monospace", letterSpacing: "0.1em", color: "var(--yellow)", textTransform: "uppercase" }}>
            Antes de empezar
          </span>
          <h2 style={{ font: "400 clamp(26px, 6.5vw, 40px)/1.15 'Manrope',sans-serif", letterSpacing: "-0.03em", color: "var(--white)", margin: 0 }}>
            ¿Tienes dudas? Aquí las resolvemos
          </h2>
          <p style={{ font: "300 16px/1.4 'Work Sans',sans-serif", color: "rgba(255,255,255,0.75)", margin: 0 }}>
            Sabemos que siempre surgen preguntas. Aquí te dejamos las respuestas a las dudas más frecuentes sobre Webflow Camp.
          </p>
        </Reveal>
        <Reveal delay={0.1} style={{ flex: 1, minWidth: 320 }}>
          <FaqAccordion items={WEBFLOW_FAQ} />
        </Reveal>
      </section>
      <SiteFooter />
    </>
  );
}

const FLOWMCP_AGENTS = ["Claude Code", "Claude Desktop", "Cursor", "ChatGPT", "Codex"];

function BellIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M10 2.5c-2.3 0-4 1.9-4 4.2v2.2c0 .5-.2 1.1-.6 1.7l-.9 1.3c-.5.7-.1 1.7.7 1.8.9.1 2.6.3 4.8.3s3.9-.2 4.8-.3c.8-.1 1.2-1.1.7-1.8l-.9-1.3c-.4-.6-.6-1.2-.6-1.7V6.7c0-2.3-1.7-4.2-4-4.2Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M8.2 16c.3.7 1 1.2 1.8 1.2s1.5-.5 1.8-1.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function GlobeIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z" />
    </svg>
  );
}

type MenuEntry =
  | { kind: "item"; label: string; shortcut?: string; checked?: boolean; disabled?: boolean; onSelect: () => void }
  | { kind: "heading"; label: string }
  | { kind: "separator" };
type MenuDef = { label: string; entries: MenuEntry[] };

/** The File / Edit / View… row of the menu bar. Click opens a menu; once one is open, hovering the others switches to them, like macOS. */
function MenuBarMenus({ menus }: { menus: MenuDef[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (openIndex === null) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpenIndex(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIndex(null);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openIndex]);
  return (
    <div ref={ref} style={{ display: "flex", alignItems: "center", gap: 2 }}>
      {menus.map((menu, i) => (
        <div key={menu.label} style={{ position: "relative" }}>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={openIndex === i}
            onClick={() => setOpenIndex(openIndex === i ? null : i)}
            onMouseEnter={() => openIndex !== null && setOpenIndex(i)}
            style={{
              border: 0,
              borderRadius: 5,
              padding: "5px 9px",
              background: openIndex === i ? "rgba(255,255,255,0.22)" : "transparent",
              color: "#F7F7F7",
              font: "400 13px/1 'Work Sans',sans-serif",
              textShadow: "inherit",
              cursor: "default",
            }}
          >
            {menu.label}
          </button>
          {openIndex === i && (
            <div
              role="menu"
              style={{
                position: "absolute",
                top: "calc(100% + 4px)",
                left: 0,
                minWidth: 230,
                width: "max-content",
                padding: 5,
                borderRadius: 10,
                background: "rgba(40,40,40,0.84)",
                backdropFilter: "blur(24px)",
                WebkitBackdropFilter: "blur(24px)",
                boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.14), 0 14px 40px rgba(0,0,0,0.45)",
                textShadow: "none",
              }}
            >
              {menu.entries.map((entry, j) => {
                if (entry.kind === "separator") return <div key={j} style={{ height: 1, margin: "5px 8px", background: "rgba(255,255,255,0.14)" }} />;
                if (entry.kind === "heading")
                  return (
                    <div key={j} style={{ padding: "6px 10px 4px", font: "600 10px/1 'Inconsolata',monospace", letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(247,247,247,0.5)" }}>
                      {entry.label}
                    </div>
                  );
                return (
                  <button
                    key={j}
                    type="button"
                    role="menuitem"
                    disabled={entry.disabled}
                    onClick={() => {
                      entry.onSelect();
                      setOpenIndex(null);
                    }}
                    onMouseEnter={(e) => {
                      if (!entry.disabled) e.currentTarget.style.background = "var(--blue)";
                    }}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      width: "100%",
                      border: 0,
                      borderRadius: 6,
                      padding: "6px 10px",
                      background: "transparent",
                      color: entry.disabled ? "rgba(247,247,247,0.35)" : "#F7F7F7",
                      font: "400 13px/1.2 'Work Sans',sans-serif",
                      textAlign: "left",
                      cursor: "default",
                    }}
                  >
                    <span style={{ width: 12, fontSize: 12 }}>{entry.checked ? "✓" : ""}</span>
                    <span style={{ flex: 1, whiteSpace: "nowrap" }}>{entry.label}</span>
                    {entry.shortcut && <span style={{ color: "rgba(247,247,247,0.5)", fontSize: 12 }}>{entry.shortcut}</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/** ES | EN pill that lives in the window's title bar. */
function LangToggle() {
  const { lang, setLang } = useFlowmcpLang();
  return (
    <div
      role="group"
      aria-label={lang === "es" ? "Idioma" : "Language"}
      style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 3px 3px 9px", borderRadius: 999, background: "rgba(255,255,255,0.14)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.22)", color: "#F7F7F7" }}
    >
      <GlobeIcon size={14} />
      {(["es", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          style={{ border: 0, borderRadius: 999, padding: "5px 10px", background: lang === l ? "var(--white)" : "transparent", color: lang === l ? "var(--black)" : "rgba(247,247,247,0.8)", font: "700 11px/1 'Inconsolata',monospace", letterSpacing: "0.06em", cursor: "pointer", transition: "background 0.2s, color 0.2s" }}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

/** Language switch styled like a macOS menu-bar item: a globe that opens a small "Español / English" menu. */
function LangMenu({ size = 15, dropdownAlign = "right" }: { size?: number; dropdownAlign?: "right" | "left" }) {
  const { lang, setLang } = useFlowmcpLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const options: { id: Lang; label: string }[] = [
    { id: "es", label: "Español" },
    { id: "en", label: "English" },
  ];
  return (
    <div ref={ref} style={{ position: "relative", display: "flex", alignItems: "center", zIndex: 60 }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={lang === "es" ? "Idioma" : "Language"}
        aria-haspopup="menu"
        aria-expanded={open}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: size + 10,
          height: size + 10,
          margin: -5,
          padding: 0,
          border: 0,
          borderRadius: 6,
          background: open ? "rgba(255,255,255,0.22)" : "transparent",
          color: "#F7F7F7",
          cursor: "pointer",
          transition: "background 0.15s",
        }}
      >
        <GlobeIcon size={size} />
      </button>
      {open && (
        <div
          role="menu"
          style={{
            position: "absolute",
            top: "calc(100% + 10px)",
            [dropdownAlign]: -8,
            minWidth: 150,
            padding: 5,
            borderRadius: 10,
            background: "rgba(40,40,40,0.82)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.14), 0 14px 40px rgba(0,0,0,0.45)",
            textShadow: "none",
          }}
        >
          <div style={{ padding: "6px 10px 4px", font: "600 10px/1 'Inconsolata',monospace", letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(247,247,247,0.5)" }}>
            {lang === "es" ? "Idioma" : "Language"}
          </div>
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              role="menuitemradio"
              aria-checked={lang === o.id}
              onClick={() => {
                setLang(o.id);
                setOpen(false);
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "var(--blue)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                width: "100%",
                border: 0,
                borderRadius: 6,
                padding: "6px 10px",
                background: "transparent",
                color: "#F7F7F7",
                font: "400 13px/1.2 'Work Sans',sans-serif",
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <span style={{ width: 12, fontSize: 12 }}>{lang === o.id ? "✓" : ""}</span>
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function WhatsNewButton() {
  const { lang } = useFlowmcpLang();
  const wn = COPY.whatsNew[lang];
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const markMounted = () => setMounted(true);
    markMounted();
  }, []);
  return (
    <>
      <motion.button
        onClick={() => setOpen(true)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onTouchStart={() => setHovered(true)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        animate={{ y: [0, -4, 0] }}
        transition={{ y: { duration: 2.2, repeat: Infinity, ease: "easeInOut" } }}
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 44,
          height: 44,
          borderRadius: "50%",
          background: "var(--white)",
          border: "none",
          color: "var(--black)",
          cursor: "pointer",
          boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
        }}
      >
        <BellIcon size={18} />
        <span
          style={{
            position: "absolute",
            top: -2,
            right: -2,
            width: 15,
            height: 15,
            borderRadius: "50%",
            background: "#E0393E",
            color: "var(--white)",
            font: "700 9px/1 'Work Sans',sans-serif",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 0 2px var(--white)",
          }}
        >
          1
        </span>
        <AnimatePresence>
          {hovered && (
            <motion.span
              initial={{ opacity: 0, x: 6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 6 }}
              transition={{ duration: 0.15 }}
              style={{
                position: "absolute",
                right: "calc(100% + 10px)",
                top: 0,
                bottom: 0,
                margin: "auto 0",
                height: "fit-content",
                background: "var(--black)",
                color: "var(--white)",
                font: "600 12px/1 'Work Sans',sans-serif",
                padding: "8px 12px",
                borderRadius: 8,
                whiteSpace: "nowrap",
                boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
              }}
            >
              {wn.kicker}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setOpen(false)}
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(0,0,0,0.55)",
                  backdropFilter: "blur(4px)",
                  zIndex: 10000,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 20,
                }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 8 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    background: "var(--black)",
                    borderRadius: 20,
                    padding: "28px 28px 24px",
                    width: "100%",
                    maxWidth: 420,
                    maxHeight: "80vh",
                    overflowY: "auto",
                    boxShadow: "0 30px 80px rgba(0,0,0,0.55)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 20,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <span style={{ font: "600 12px/1 'Inconsolata',monospace", letterSpacing: "0.08em", color: "var(--yellow)", textTransform: "uppercase" }}>
                        {wn.kicker}
                      </span>
                      <h3 style={{ font: "400 24px/1.1 'Manrope',sans-serif", letterSpacing: "-0.02em", color: "var(--white)", margin: 0 }}>
                        {wn.title}
                      </h3>
                    </div>
                    <button
                      onClick={() => setOpen(false)}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        background: "rgba(255,255,255,0.1)",
                        border: "none",
                        color: "var(--white)",
                        cursor: "pointer",
                        flexShrink: 0,
                        font: "400 16px/1 sans-serif",
                      }}
                    >
                      ✕
                    </button>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    {COPY.versions[lang].map((v) => (
                      <div key={v.version} style={{ display: "flex", flexDirection: "column", gap: 6, paddingBottom: 14, borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                          <span style={{ font: "600 14px/1 'Inconsolata',monospace", color: "var(--white)" }}>v{v.version}</span>
                          {v.latest && (
                            <Tag
                              variant="inverse"
                              style={{
                                padding: "2px 8px",
                                font: "500 10px/1.4 'Inconsolata',monospace",
                                letterSpacing: "0.02em",
                                background: "rgba(255,255,255,0.1)",
                              }}
                            >
                              latest
                            </Tag>
                          )}
                          <span style={{ font: "400 12px/1 'Work Sans',sans-serif", color: "rgba(255,255,255,0.5)" }}>{v.date}</span>
                        </div>
                        <p style={{ font: "300 14px/1.5 'Work Sans',sans-serif", color: "rgba(255,255,255,0.85)", margin: 0 }}>{v.summary}</p>
                      </div>
                    ))}
                  </div>
                  <TextButton
                    href="https://www.npmjs.com/package/@forhuman/flowmcp?activeTab=versions"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "var(--white)" }}
                  >
                    {wn.npm}
                  </TextButton>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}

function AppleIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 17 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M14.15 10.62c-.02-2.06 1.68-3.05 1.76-3.1-.96-1.4-2.45-1.6-2.98-1.62-1.27-.13-2.48.75-3.12.75-.64 0-1.63-.73-2.68-.71-1.38.02-2.65.8-3.36 2.04-1.43 2.48-.37 6.14 1.03 8.15.68.98 1.5 2.09 2.57 2.05 1.03-.04 1.42-.66 2.67-.66 1.24 0 1.6.66 2.68.64 1.11-.02 1.81-1 2.49-1.99.78-1.14 1.1-2.24 1.12-2.29-.02-.01-2.14-.82-2.16-3.26Z"
        fill="currentColor"
      />
      <path
        d="M12.04 4.4c.57-.69.95-1.65.85-2.6-.82.03-1.81.55-2.4 1.23-.53.61-.99 1.59-.87 2.52.9.07 1.83-.46 2.42-1.15Z"
        fill="currentColor"
      />
    </svg>
  );
}

function LinuxIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="10" cy="15.5" rx="6" ry="3" fill="currentColor" opacity="0.15" />
      <path
        d="M10 1.5c-1.66 0-3 1.7-3 4v2.3c0 .7-.28 1.14-.86 1.85l-1.4 1.7c-.5.6-.74 1.1-.74 1.7 0 1.2 1.2 1.9 2.6 1.55.2.9 1.5 1.9 3.4 1.9s3.2-1 3.4-1.9c1.4.35 2.6-.35 2.6-1.55 0-.6-.24-1.1-.74-1.7l-1.4-1.7c-.58-.71-.86-1.15-.86-1.85V5.5c0-2.3-1.34-4-3-4Z"
        fill="currentColor"
      />
      <circle cx="8.1" cy="6.3" r="0.9" fill="var(--white)" />
      <circle cx="11.9" cy="6.3" r="0.9" fill="var(--white)" />
    </svg>
  );
}

function WindowsIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M1 3.63 8.27 2.6v6.98H1V3.63Z" fill="currentColor" />
      <path d="M9.13 2.48 19 1.08v8.5H9.13V2.48Z" fill="currentColor" />
      <path d="M1 10.4h7.27v6.98L1 16.35V10.4Z" fill="currentColor" />
      <path d="M9.13 10.4H19v8.5l-9.87-1.4V10.4Z" fill="currentColor" />
    </svg>
  );
}

function CoffeeIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 9h13v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V9Z" />
      <path d="M17 10.5h1.5a2.5 2.5 0 0 1 0 5H17" />
      <path d="M8 5.5c0-1 .8-1 .8-2S8 2 8 1" />
      <path d="M12 5.5c0-1 .8-1 .8-2S12 2 12 1" />
    </svg>
  );
}

function ClaudeLogo({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 21 21" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M4.08649 13.802L8.18759 11.501L8.25656 11.3011L8.18759 11.1899H7.98775L7.30235 11.1477L4.95906 11.0844L2.92681 10.9999L0.95788 10.8944L0.462483 10.7888L-0.00195312 10.1766L0.0458984 9.87123L0.462483 9.59116L1.05921 9.64323L2.37793 9.73331L4.3567 9.86982L5.79223 9.95427L7.91879 10.1752H8.25656L8.30441 10.0387L8.189 9.95427L8.09893 9.86982L6.05119 8.48214L3.83457 7.01566L2.67348 6.17123L2.04579 5.74338L1.72913 5.34228L1.59261 4.46689L2.1626 3.8392L2.92821 3.89127L3.12384 3.94334L3.89931 4.54007L5.55579 5.8222L7.71894 7.41535L8.0356 7.67853L8.16226 7.58846L8.17774 7.52513L8.0356 7.28728L6.85903 5.16073L5.60364 2.99758L5.04491 2.10108L4.89714 1.56346C4.84507 1.3425 4.80707 1.15673 4.80707 0.930141L5.45587 0.049122L5.81475 -0.0662842L6.68029 0.049122L7.0448 0.365783L7.58242 1.59583L8.45359 3.53239L9.80467 6.1656L10.2001 6.94669L10.4113 7.67009L10.4901 7.89105H10.6266V7.76438L10.7378 6.281L10.9432 4.45985L11.1431 2.11656L11.2121 1.4565L11.5386 0.665553L12.1874 0.237711L12.694 0.47978L13.1106 1.07651L13.0529 1.46213L12.8052 3.07217L12.3197 5.5942L12.003 7.28306H12.1874L12.3985 7.07195L13.2528 5.9376L14.6883 4.14319L15.3216 3.43106L16.0605 2.64433L16.5348 2.26997H17.4313L18.0913 3.25091L17.7958 4.26423L16.8725 5.43517L16.1069 6.42737L15.0092 7.90512L14.3238 9.08732L14.3871 9.18161L14.5504 9.16613L17.0302 8.63836L18.37 8.39629L19.9688 8.12185L20.6922 8.45962L20.771 8.80303L20.4867 9.50531L18.7767 9.92753L16.7712 10.3286L13.7847 11.0351L13.7482 11.0619L13.7904 11.1139L15.1358 11.2406L15.7115 11.2716H17.1202L19.7436 11.4672L20.429 11.9204L20.8399 12.4749L20.771 12.8971L19.7154 13.4347L18.2912 13.0969L14.9669 12.306L13.827 12.0217H13.6693V12.116L14.6193 13.0449L16.3603 14.6169L18.5403 16.6435L18.6515 17.1446L18.3714 17.54L18.0759 17.4978L16.1604 16.0567L15.4215 15.4079L13.7482 13.9991H13.637V14.1468L14.0226 14.7112L16.0591 17.7723L16.1646 18.711L16.0169 19.0164L15.4891 19.2008L14.9092 19.0952L13.7172 17.4218L12.4871 15.5373L11.4949 13.8485L11.3739 13.9174L10.7884 20.2239L10.514 20.5462L9.88067 20.7883L9.3529 20.3872L9.07284 19.7384L9.3529 18.4563L9.69068 16.7829L9.96512 15.4529L10.2128 13.8006L10.3606 13.2518L10.3507 13.2152L10.2297 13.2306L8.98417 14.9406L7.08984 17.5006L5.59098 19.1051L5.2321 19.2472L4.61003 18.9249L4.66774 18.3493L5.01536 17.837L7.08984 15.1982L8.341 13.5628L9.14884 12.6184L9.14321 12.4819H9.09536L3.58546 16.0595L2.60452 16.1861L2.1823 15.7907L2.23437 15.1419L2.43422 14.9308L4.09071 13.7908L4.08508 13.7964L4.08649 13.802Z"
        fill="#D97757"
      />
    </svg>
  );
}

function ChatGptLogo({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 21 21" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M19.2346 8.47999C19.7047 7.06915 19.5428 5.52363 18.7911 4.24034C17.6606 2.27202 15.388 1.25937 13.1684 1.73591C12.181 0.623552 10.7624 -0.00902956 9.27518 3.50649e-05C7.00644 -0.00514472 4.99344 1.45555 4.29546 3.61423C2.838 3.91272 1.57996 4.82501 0.843783 6.11801C-0.295122 8.08115 -0.0354854 10.5558 1.48608 12.2392C1.01601 13.6501 1.17788 15.1956 1.9296 16.4789C3.06008 18.4472 5.33272 19.4598 7.55225 18.9833C8.539 20.0957 9.95827 20.7282 11.4455 20.7185C13.7156 20.7244 15.7292 19.2624 16.4272 17.1017C17.8846 16.8033 19.1427 15.891 19.8789 14.598C21.0165 12.6348 20.7562 10.1621 19.2353 8.4787L19.2346 8.47999ZM11.4468 19.3647C10.5384 19.366 9.65849 19.048 8.96116 18.466C8.99288 18.4491 9.04792 18.4187 9.08353 18.3967L13.2092 16.014C13.4203 15.8942 13.5498 15.6695 13.5485 15.4267V9.61048L15.2922 10.6173C15.3109 10.6264 15.3232 10.6445 15.3258 10.6652V15.4818C15.3232 17.6236 13.5886 19.3601 11.4468 19.3647ZM3.10476 15.8016C2.64959 15.0156 2.48578 14.0942 2.64182 13.2001C2.67225 13.2182 2.72599 13.2512 2.76419 13.2732L6.88989 15.6559C7.09902 15.7783 7.35801 15.7783 7.56779 15.6559L12.6045 12.7475V14.7611C12.6058 14.7818 12.5961 14.8019 12.5799 14.8149L8.40951 17.2228C6.55191 18.2924 4.17957 17.6566 3.10541 15.8016H3.10476ZM2.01895 6.79591C2.47218 6.00859 3.18764 5.40644 4.03971 5.09371C4.03971 5.12932 4.03777 5.19212 4.03777 5.23615V10.0022C4.03647 10.2444 4.16597 10.469 4.3764 10.5888L9.41309 13.4966L7.66945 14.5034C7.65197 14.5151 7.62995 14.517 7.61053 14.5086L3.4395 12.0987C1.58579 11.0252 0.949969 8.65351 2.0183 6.79656L2.01895 6.79591ZM16.3449 10.1298L11.3082 7.2213L13.0519 6.21513C13.0694 6.20348 13.0914 6.20153 13.1108 6.20995L17.2818 8.6179C19.1388 9.69077 19.7753 12.0663 18.7024 13.9233C18.2485 14.7093 17.5337 15.3115 16.6823 15.6249V10.7164C16.6842 10.4742 16.5554 10.2502 16.3456 10.1298H16.3449ZM18.0802 7.51785C18.0497 7.49907 17.996 7.4667 17.9578 7.44468L13.8321 5.06198C13.623 4.93961 13.364 4.93961 13.1542 5.06198L8.1175 7.97043V5.95679C8.1162 5.93607 8.12592 5.916 8.1421 5.90305L12.3125 3.49704C14.1701 2.42547 16.545 3.06323 17.6159 4.92148C18.0685 5.70622 18.2323 6.62498 18.0789 7.51785H18.0802ZM7.1696 11.1068L5.4253 10.1C5.40653 10.0909 5.39423 10.0728 5.39164 10.0521V5.2355C5.39293 3.09107 7.13269 1.35325 9.27712 1.35455C10.1842 1.35455 11.0622 1.67311 11.7595 2.25324C11.7278 2.27008 11.6734 2.30051 11.6372 2.32252L7.51146 4.70522C7.30039 4.82501 7.17089 5.04903 7.17219 5.29183L7.1696 11.1055V11.1068ZM8.11685 9.06466L10.3603 7.76907L12.6038 9.06401V11.6546L10.3603 12.9495L8.11685 11.6546V9.06466Z"
        fill="black"
      />
    </svg>
  );
}

function MicrophoneIcon({ size = 16, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg">
      <path
        fill={color}
        d="M128 176a48.05 48.05 0 0 0 48-48V64a48 48 0 0 0-96 0v64a48.05 48.05 0 0 0 48 48M96 64a32 32 0 0 1 64 0v64a32 32 0 0 1-64 0Zm40 143.6V240a8 8 0 0 1-16 0v-32.4A80.11 80.11 0 0 1 48 128a8 8 0 0 1 16 0a64 64 0 0 0 128 0a8 8 0 0 1 16 0a80.11 80.11 0 0 1-72 79.6"
      />
    </svg>
  );
}

function CursorLogo({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={(size * 24) / 20} viewBox="0 0 20 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M9.70802 11.1404L19.3243 16.7046C19.2652 16.8072 19.1795 16.8947 19.0734 16.9559L10.0853 22.1565C9.85202 22.2916 9.56414 22.2916 9.33073 22.1565L0.342665 16.9559C0.236613 16.8947 0.150818 16.8072 0.0917969 16.7046L9.70802 11.1404Z" fill="#72716D" />
      <path d="M9.70819 0.0286865V11.146L0.0919666 16.7102C0.0328292 16.6076 0 16.4891 0 16.3667V5.92543C0 5.67991 0.130615 5.45349 0.342835 5.33056L9.33043 0.129965C9.44731 0.0624455 9.57758 0.0286865 9.70773 0.0286865H9.70819Z" fill="#55544F" />
      <path d="M19.3228 5.5819C19.2638 5.47934 19.178 5.3918 19.0719 5.33056L10.0839 0.129965C9.96745 0.0624455 9.83718 0.0286865 9.70703 0.0286865V11.146L19.3233 16.7102C19.3823 16.6076 19.4151 16.4891 19.4151 16.3667V5.92543C19.4151 5.8025 19.3827 5.68492 19.3233 5.5819H19.3228Z" fill="#43413C" />
      <path d="M18.6519 5.96598C18.7064 6.06016 18.7139 6.18099 18.6519 6.28856L9.92293 21.4401C9.86438 21.5426 9.70839 21.5005 9.70839 21.3824V11.3982C9.70839 11.3186 9.68709 11.2419 9.64844 11.1748L18.6515 5.96552H18.6519V5.96598Z" fill="#D6D5D2" />
      <path d="M18.6483 5.96964L9.6452 11.1788C9.60702 11.1121 9.55126 11.0555 9.48223 11.0155L0.854803 6.02342C0.752477 5.96463 0.794503 5.80829 0.912196 5.80829H18.3696C18.4936 5.80829 18.5943 5.87534 18.6483 5.96964Z" fill="white" />
    </svg>
  );
}

type SetupAgentId = "claude-code" | "claude-desktop" | "cursor" | "chatgpt" | "codex";

const SETUP_AGENTS: { id: SetupAgentId; label: string; icon: (props: { size?: number }) => ReactElement }[] = [
  { id: "claude-code", label: "Claude Code", icon: ClaudeLogo },
  { id: "claude-desktop", label: "Claude Desktop", icon: ClaudeLogo },
  { id: "cursor", label: "Cursor", icon: CursorLogo },
  { id: "chatgpt", label: "ChatGPT", icon: ChatGptLogo },
  { id: "codex", label: "Codex", icon: ChatGptLogo },
];

type SetupStep = { title: string; body: ReactNode; command: string; note?: ReactNode };

function SetupInline({ children }: { children: ReactNode }) {
  return (
    <code
      style={{
        font: "500 12px/1 'Inconsolata',monospace",
        background: "var(--gray-100)",
        border: "1px solid rgba(0,0,0,0.08)",
        borderRadius: 6,
        padding: "2px 6px",
        color: "var(--black)",
      }}
    >
      {children}
    </code>
  );
}

function setupStepsFor(agent: SetupAgentId, lang: Lang): SetupStep[] {
  const t = <T,>(es: T, en: T): T => (lang === "es" ? es : en);
  const label = SETUP_AGENTS.find((a) => a.id === agent)!.label;
  const installStep: SetupStep = (() => {
    if (agent === "claude-code" || agent === "cursor") {
      return {
        title: t(`Instálalo en ${label}.`, `Install it in ${label}.`),
        body: t(
          <>
            Este paso depende del agente. En la Terminal, entra a la carpeta donde trabajas con {label}: escribe{" "}
            <SetupInline>cd </SetupInline>, arrastra la carpeta a la Terminal y presiona Enter. Después pega el comando.
            Queda instalado solo en esa carpeta.
          </>,
          <>
            This step depends on the agent. In the Terminal, go into the folder where you work with {label}: type{" "}
            <SetupInline>cd </SetupInline>, drag the folder into the Terminal and press Enter. Then paste the command.
            It gets installed only in that folder.
          </>
        ),
        command: `flowmcp install acme ${agent}`,
      };
    }
    if (agent === "claude-desktop") {
      return {
        title: t("Instálalo en Claude Desktop.", "Install it in Claude Desktop."),
        body: t(
          <>
            Este paso depende del agente. No importa en qué carpeta estés: pega el comando en la Terminal y presiona
            Enter. flowmcp agrega el conector a la configuración de Claude Desktop por ti.
          </>,
          <>
            This step depends on the agent. It doesn&apos;t matter which folder you&apos;re in: paste the command in the Terminal and
            press Enter. flowmcp adds the connector to Claude Desktop&apos;s settings for you.
          </>
        ),
        command: "flowmcp install acme claude-desktop",
      };
    }
    return {
      title: t(`Instálalo en ${label}.`, `Install it in ${label}.`),
      body: t(
        <>
          Este paso depende del agente. {label} se configura desde su propia app, así que flowmcp no escribe nada por ti:
          pega el comando y te imprime un bloque de configuración listo para copiar. Pégalo en los ajustes de
          conectores (MCP) de {label}.
        </>,
        <>
          This step depends on the agent. {label} is configured from its own app, so flowmcp doesn&apos;t write anything for you:
          paste the command and it prints a configuration block ready to copy. Paste it into {label}&apos;s connector (MCP)
          settings.
        </>
      ),
      command: `flowmcp install acme ${agent}`,
    };
  })();

  const reopen: Record<SetupAgentId, ReactNode> = {
    "claude-code": t(
      <>
        Si ya tenías Claude Code abierto, ciérralo y vuelve a abrirlo en esa misma carpeta (escribe <SetupInline>claude</SetupInline>).
        Luego escribe <SetupInline>/mcp</SetupInline> — debe aparecer <SetupInline>webflow-acme</SetupInline> en la lista.
      </>,
      <>
        If Claude Code was already open, close it and open it again in that same folder (type <SetupInline>claude</SetupInline>).
        Then type <SetupInline>/mcp</SetupInline> — <SetupInline>webflow-acme</SetupInline> should show up in the list.
      </>
    ),
    "claude-desktop": t(
      <>
        Cierra Claude Desktop por completo (Cmd + Q) y vuelve a abrirlo. El conector <SetupInline>webflow-acme</SetupInline>{" "}
        aparece en la lista de herramientas del chat.
      </>,
      <>
        Quit Claude Desktop completely (Cmd + Q) and open it again. The <SetupInline>webflow-acme</SetupInline> connector{" "}
        shows up in the chat&apos;s tools list.
      </>
    ),
    cursor: t(
      <>
        Reinicia Cursor y abre la carpeta del proyecto. En Settings → MCP debe aparecer{" "}
        <SetupInline>webflow-acme</SetupInline> encendido.
      </>,
      <>
        Restart Cursor and open the project folder. In Settings → MCP, <SetupInline>webflow-acme</SetupInline> should appear
        switched on.
      </>
    ),
    chatgpt: t(
      <>
        Guarda los cambios en la app. El conector <SetupInline>webflow-acme</SetupInline> debe aparecer disponible en tus chats.
      </>,
      <>
        Save the changes in the app. The <SetupInline>webflow-acme</SetupInline> connector should be available in your chats.
      </>
    ),
    codex: t(
      <>
        Reinicia Codex. El conector <SetupInline>webflow-acme</SetupInline> debe aparecer disponible en tu sesión.
      </>,
      <>
        Restart Codex. The <SetupInline>webflow-acme</SetupInline> connector should be available in your session.
      </>
    ),
  };

  return [
    {
      title: t("Instala flowmcp.", "Install flowmcp."),
      body: t(
        <>
          Abre la Terminal (Cmd + Espacio, escribe “Terminal”; en Windows, PowerShell). Pega esto y presiona Enter. Necesitas
          tener Node.js instalado — si no lo tienes, descárgalo en nodejs.org. Esto se hace una sola vez en tu computadora.
        </>,
        <>
          Open the Terminal (Cmd + Space, type “Terminal”; on Windows, PowerShell). Paste this and press Enter. You need
          Node.js installed — if you don&apos;t have it, download it at nodejs.org. You only do this once per computer.
        </>
      ),
      command: "npm install -g @forhuman/flowmcp",
    },
    {
      title: t("Conecta tu proyecto de Webflow.", "Connect your Webflow project."),
      body: t(
        <>
          Cambia <SetupInline>acme</SetupInline> por el nombre de tu proyecto: minúsculas, sin espacios (puedes usar - o _).
          Se abre tu navegador: inicia sesión en Webflow y presiona Allow. flowmcp guarda la sesión por ti — nunca copias
          ni pegas un token.
        </>,
        <>
          Replace <SetupInline>acme</SetupInline> with your project&apos;s name: lowercase, no spaces (you can use - or _).
          Your browser opens: log in to Webflow and press Allow. flowmcp saves the session for you — you never copy or
          paste a token.
        </>
      ),
      command: "flowmcp connect acme",
    },
    installStep,
    {
      title: t(`Abre ${label} y revisa que lo vea.`, `Open ${label} and check it can see it.`),
      body: reopen[agent],
      command: "flowmcp list",
      note: t(
        <>Si no ves tu proyecto, el comando de arriba te muestra qué proyectos tienes conectados y dónde están instalados.</>,
        <>If you don&apos;t see your project, the command above shows which projects you have connected and where they&apos;re installed.</>
      ),
    },
    {
      title: t("Verifica y pídele algo.", "Verify and ask for something."),
      body: t(
        <>
          Corre <SetupInline>flowmcp debug acme</SetupInline> en la Terminal: si algo falló al conectar, te dice qué. Si todo
          está bien, escríbele a tu agente con el nombre del conector — así nunca se confunde de sitio:
        </>,
        <>
          Run <SetupInline>flowmcp debug acme</SetupInline> in the Terminal: if something failed while connecting, it tells you
          what. If all is well, write to your agent using the connector&apos;s name — that way it never mixes up sites:
        </>
      ),
      command: COPY.connectors[lang].prompt,
    },
  ];
}

function SetupCodeBlock({ command }: { command: string }) {
  const { lang } = useFlowmcpLang();
  const st = COPY.setup[lang];
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(command).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    });
  };
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        background: "var(--gray-100)",
        border: "1px solid rgba(0,0,0,0.08)",
        borderRadius: 12,
        padding: "10px 10px 10px 16px",
      }}
    >
      <code
        style={{
          flex: 1,
          minWidth: 0,
          font: "400 13px/1.5 'Inconsolata',monospace",
          color: "var(--black)",
          overflowWrap: "anywhere",
          whiteSpace: "pre-wrap",
        }}
      >
        {command}
      </code>
      <button
        type="button"
        onClick={copy}
        aria-label={st.copyAria}
        style={{
          flexShrink: 0,
          background: copied ? "var(--yellow)" : "var(--black)",
          color: copied ? "var(--black)" : "var(--white)",
          border: 0,
          borderRadius: 8,
          padding: "8px 14px",
          font: "600 12px/1 'Work Sans',sans-serif",
          cursor: "pointer",
          transition: "background 0.2s, color 0.2s",
        }}
      >
        {copied ? st.copied : st.copy}
      </button>
    </div>
  );
}

function FlowmcpSetup() {
  const { lang } = useFlowmcpLang();
  const st = COPY.setup[lang];
  const [agent, setAgent] = useState<SetupAgentId>("claude-code");
  const steps = setupStepsFor(agent, lang);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28, maxWidth: 760, width: "100%", margin: "0 auto" }}>
      <div
        role="tablist"
        aria-label={st.tabs}
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 6,
          padding: 6,
          background: "var(--gray-100)",
          border: "1px solid rgba(0,0,0,0.06)",
          borderRadius: 14,
          alignSelf: "flex-start",
        }}
      >
        {SETUP_AGENTS.map(({ id, label, icon: Icon }) => {
          const active = id === agent;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setAgent(id)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                border: 0,
                borderRadius: 9,
                padding: "9px 14px",
                background: active ? "var(--white)" : "transparent",
                boxShadow: active ? "0 1px 4px rgba(0,0,0,0.12)" : "none",
                font: `${active ? 600 : 500} 14px/1 'Work Sans',sans-serif`,
                color: active ? "var(--black)" : "var(--gray-600)",
                cursor: "pointer",
                transition: "background 0.2s, color 0.2s",
              }}
            >
              <Icon size={14} />
              {label}
            </button>
          );
        })}
      </div>
      <ol key={agent} style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", position: "relative" }}>
        {steps.map((step, i) => (
          <motion.li
            key={step.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.05, ease: [0.33, 1, 0.68, 1] }}
            style={{ display: "flex", gap: 18, position: "relative", paddingBottom: i === steps.length - 1 ? 0 : 16 }}
          >
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
              <span
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: "var(--blue)",
                  color: "var(--white)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  font: "700 14px/1 'Manrope',sans-serif",
                  position: "relative",
                  zIndex: 1,
                }}
              >
                {i + 1}
              </span>
              {i < steps.length - 1 && (
                <span style={{ flex: 1, width: 2, background: "var(--blue-light)", marginTop: 4, marginBottom: -20 }} />
              )}
            </div>
            <div
              style={{
                flex: 1,
                minWidth: 0,
                background: "var(--white)",
                border: "1px solid rgba(0,0,0,0.08)",
                boxShadow: "0 4px 16px rgba(0,0,0,0.04)",
                borderRadius: "var(--radius-md)",
                padding: "20px 22px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <h3 style={{ font: "600 18px/1.3 'Manrope',sans-serif", letterSpacing: "-0.01em", color: "var(--black)", margin: 0 }}>
                {step.title}
              </h3>
              <p style={{ font: "400 14px/1.6 'Work Sans',sans-serif", color: "var(--gray-600)", margin: 0 }}>{step.body}</p>
              <div style={{ height: 1, background: "rgba(0,0,0,0.08)", margin: "4px 0" }} />
              <SetupCodeBlock command={step.command} />
              {step.note && (
                <p style={{ font: "400 13px/1.5 'Work Sans',sans-serif", color: "var(--gray-500)", margin: 0 }}>{step.note}</p>
              )}
            </div>
          </motion.li>
        ))}
      </ol>
      <div style={{ borderTop: "1px solid rgba(0,0,0,0.1)", paddingTop: 20, font: "400 14px/1.6 'Work Sans',sans-serif", color: "var(--gray-600)" }}>
        <strong style={{ color: "var(--black)", fontWeight: 600 }}>{st.mcpLabel}</strong> {st.mcp}
      </div>
    </div>
  );
}

function FlowmcpBody() {
  const { lang } = useFlowmcpLang();
  const hero = COPY.hero[lang];
  const problem = COPY.problem[lang];
  const setup = COPY.setup[lang];
  const connectors = COPY.connectors[lang];
  const security = COPY.security[lang];
  const agencies = COPY.agencies[lang];
  const es = lang === "es";
  return (
    <>
      <section
        id="flowmcp-inicio"
        style={{
          padding: "clamp(32px, 8vw, 64px) 64px clamp(24px, 6vw, 56px) 64px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
          textAlign: "center",
        }}
      >
        <Reveal>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 16px 6px 12px",
              borderRadius: "var(--radius-full)",
              background: "var(--gray-100)",
              boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.08)",
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#35C759", animation: "shs-pulse-dot 2s ease-in-out infinite" }} />
            <span style={{ font: "600 12px/1 'Work Sans',sans-serif", color: "var(--gray-600)" }}>{hero.badge}</span>
          </span>
        </Reveal>
        <Reveal delay={0.06}>
          <h1
            style={{
              font: "400 clamp(32px, 7vw, 52px)/1.15 'Manrope',sans-serif",
              letterSpacing: "-0.03em",
              color: "var(--black)",
              margin: 0,
              maxWidth: 760,
            }}
          >
            {es ? "Un agente de IA." : "One AI agent."}{" "}
            <HeroHighlight>
              <span style={{ fontStyle: "italic", fontWeight: 500, color: "var(--blue)", marginRight: "0.3em", letterSpacing: 0 }}>{es ? "Todos" : "All"}</span>
              {es ? "tus proyectos de Webflow." : "your Webflow projects."}
            </HeroHighlight>
          </h1>
        </Reveal>
        <Reveal delay={0.12}>
          <p style={{ font: "300 clamp(16px, 4vw, 19px)/1.5 'Work Sans',sans-serif", color: "var(--gray-600)", maxWidth: 560, margin: 0 }}>
            {hero.subtitle}
          </p>
        </Reveal>
        <Reveal delay={0.18}>
          <div style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
            <PrincipalButton
              variant="dark"
              onClick={() => window.open("https://github.com/fiorellacisneros/flowmcp", "_blank", "noopener,noreferrer")}
            >
              {hero.github}
            </PrincipalButton>
            <TextButton href="https://www.npmjs.com/package/@forhuman/flowmcp" target="_blank" rel="noopener noreferrer">
              {hero.npm}
            </TextButton>
          </div>
        </Reveal>
        <Reveal delay={0.3} style={{ width: "100%" }}>
          <div className="shs-marquee-bleed" style={{ marginTop: "clamp(24px, 6vw, 56px)" }}>
            <Marquee items={FLOWMCP_AGENTS} />
          </div>
        </Reveal>
      </section>
      <section id="flowmcp-problema" style={{ background: "var(--gray-100)", padding: "clamp(32px, 8vw, 64px) clamp(20px, 6vw, 64px)", display: "flex", flexDirection: "column", gap: 40 }}>
        <Reveal>
          <Header
            kicker={problem.kicker}
            title={problem.title}
            titleStyle={{ maxWidth: "90%" }}
            subtitle={
              <>
                {es ? (
                  <>
                    Cada vez que autorizas el conector oficial de Webflow, le das acceso a <HeroHighlight>un solo workspace</HeroHighlight>. Si trabajas con varios clientes,
                    cambiar de uno a otro significa cerrar sesión y volver a entrar con la cuenta del siguiente.
                  </>
                ) : (
                  <>
                    Every time you authorize Webflow&apos;s official connector, you give it access to <HeroHighlight>a single workspace</HeroHighlight>. If you work with several clients,
                    switching from one to another means logging out and logging back in with the next one&apos;s account.
                  </>
                )}
              </>
            }
            subtitleStyle={{ maxWidth: 760 }}
            align="left"
          />
        </Reveal>
        <Reveal delay={0.08}>
          <div style={{ background: "var(--pure-white)", borderRadius: "var(--radius-md)", border: "1px solid rgba(0,0,0,0.08)", overflow: "hidden" }}>
            <div style={{ display: "flex", flexWrap: "wrap", padding: "14px 28px", gap: 16, background: "var(--gray-100)", borderBottom: "1px solid rgba(0,0,0,0.08)" }}>
              <span style={{ flex: "1 1 200px", font: "600 12px/1 'Inconsolata',monospace", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--gray-500)" }}>
                {problem.colDay}
              </span>
              <span style={{ flex: "1 1 240px", font: "600 12px/1 'Inconsolata',monospace", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--gray-500)" }}>
                {problem.colWithout}
              </span>
              <span style={{ flex: "1 1 240px", font: "600 12px/1 'Inconsolata',monospace", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--blue)" }}>
                {problem.colWith}
              </span>
            </div>
            {problem.story.map((row, i) => (
              <div
                key={row.time}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 16,
                  padding: "24px 28px",
                  borderTop: i === 0 ? "none" : "1px solid rgba(0,0,0,0.08)",
                }}
              >
                <div style={{ flex: "1 1 200px", display: "flex", flexDirection: "column", gap: 6 }}>
                  <span style={{ font: "600 13px/1 'Inconsolata',monospace", color: "var(--blue)" }}>{row.time}</span>
                  <span style={{ font: "400 18px/1.3 'Manrope',sans-serif", letterSpacing: "-0.01em", color: "var(--black)" }}>{row.event}</span>
                </div>
                <p style={{ flex: "1 1 240px", margin: 0, font: "400 14px/1.6 'Work Sans',sans-serif", color: "var(--gray-600)" }}>{row.without}</p>
                <p style={{ flex: "1 1 240px", margin: 0, font: "400 14px/1.6 'Work Sans',sans-serif", color: "var(--black)" }}>{row.with}</p>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.12}>
          <p style={{ margin: 0, paddingTop: 20, borderTop: "1px solid rgba(0,0,0,0.1)", font: "400 14px/1.6 'Work Sans',sans-serif", color: "var(--gray-600)", maxWidth: 760 }}>
            <strong style={{ color: "var(--black)", fontWeight: 600 }}>{problem.whyLabel}</strong> {problem.why}
          </p>
        </Reveal>
      </section>
      <section id="flowmcp-como-funciona" style={{ margin: "0 clamp(20px, 6vw, 64px)", padding: "clamp(32px, 8vw, 64px) 0", borderTop: "1px solid rgba(0,0,0,0.1)", display: "flex", flexDirection: "column", gap: 40 }}>
        <Reveal>
          <Header kicker={setup.kicker} title={setup.title} subtitle={setup.subtitle} align="center" subtitleStyle={{ maxWidth: 560, fontSize: 18 }} />
        </Reveal>
        <Reveal delay={0.08}>
          <FlowmcpSetup />
        </Reveal>
        <Reveal delay={0.1} style={{ display: "flex", justifyContent: "center" }}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            {COPY.microFeatures[lang].map((f) => (
              <Tag key={f}>{f}</Tag>
            ))}
          </div>
        </Reveal>
      </section>
      <section id="flowmcp-hablar-agente" style={{ background: "var(--gray-100)", padding: "clamp(32px, 8vw, 64px) 64px", display: "flex", flexDirection: "column", gap: 32 }}>
        <Reveal>
          <Header
            kicker={connectors.kicker}
            title={
              es ? (
                <>
                  Cada sitio queda con su propio<HeroHighlight>nombre de conector</HeroHighlight>
                </>
              ) : (
                <>
                  Every site gets its own<HeroHighlight>connector name</HeroHighlight>
                </>
              )
            }
            titleStyle={{ maxWidth: "90%" }}
            subtitle={connectors.subtitle}
            subtitleStyle={{ maxWidth: 760 }}
            align="left"
          />
        </Reveal>
        <Reveal delay={0.1}>
          <div
            style={{
              background: "var(--black)",
              borderRadius: 20,
              padding: "20px 20px 16px",
              maxWidth: 620,
              boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
              display: "flex",
              flexDirection: "column",
              gap: 18,
            }}
          >
            <p style={{ font: "300 18px/1.5 'Work Sans',sans-serif", color: "var(--white)", margin: 0 }}>
              {connectors.prompt}
            </p>
            <div style={{ height: 40 }} />
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span
                style={{
                  font: "400 18px/1 'Work Sans',sans-serif",
                  color: "rgba(247,247,247,0.6)",
                }}
              >
                +
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span style={{ font: "400 14px/1 'Work Sans',sans-serif", color: "rgba(247,247,247,0.55)", display: "flex", alignItems: "center", gap: 4 }}>
                  Claude Code
                  <span style={{ fontSize: 10 }}>⌄</span>
                </span>
                <MicrophoneIcon size={16} color="rgba(247,247,247,0.5)" />
                <span
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 10,
                    background: "var(--yellow)",
                    color: "var(--black)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    font: "700 14px/1 'Work Sans',sans-serif",
                    flexShrink: 0,
                  }}
                >
                  ↑
                </span>
              </div>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.16}>
          <p style={{ font: "300 15px/1.6 'Work Sans',sans-serif", color: "var(--gray-500)", maxWidth: 560, margin: 0 }}>
            {connectors.note}
          </p>
        </Reveal>
      </section>
      <section id="flowmcp-seguridad" style={{ background: "var(--black)", padding: "clamp(32px, 8vw, 64px) 64px", display: "flex", flexDirection: "column", gap: 20 }}>
        <Reveal>
          <Header
            kicker={security.kicker}
            kickerColor="var(--yellow)"
            title={security.title}
            titleStyle={{ maxWidth: "90%" }}
            subtitle={
              es ? (
                <>
                  Ningún comando de flowmcp acepta o imprime un token de API. Se guarda cifrado en Keychain de macOS, o vive en una sesión OAuth
                  aislada — tu agente de IA solo ve el resultado de cada comando,<ManifiestoHighlight>nunca la credencial</ManifiestoHighlight>.
                </>
              ) : (
                <>
                  No flowmcp command accepts or prints an API token. It&apos;s stored encrypted in the macOS Keychain, or lives in an isolated
                  OAuth session — your AI agent only sees each command&apos;s output,<ManifiestoHighlight>never the credential</ManifiestoHighlight>.
                </>
              )
            }
            subtitleStyle={{ maxWidth: 760 }}
            align="left"
            color="var(--white)"
          />
        </Reveal>
      </section>
      <section id="flowmcp-agencias" style={{ padding: "clamp(32px, 8vw, 64px) 64px", display: "flex", flexDirection: "column", gap: 20 }}>
        <Reveal>
          <Header
            kicker={agencies.kicker}
            title={
              es ? (
                <>
                  Un cliente,<HeroHighlight>una conexión aislada</HeroHighlight>
                </>
              ) : (
                <>
                  One client,<HeroHighlight>one isolated connection</HeroHighlight>
                </>
              )
            }
            titleStyle={{ maxWidth: "90%" }}
            subtitle={agencies.subtitle}
            subtitleStyle={{ maxWidth: 760 }}
            align="left"
          />
        </Reveal>
      </section>
      <section style={{ padding: "0 64px clamp(24px, 6vw, 40px) 64px" }}>
        <Reveal>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/forhuman-lab/flowmcp-shipstudio-prompt.png"
            alt={COPY.promptImageAlt[lang]}
            loading="lazy"
            style={{
              width: "100%",
              aspectRatio: "1904 / 760",
              objectFit: "cover",
              borderRadius: "var(--radius-md)",
              display: "block",
              boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
            }}
          />
        </Reveal>
      </section>
      <section
        id="flowmcp-cta"
        style={{
          background: "var(--black)",
          borderRadius: "var(--radius-md)",
          margin: "0 clamp(20px, 6vw, 64px) clamp(40px, 8vw, 80px)",
          padding: "clamp(32px, 8vw, 64px) 40px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
        }}
      >
        <Reveal style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center" }}>
          <h2 style={{ font: "400 clamp(26px, 6.5vw, 40px)/1.15 'Manrope',sans-serif", letterSpacing: "-0.03em", color: "var(--white)", margin: 0 }}>
            {COPY.cta[lang].title}
          </h2>
          <p style={{ font: "300 16px/1.4 'Work Sans',sans-serif", color: "rgba(255,255,255,0.75)", margin: 0, maxWidth: 480 }}>
            npm install -g @forhuman/flowmcp
          </p>
        </Reveal>
        <Reveal delay={0.04}>
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6, color: "rgba(255,255,255,0.6)", font: "500 12px/1 'Work Sans',sans-serif" }}>
              <AppleIcon size={13} /> macOS
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 6, color: "rgba(255,255,255,0.6)", font: "500 12px/1 'Work Sans',sans-serif" }}>
              <LinuxIcon size={13} /> Linux
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 6, color: "rgba(255,255,255,0.6)", font: "500 12px/1 'Work Sans',sans-serif" }}>
              <WindowsIcon size={13} /> Windows
            </span>
          </div>
        </Reveal>
        <Reveal delay={0.06}>
          <div style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
            <PrincipalButton
              variant="primary"
              onClick={() => window.open("https://github.com/fiorellacisneros/flowmcp", "_blank", "noopener,noreferrer")}
            >
              {COPY.cta[lang].github}
            </PrincipalButton>
            <TextButton
              href="https://buymeacoffee.com/fiocisneros"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--white)" }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <CoffeeIcon size={16} />
                Buy me a coffee
              </span>
            </TextButton>
          </div>
        </Reveal>
      </section>
      <SiteFooter lang={lang} />
    </>
  );
}

function StatIcon({ kind, color, size = 32 }: { kind: "live" | "graduate" | "layers"; color: string; size?: number }) {
  if (kind === "live") {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="3.2" fill={color} />
        <path d="M10.5 10.5C8.5 12.5 8.5 19.5 10.5 21.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M21.5 10.5C23.5 12.5 23.5 19.5 21.5 21.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M6.5 6.5C2.83 10.83 2.83 21.17 6.5 25.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
        <path d="M25.5 6.5C29.17 10.83 29.17 21.17 25.5 25.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
      </svg>
    );
  }
  if (kind === "graduate") {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <path d="M16 8L29 14L16 20L3 14L16 8Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M9 17V23C9 23 12 26 16 26C20 26 23 23 23 23V17" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M27 15V22" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <path d="M16 5L28 11L16 17L4 11L16 5Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M4 16.5L16 22.5L28 16.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 22L16 28L28 22" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const STAT_VARIANTS: Record<"yellow" | "blue" | "light", { bg: string; text: string; sub: string }> = {
  yellow: { bg: "var(--yellow)", text: "var(--black)", sub: "rgba(13,13,13,0.65)" },
  blue: { bg: "var(--blue)", text: "var(--white)", sub: "rgba(247,247,247,0.7)" },
  light: { bg: "var(--white)", text: "var(--black)", sub: "var(--gray-600)" },
};

function StatCard({
  value,
  label,
  variant,
  icon,
  rotate = 0,
}: {
  value: string;
  label: string;
  variant: "yellow" | "blue" | "light";
  icon: "live" | "graduate" | "layers";
  rotate?: number;
}) {
  const c = STAT_VARIANTS[variant];
  return (
    <motion.div
      initial={{ rotate }}
      whileHover={{ rotate: 0, scale: 1.04, y: -8 }}
      transition={{ type: "spring", stiffness: 220, damping: 18 }}
      style={{
        background: c.bg,
        borderRadius: "var(--radius-md)",
        padding: "32px 28px 28px",
        display: "flex",
        flexDirection: "column",
        gap: 8,
        boxSizing: "border-box",
        minWidth: 200,
        boxShadow: "0 20px 40px rgba(13,13,13,0.18)",
      }}
    >
      <StatIcon kind={icon} color={c.text} />
      <span style={{ font: "700 clamp(48px, 10vw, 88px)/1 'Manrope',sans-serif", letterSpacing: "-0.04em", color: c.text, marginTop: 4 }}>
        {value}
      </span>
      <span style={{ font: "400 16px/1.3 'Work Sans',sans-serif", color: c.text, maxWidth: 220 }}>{label}</span>
    </motion.div>
  );
}

function FinderBody() {
  return (
    <>
      <section id="nosotras" style={{ padding: "clamp(40px, 9vw, 80px) 64px", display: "flex", flexDirection: "column", gap: 24 }}>
        <span style={{ font: "600 13px/1 'Inconsolata',monospace", letterSpacing: "0.1em", color: "var(--gray-500)", textTransform: "uppercase" }}>
          Nuestra historia
        </span>
        <h1 style={{ font: "400 clamp(32px, 8.5vw, 52px)/1.15 'Manrope',sans-serif", letterSpacing: "-0.03em", color: "var(--black)", margin: 0, maxWidth: 820 }}>
          Construimos, enseñamos y ahora experimentamos: <span style={{ fontStyle: "italic", color: "var(--blue)" }}>así es forHuman Lab.</span>
        </h1>
        <p style={{ font: "300 clamp(16px, 4vw, 22px)/1.4 'Work Sans',sans-serif", color: "var(--black)", maxWidth: 720, margin: 0 }}>
          forHuman Studio es la primera agencia en Perú certificada como Webflow Expert y Webflow Educator. Construimos sitios para decenas de marcas — y de ahí nació superHuman School, nuestra forma de enseñar lo que sabíamos hacer.
        </p>
        <p style={{ font: "300 clamp(15px, 4vw, 20px)/1.4 'Work Sans',sans-serif", color: "var(--gray-500)", maxWidth: 720, margin: 0 }}>
          forHuman Lab nace después, sin reemplazar nada de eso. En una industria donde la IA cambia cada mes, quedarnos con lo que ya sabemos no es una opción — hay que probar cosas antes de que alguien más lo haga. Ahí construimos herramientas y productos, como flowmcp, antes de llevarlos a nuestros clientes.
        </p>
      </section>
      <section
        id="cifras"
        style={{
          background: "var(--blue-light)",
          padding: "clamp(40px, 9vw, 80px) 64px",
          display: "flex",
          flexDirection: "column",
          gap: "clamp(28px, 6vw, 40px)",
        }}
      >
        <Reveal>
          <Header
            kicker="En números"
            title="Resultados que hablan por nosotras"
            subtitle="Cifras reales de las primeras generaciones de superHuman School."
            align="left"
            kickerColor="var(--blue)"
            style={{ gap: 16 }}
          />
        </Reveal>
        <RevealGroup
          style={{ display: "flex", flexWrap: "wrap", gap: "clamp(20px, 4vw, 32px)", justifyContent: "center", alignItems: "flex-end", padding: "12px 0 24px" }}
        >
          <StatCard value="100%" label="Estudiantes practicando en vivo" variant="yellow" icon="live" rotate={-4} />
          <StatCard value="+200" label="Builders graduados en LATAM" variant="blue" icon="graduate" rotate={3} />
          <StatCard value="+30" label="Charlas, workshops y talleres de no-code, diseño e IA" variant="light" icon="layers" rotate={-2} />
        </RevealGroup>
      </section>
      <TestimonialsSection items={WEBFLOW_TESTIMONIALS} />
      <section id="mentores" className="shs-mentores-row" style={{ background: "var(--black)", padding: "clamp(40px, 9vw, 80px) 64px", display: "flex", gap: 48, flexWrap: "nowrap", alignItems: "center" }}>
        <Reveal style={{ flex: "1 1 320px", minWidth: 0 }}>
          <Header
            kicker="Quiénes te enseñan"
            kickerColor="rgba(255,255,255,0.6)"
            title="Aprende de Webflow Educators certificadas"
            subtitle="Mentoras activas en la industria, enseñando lo que aplican todos los días."
            align="left"
            color="var(--white)"
          />
        </Reveal>
        <RevealGroup style={{ display: "flex", gap: 24, flexWrap: "nowrap", flexShrink: 0, minWidth: 0 }}>
          <MomentumCard
            style={{ width: 260, borderRadius: "var(--radius-md)", overflow: "hidden", position: "relative" }}
            onClick={() => openMentorWhatsApp("936098806", "Fio")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/forhuman-lab/fio-cisneros.jpg" alt="Fiorella Cisneros" loading="lazy" style={{ width: "100%", aspectRatio: "4 / 5", objectFit: "cover", display: "block" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "24px 20px", background: "linear-gradient(0deg, rgba(0,0,0,0.75), transparent)" }}>
              <div style={{ font: "500 20px/1 'Manrope',sans-serif", color: "var(--white)" }}>Fiorella Cisneros</div>
              <div style={{ font: "300 13px/1 'Work Sans',sans-serif", color: "rgba(255,255,255,0.8)" }}>Webflow Educator</div>
            </div>
          </MomentumCard>
          <MomentumCard
            style={{ width: 260, borderRadius: "var(--radius-md)", overflow: "hidden", position: "relative" }}
            onClick={() => openMentorWhatsApp("937845233", "Dani")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/forhuman-lab/mentor-1.jpg" alt="Danitza Rosas" loading="lazy" style={{ width: "100%", aspectRatio: "4 / 5", objectFit: "cover", display: "block" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "24px 20px", background: "linear-gradient(0deg, rgba(0,0,0,0.75), transparent)" }}>
              <div style={{ font: "500 20px/1 'Manrope',sans-serif", color: "var(--white)" }}>Danitza Rosas</div>
              <div style={{ font: "300 13px/1 'Work Sans',sans-serif", color: "rgba(255,255,255,0.8)" }}>Webflow Designer</div>
            </div>
          </MomentumCard>
        </RevealGroup>
      </section>
      <SiteFooter />
    </>
  );
}

function FotosSection({ id, title, count, photos = REAL_PHOTOS }: { id: string; title: string; count: number; photos?: string[] }) {
  return (
    <div id={id} style={{ padding: "16px 20px 28px" }}>
      <div style={{ position: "relative", borderRadius: 16, overflow: "hidden", marginBottom: 14, aspectRatio: "16 / 8" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photos[0]} alt={title} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.6), transparent 60%)" }} />
        <div style={{ position: "absolute", left: 16, bottom: 12, color: "#F7F7F7" }}>
          <div style={{ font: "700 22px/1 'Manrope',sans-serif" }}>{title}</div>
          <div style={{ font: "400 12px/1 'Work Sans',sans-serif", opacity: 0.85 }}>{count} fotos</div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
        {Array.from({ length: count }).map((_, i) => (
          <PhotoSlot key={i} index={i} photos={photos} />
        ))}
      </div>
    </div>
  );
}

function FotosBody() {
  return (
    <>
      <FotosSection id="favoritos" title="Favoritos" count={6} photos={FAVORITOS_PHOTOS} />
      <FotosSection id="mascotas" title="Mascotas" count={6} photos={MASCOTAS_PHOTOS} />
      <FotosSection id="recientes" title="Reciente" count={6} photos={RECIENTES_PHOTOS} />
      <div style={{ height: 24 }} />
    </>
  );
}

const SPOTIFY_PLAYLIST_URL = "https://open.spotify.com/embed/playlist/1B4v3p7vMeE1GVJBMjd1Ft?utm_source=generator&theme=0";

function SpotifyBody() {
  return (
    <div style={{ height: "100%", display: "flex", background: "#0D0D0D", padding: 24, boxSizing: "border-box", overflowY: "auto" }}>
      <iframe
        title="Playlist de Spotify"
        style={{ borderRadius: 12, border: 0, flex: 1, minHeight: 352 }}
        src={SPOTIFY_PLAYLIST_URL}
        width="100%"
        height="100%"
        allowFullScreen
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
      />
    </div>
  );
}

const FULL_MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

function formatNotesDateTime(date: Date) {
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${date.getDate()} de ${FULL_MONTHS[date.getMonth()]} de ${date.getFullYear()}, ${hours}:${minutes}`;
}

function SelectHighlight({
  children,
  className,
  dotColor,
  dotRatio = 0.55,
}: {
  children: ReactNode;
  className: string;
  dotColor: string;
  /** Dot diameter as a fraction of the highlighted text's own font-size (not the page's). */
  dotRatio?: number;
}) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    let rafId = 0;

    // The dots are absolutely positioned inside `wrapRef` (a normal, in-flow
    // element) instead of fixed + portaled to document.body. That means
    // scrolling moves them via the browser's own compositor, in the exact
    // same step as the text — no per-frame JS repositioning to keep in sync,
    // so there's no possible lag/glitch during scroll. The rAF loop below
    // still runs, but only to catch real layout changes (line-wrap, resize,
    // reveal animations); since it computes the dots' position *relative to
    // wrapRef* (not the viewport), a stale read during fast scroll still
    // lands in the right place — the scroll offset cancels out on both sides
    // of the subtraction.
    const measure = () => {
      const wrap = wrapRef.current;
      const text = textRef.current;
      const [startDot, endDot] = dotRefs.current;
      if (!wrap || !text || !startDot || !endDot) {
        rafId = requestAnimationFrame(measure);
        return;
      }
      // Browsers position absolute children of an inline element that wraps
      // across multiple lines relative to its *first* line fragment — not
      // the union bounding box getBoundingClientRect() would return. Reading
      // getClientRects()[0] matches that same reference point, so the dots
      // land correctly even when the highlighted phrase spans two lines.
      const wrapRect = wrap.getClientRects()[0] ?? wrap.getBoundingClientRect();
      // Ignore degenerate/zero-size fragments some browsers emit at wrap points.
      const rects = Array.from(text.getClientRects()).filter((r) => r.width > 0.5 && r.height > 0.5);
      if (rects.length) {
        const first = rects[0];
        const last = rects[rects.length - 1];
        const fontSize = parseFloat(getComputedStyle(text).fontSize) || 16;
        const size = fontSize * dotRatio;
        // iOS-style handles: start knob sits above the top of its line,
        // end knob sits below the bottom of its line.
        startDot.style.display = "block";
        startDot.style.left = `${first.left - wrapRect.left}px`;
        startDot.style.top = `${first.top - wrapRect.top}px`;
        startDot.style.width = `${size}px`;
        startDot.style.height = `${size}px`;
        endDot.style.display = "block";
        endDot.style.left = `${last.right - wrapRect.left}px`;
        endDot.style.top = `${last.bottom - wrapRect.top}px`;
        endDot.style.width = `${size}px`;
        endDot.style.height = `${size}px`;
      } else {
        // Text collapsed to zero size (e.g. a closed accordion/FAQ) — hide the
        // dots immediately instead of leaving them frozen at their last spot.
        startDot.style.display = "none";
        endDot.style.display = "none";
      }
      // Keep tracking continuously: the highlighted text sits inside animated
      // (Framer Motion) wrappers that move via transform, which resize/scroll
      // listeners never fire for — a rAF loop is the only reliable way to stay
      // pinned to the text through reveal animations and line-wrap changes.
      rafId = requestAnimationFrame(measure);
    };

    rafId = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(rafId);
  }, [children, dotRatio]);

  const dotStyle: CSSProperties = {
    position: "absolute",
    display: "none",
    transform: "translate(-50%, -50%)",
    borderRadius: "50%",
    background: dotColor,
    pointerEvents: "none",
    zIndex: 5,
  };

  return (
    <span ref={wrapRef} style={{ position: "relative", display: "inline" }}>
      <span ref={textRef} className={className}>
        {children}
      </span>
      <span ref={(el) => { dotRefs.current[0] = el; }} style={dotStyle} />
      <span ref={(el) => { dotRefs.current[1] = el; }} style={dotStyle} />
    </span>
  );
}

function ManifiestoHighlight({ children }: { children: ReactNode }) {
  return (
    <SelectHighlight className="shs-ios-select" dotColor="var(--yellow)" dotRatio={0.65}>
      {children}
    </SelectHighlight>
  );
}

function HeroKicker({ children }: { children: ReactNode }) {
  return (
    <p
      style={{
        font: "300 clamp(15px, 4vw, 17px)/1.5 'Work Sans',sans-serif",
        color: "var(--gray-600)",
        margin: 0,
        maxWidth: 640,
      }}
    >
      {children}
    </p>
  );
}

function HeroBig({ children }: { children: ReactNode }) {
  return (
    <p
      style={{
        font: "700 clamp(30px, 9vw, 60px)/1.05 'Manrope',sans-serif",
        letterSpacing: "-0.01em",
        textTransform: "uppercase",
        color: "var(--black)",
        margin: 0,
        maxWidth: 900,
      }}
    >
      {children}
    </p>
  );
}

function HeroHighlight({ children }: { children: ReactNode }) {
  return (
    <SelectHighlight className="shs-ios-select-blue" dotColor="var(--blue)" dotRatio={0.42}>
      {children}
    </SelectHighlight>
  );
}

function StripeTag() {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "6px 16px",
        borderRadius: 4,
        background: "var(--blue-light)",
        color: "var(--blue)",
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2m0 14H4v-6h16zm0-10H4V6h16z" />
      </svg>
      <span style={{ font: "300 14px/1 'Work Sans',sans-serif" }}>
        Pago seguro vía Stripe<span className="shs-desktop-only"> (Tarjetas de crédito o débito)</span>
      </span>
    </div>
  );
}

function HeroPunchBlock({ kicker, headline }: { kicker: ReactNode; headline: ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <HeroKicker>{kicker}</HeroKicker>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/forhuman-lab/hero-ai-detection.png"
        alt="Detección de personas con IA, superpuesta sobre una foto de un cruce peatonal"
        style={{ width: "100%", height: "clamp(200px, 55vw, 480px)", objectFit: "cover", objectPosition: "top", borderRadius: "var(--radius-md)" }}
      />
      <HeroBig>{headline}</HeroBig>
    </div>
  );
}

function ManifiestoBody({ now, compact = false }: { now: Date | null; compact?: boolean }) {
  const pad = compact ? "16px 20px 40px" : "24px 56px 64px";
  return (
    <div style={{ padding: pad, display: "flex", flexDirection: "column", gap: compact ? 24 : 30, maxWidth: 720 }}>
      <span style={{ font: "400 13px/1 'Work Sans',sans-serif", color: "rgba(247,247,247,0.5)", textAlign: "center" }}>
        {now ? formatNotesDateTime(now) : ""}
      </span>
      <h1
        style={{
          fontFamily: "'Manrope', sans-serif",
          fontWeight: 700,
          fontSize: compact ? 26 : 38,
          lineHeight: 1.15,
          letterSpacing: "-0.01em",
          color: "#F7F7F7",
          margin: 0,
        }}
      >
        Aprender se aprende haciendo.
      </h1>
      <p style={{ font: `300 ${compact ? 15 : 18}px/1.6 'Work Sans',sans-serif`, color: "rgba(247,247,247,0.9)", margin: 0 }}>
        Creemos que el mejor diseño no se enseña con slides, se enseña construyendo. superHuman School nace de forHuman Studio: la misma agencia que factura, entrega y se equivoca en proyectos reales — ahora enseñando lo que de verdad usamos, no lo que se ve bien en un curso.
      </p>
      <p style={{ font: `300 ${compact ? 15 : 18}px/1.6 'Work Sans',sans-serif`, color: "rgba(247,247,247,0.9)", margin: 0 }}>
        No queremos graduados con certificado. Queremos builders con criterio: personas que salgan de acá sabiendo defender una decisión de diseño, no solo ejecutarla. Por eso cada camp lo dan quienes hoy mismo siguen
        <ManifiestoHighlight>trabajando con clientes reales, no solo enseñando teoría</ManifiestoHighlight>.
      </p>
      <p style={{ font: `300 ${compact ? 15 : 18}px/1.6 'Work Sans',sans-serif`, color: "rgba(247,247,247,0.9)", margin: 0 }}>
        En un mercado saturado de cursos grabados y certificados de fin de semana, el diferencial ya no es la herramienta, es el criterio. La IA acelera el build — la usamos todos los días en forHuman Studio — pero no reemplaza saber qué necesita un cliente, ni defender una decisión cuando algo no sale como el tutorial. Por eso no formamos gente que sepa apretar botones: formamos
        <ManifiestoHighlight>gente menos reemplazable</ManifiestoHighlight>.
      </p>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", marginTop: compact ? 8 : 24 }}>
        <span style={{ font: `400 ${compact ? 30 : 38}px/1 'Reenie Beanie',cursive`, color: "#F7F7F7" }}>Dani y Fio</span>
      </div>
    </div>
  );
}

function ContactIcon({ contact, size = 64 }: { contact: WhatsAppContact; size?: number }) {
  const badge = Math.round(size * 0.37);
  return (
    <>
      <div style={{ position: "relative", width: size, height: size }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={contact.photo} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover" }} alt={contact.name} loading="lazy" />
        <div
          style={{
            position: "absolute",
            bottom: -3,
            right: -3,
            width: badge,
            height: badge,
            borderRadius: Math.round(badge * 0.3),
            background: "url(/forhuman-lab/icon-whatsapp.svg) center / cover no-repeat",
            boxShadow: "0 2px 6px rgba(0,0,0,0.4)",
          }}
        />
      </div>
      <span
        style={{
          font: "400 11px/1.2 'Work Sans',sans-serif",
          color: "#F7F7F7",
          textShadow: "0 1px 3px rgba(0,0,0,0.6)",
          textAlign: "center",
          maxWidth: "100%",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {contact.name}
      </span>
    </>
  );
}

const dockIconBase: CSSProperties = { width: 56, height: 56, borderRadius: 14, cursor: "pointer", position: "relative" };

function DockTooltip({ label }: { label: string }) {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 80,
        left: "50%",
        transform: "translateX(-50%)",
        background: "rgba(30,30,30,0.92)",
        backdropFilter: "blur(10px)",
        color: "#F7F7F7",
        font: "400 13px/1 'Work Sans',sans-serif",
        padding: "8px 14px",
        borderRadius: 9,
        whiteSpace: "nowrap",
        boxShadow: "0 6px 18px rgba(0,0,0,0.35)",
        zIndex: 5,
      }}
    >
      {label}
      <div
        style={{
          position: "absolute",
          top: "100%",
          left: "50%",
          transform: "translateX(-50%)",
          width: 0,
          height: 0,
          borderLeft: "6px solid transparent",
          borderRight: "6px solid transparent",
          borderTop: "6px solid rgba(30,30,30,0.92)",
        }}
      />
    </div>
  );
}

const DOCK_MAGNIFY_RADIUS = 85;
const DOCK_MAGNIFY_MAX_SCALE = 1.22;
const DOCK_MAGNIFY_LIFT = 10;

function DockIcon({
  label,
  hoverId,
  hovered,
  onHover,
  onClick,
  open = false,
  mouseX,
  children,
}: {
  label: string;
  hoverId: HoverId;
  hovered: HoverId;
  onHover: (v: HoverId) => void;
  onClick?: () => void;
  open?: boolean;
  mouseX: number | null;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  const handleTap = () => {
    if (onClick) {
      onClick();
      return;
    }
    // No onClick means this is a "coming soon" icon: tap/click shows the
    // tooltip briefly so mobile (no hover) still gets the message.
    onHover(hoverId);
    window.setTimeout(() => onHover(null), 1600);
  };

  useEffect(() => {
    const updateScale = () => {
      if (mouseX === null || !ref.current) {
        setScale(1);
        return;
      }
      const rect = ref.current.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const distance = Math.abs(mouseX - center);
      const linear = Math.max(0, 1 - distance / DOCK_MAGNIFY_RADIUS);
      const falloff = linear * linear;
      setScale(1 + falloff * (DOCK_MAGNIFY_MAX_SCALE - 1));
    };
    updateScale();
  }, [mouseX]);

  return (
    <div style={{ position: "relative" }} onMouseEnter={() => onHover(hoverId)} onMouseLeave={() => onHover(null)}>
      {hovered === hoverId && <DockTooltip label={label} />}
      <motion.div
        ref={ref}
        className="shs-dock-icon"
        onClick={handleTap}
        animate={{ scale, y: -(scale - 1) * DOCK_MAGNIFY_LIFT }}
        whileTap={{ scale: scale * 0.9 }}
        transition={{ type: "spring", stiffness: 320, damping: 20, mass: 0.6 }}
        style={dockIconBase}
      >
        {children}
      </motion.div>
      {open && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: -7,
            transform: "translateX(-50%)",
            width: 4,
            height: 4,
            borderRadius: "50%",
            background: "#F7F7F7",
          }}
        />
      )}
    </div>
  );
}

const MENU_BAR_DAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MENU_BAR_MONTHS = [
  "ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic",
];

function formatMenuBarDateTime(date: Date) {
  const day = MENU_BAR_DAYS[date.getDay()];
  const month = MENU_BAR_MONTHS[date.getMonth()];
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${day} ${date.getDate()} ${month}  ${hours}:${minutes}`;
}

function MacDesktopExperienceInner() {
  const { lang } = useFlowmcpLang();
  const [isMobile, setIsMobile] = useState(false);
  const [openApp, setOpenApp] = useState<AppId>("flowmcp");
  const [loadingApp, setLoadingApp] = useState<AppId>(null);
  const [closingApp, setClosingApp] = useState<AppId>(null);
  const [hoveredApp, setHoveredApp] = useState<HoverId>(null);
  const [dockMouseX, setDockMouseX] = useState<number | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [folderPos, setFolderPos] = useState({ x: 0, y: 52 });
  const [, setContactPositions] = useState(
    WHATSAPP_CONTACTS.map((_, i) => ({ x: 0, y: 168 + i * 116 }))
  );
  const [finderSidebarOpen, setFinderSidebarOpen] = useState(false);
  const [finderSection, setFinderSection] = useState("nosotras");
  const [figmaSidebarOpen, setFigmaSidebarOpen] = useState(false);
  const [figmaSection, setFigmaSection] = useState("figma-inicio");
  const [webflowSidebarOpen, setWebflowSidebarOpen] = useState(false);
  const [webflowSection, setWebflowSection] = useState("webflow-inicio");
  const [flowmcpSidebarOpen, setFlowmcpSidebarOpen] = useState(false);
  const [flowmcpFullscreen, setFlowmcpFullscreen] = useState(false);
  const [flowmcpSection, setFlowmcpSection] = useState("flowmcp-inicio");
  const [fotosSidebarOpen, setFotosSidebarOpen] = useState(false);
  const [fotosSection, setFotosSection] = useState("favoritos");

  const goToSection = (setActive: (id: string) => void, id: string) => {
    setActive(id);
    smoothScrollToId(id);
  };

  useEffect(() => {
    const openDesktopSidebars = () => {
      if (window.innerWidth < 860) return;
      setFinderSidebarOpen(true);
      setFigmaSidebarOpen(true);
      setWebflowSidebarOpen(true);
      setFotosSidebarOpen(true);
    };
    openDesktopSidebars();
  }, []);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 860);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const position = () => {
      const w = window.innerWidth;
      setFolderPos({ x: w - 168, y: 56 });
      setContactPositions([
        { x: w - 360, y: 220 },
        { x: w - 150, y: 320 },
      ]);
    };
    position();
    window.addEventListener("resize", position);
    return () => window.removeEventListener("resize", position);
  }, []);

  useEffect(() => {
    const tickNow = () => setNow(new Date());
    tickNow();
    const tick = setInterval(tickNow, 1000 * 30);
    return () => clearInterval(tick);
  }, []);

  // Weather for Lima, always. No location prompt: forHuman is based in Lima, so we don't ask the visitor for anything.
  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=-12.0464&longitude=-77.0428&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto",
          { signal: controller.signal }
        );
        const data = await res.json();
        setWeather({
          city: "Lima",
          temp: Math.round(data.current.temperature_2m),
          max: Math.round(data.daily.temperature_2m_max[0]),
          min: Math.round(data.daily.temperature_2m_min[0]),
          code: data.current.weather_code,
        });
      } catch {
        if (!controller.signal.aborted) setWeather(FALLBACK_WEATHER);
      }
    })();
    return () => controller.abort();
  }, []);

  const openWhatsApp = (contact: WhatsAppContact) => {
    const text = encodeURIComponent(`Hola ${contact.firstName}, me interesa el curso en vivo`);
    window.open(`https://api.whatsapp.com/send/?phone=%2B${contact.phone}&text=${text}&type=phone_number&app_absent=0`, "_blank", "noopener,noreferrer");
  };

  const closeApp = () => {
    setLoadingApp(null);
    if (!openApp) return;
    setClosingApp(openApp);
    setOpenApp(null);
    setFlowmcpFullscreen(false);
    window.setTimeout(() => setClosingApp(null), 220);
  };

  const openWindow = (id: Exclude<AppId, null>) => {
    if (id !== "photos") {
      setOpenApp(id);
      return;
    }
    setLoadingApp(id);
    setOpenApp(null);
    window.setTimeout(() => {
      setOpenApp(id);
      setLoadingApp(null);
    }, 700);
  };

  const windowTitles: Record<Exclude<AppId, null>, string> = {
    figma: "superHuman — Figma Camp",
    webflow: "superHuman — Webflow Camp",
    flowmcp: "flowmcp",
    finder: "Finder — forHuman",
    photos: "Fotos",
    notas: "Manifiesto.txt",
    spotify: "Spotify — Playlist",
  };

  // ---- Menu bar: shows the active app's name and working menus ----
  const { setLang } = useFlowmcpLang();
  const es = lang === "es";
  const L = (esText: string, enText: string) => (es ? esText : enText);
  const APP_NAMES: Record<Exclude<AppId, null>, string> = {
    figma: "Figma Camp",
    webflow: "Webflow Camp",
    flowmcp: "flowmcp",
    finder: "Finder",
    photos: L("Fotos", "Photos"),
    notas: L("Notas", "Notes"),
    spotify: "Spotify",
  };
  const menuAppName = openApp ? APP_NAMES[openApp] : "forHuman Lab";
  const openLink = (url: string) => window.open(url, "_blank", "noopener,noreferrer");
  const sep: MenuEntry = { kind: "separator" };
  const closeEntry: MenuEntry = { kind: "item", label: L("Cerrar ventana", "Close window"), shortcut: "⌘W", onSelect: closeApp };
  const menuBarMenus: MenuDef[] = [
    {
      label: L("Archivo", "File"),
      entries:
        openApp === "flowmcp"
          ? [
              { kind: "item", label: L("Ver en GitHub", "View on GitHub"), onSelect: () => openLink("https://github.com/fiorellacisneros/flowmcp") },
              { kind: "item", label: L("Ver en npm", "View on npm"), onSelect: () => openLink("https://www.npmjs.com/package/@forhuman/flowmcp") },
              sep,
              closeEntry,
            ]
          : openApp
            ? [closeEntry]
            : [{ kind: "item", label: L("Abrir flowmcp", "Open flowmcp"), onSelect: () => openWindow("flowmcp") }],
    },
    {
      label: L("Edición", "Edit"),
      entries:
        openApp === "flowmcp"
          ? [
              {
                kind: "item",
                label: L("Copiar comando de instalación", "Copy install command"),
                onSelect: () => void navigator.clipboard?.writeText("npm install -g @forhuman/flowmcp"),
              },
            ]
          : [{ kind: "item", label: L("Nada que editar", "Nothing to edit"), disabled: true, onSelect: () => {} }],
    },
    {
      label: L("Ver", "View"),
      entries: [
        ...(openApp === "flowmcp"
          ? ([
              {
                kind: "item",
                label: flowmcpFullscreen ? L("Salir de pantalla completa", "Exit full screen") : L("Pantalla completa", "Enter full screen"),
                shortcut: "⌃⌘F",
                onSelect: () => setFlowmcpFullscreen((v) => !v),
              },
              {
                kind: "item",
                label: flowmcpSidebarOpen ? L("Ocultar barra lateral", "Hide sidebar") : L("Mostrar barra lateral", "Show sidebar"),
                onSelect: () => setFlowmcpSidebarOpen((v) => !v),
              },
              sep,
            ] as MenuEntry[])
          : []),
        { kind: "heading", label: L("Idioma", "Language") },
        { kind: "item", label: "Español", checked: es, onSelect: () => setLang("es") },
        { kind: "item", label: "English", checked: !es, onSelect: () => setLang("en") },
      ],
    },
    {
      label: L("Ventana", "Window"),
      entries: [
        ...(["finder", "flowmcp", "photos", "notas"] as const).map(
          (id): MenuEntry => ({ kind: "item", label: APP_NAMES[id], checked: openApp === id, onSelect: () => openWindow(id) })
        ),
        ...(openApp ? [sep, closeEntry] : []),
      ],
    },
    {
      label: L("Ayuda", "Help"),
      entries: [
        { kind: "item", label: L("flowmcp en GitHub", "flowmcp on GitHub"), onSelect: () => openLink("https://github.com/fiorellacisneros/flowmcp") },
        { kind: "item", label: L("Invítanos un café", "Buy us a coffee"), onSelect: () => openLink("https://buymeacoffee.com/fiocisneros") },
      ],
    },
  ];

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh", overflow: "hidden", fontFamily: "'Work Sans',sans-serif", background: "#000" }}>
      {!isMobile && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            background: "linear-gradient(160deg,#1c2c8f 0%,#012EDC 26%,#0D0D0D 68%,#000000 100%)",
          }}
        >
          {/* Menu bar */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 28,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 16px",
              zIndex: 150,
              font: "400 13px/1 'Work Sans',sans-serif",
              color: "#F7F7F7",
              textShadow: "0 1px 3px rgba(0,0,0,0.35)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 14, height: 14, background: "url(/forhuman-lab/logo-forhuman-mark.svg) center / contain no-repeat" }} />
              <span style={{ fontWeight: 700 }}>{menuAppName}</span>
              <MenuBarMenus menus={menuBarMenus} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <LangMenu />
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <circle cx="10" cy="10" r="7" stroke="#F7F7F7" strokeWidth="2" />
                <line x1="15.5" y1="15.5" x2="21" y2="21" stroke="#F7F7F7" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <svg width="16" height="12" viewBox="0 0 19 12">
                <path d="M9.5 3.2C11.8 3.2 13.9 4.1 15.4 5.6L16.5 4.5C14.7 2.7 12.2 1.5 9.5 1.5C6.8 1.5 4.3 2.7 2.5 4.5L3.6 5.6C5.1 4.1 7.2 3.2 9.5 3.2Z" fill="#F7F7F7" />
                <path d="M9.5 6.8C10.9 6.8 12.1 7.3 13 8.2L14.1 7.1C12.8 5.9 11.2 5.1 9.5 5.1C7.8 5.1 6.2 5.9 4.9 7.1L6 8.2C6.9 7.3 8.1 6.8 9.5 6.8Z" fill="#F7F7F7" />
                <circle cx="9.5" cy="10.5" r="1.5" fill="#F7F7F7" />
              </svg>
              <div style={{ width: 22, height: 11, border: "1.4px solid rgba(247,247,247,0.7)", borderRadius: 3, padding: 1.5, display: "flex", position: "relative" }}>
                <div style={{ width: "75%", height: "100%", background: "#F7F7F7", borderRadius: 1 }} />
                <div style={{ position: "absolute", right: -3, top: 3, width: 2, height: 5, background: "rgba(247,247,247,0.7)", borderRadius: "0 1px 1px 0" }} />
              </div>
              <span style={{ font: "400 13px/1 'Work Sans',sans-serif" }}>
                {now ? formatMenuBarDateTime(now) : ""}
              </span>
            </div>
          </div>

          {/* Widgets */}
          <div style={{ position: "absolute", top: 44, left: 24, display: "flex", flexDirection: "column", gap: 12, zIndex: 20, width: 320 }}>
            {/* Calendar widget */}
            <div
              style={{
                borderRadius: 20,
                background: "rgba(20,26,54,0.55)",
                backdropFilter: "blur(24px)",
                padding: 18,
                display: "flex",
                gap: 14,
                boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 2, flexShrink: 0 }}>
                <span style={{ font: "600 11px/1 'Inconsolata',monospace", letterSpacing: "0.08em", color: "rgba(247,247,247,0.6)", textTransform: "uppercase" }}>
                  {now ? MENU_BAR_DAYS[now.getDay()] : ""}
                </span>
                <span style={{ font: "400 40px/1 'Manrope',sans-serif", color: "#F7F7F7", letterSpacing: "-0.03em" }}>{now ? now.getDate() : ""}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1, minWidth: 0 }}>
                <span style={{ font: "600 11px/1 'Inconsolata',monospace", letterSpacing: "0.08em", color: "rgba(247,247,247,0.5)", textTransform: "uppercase" }}>Agosto</span>
                <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 12, padding: "8px 11px" }}>
                  <div style={{ font: "600 13px/1.3 'Work Sans',sans-serif", color: "#F7F7F7" }}>Webflow IA Camp</div>
                  <div style={{ font: "400 12px/1.3 'Inconsolata',monospace", color: "rgba(247,247,247,0.6)" }}>Mar y Jue · 7–9pm Perú</div>
                </div>
                <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 12, padding: "8px 11px" }}>
                  <div style={{ font: "600 13px/1.3 'Work Sans',sans-serif", color: "#F7F7F7" }}>Figma Camp</div>
                  <div style={{ font: "400 12px/1.3 'Inconsolata',monospace", color: "rgba(247,247,247,0.6)" }}>Mar y Jue · 7–9pm Perú</div>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              {/* Reminders-style widget */}
              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                  borderRadius: 20,
                  background: "rgba(28,22,20,0.55)",
                  backdropFilter: "blur(24px)",
                  padding: 16,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
                }}
              >
                <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                  <span style={{ font: "700 15px/1 'Work Sans',sans-serif", color: "#F7F7F7" }}>Hoy</span>
                  <span style={{ font: "500 12px/1 'Work Sans',sans-serif", color: "rgba(247,247,247,0.5)" }}>4</span>
                </div>
                {["Webflow IA Camp — Mar y Jue", "Figma Camp — Mar y Jue", "Cupos Early Bird", "Certificado final"].map((item) => (
                  <div key={item} style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                    <div style={{ width: 14, height: 14, borderRadius: "50%", boxShadow: "inset 0 0 0 1.5px rgba(247,247,247,0.5)", flexShrink: 0 }} />
                    <span
                      style={{
                        font: "300 12px/1.3 'Work Sans',sans-serif",
                        color: "rgba(247,247,247,0.92)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {item}
                    </span>
                  </div>
                ))}
              </div>

              {/* Weather-style widget */}
              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                  borderRadius: 20,
                  background: "rgba(28,22,20,0.55)",
                  backdropFilter: "blur(24px)",
                  padding: 16,
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                  boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
                }}
              >
                <span style={{ font: "600 13px/1 'Work Sans',sans-serif", color: "#F7F7F7" }}>{weather?.city ?? "—"}</span>
                <span style={{ font: "300 40px/1 'Manrope',sans-serif", color: "#F7F7F7", letterSpacing: "-0.03em" }}>
                  {weather ? `${weather.temp}°` : "—"}
                </span>
                {weather ? (
                  <WeatherIcon code={weather.code} />
                ) : (
                  <span style={{ height: 18 }} />
                )}
                <span style={{ font: "400 13px/1.3 'Work Sans',sans-serif", color: "rgba(247,247,247,0.85)" }}>
                  {weather ? WEATHER_LABELS[weather.code] ?? "Nublado" : "—"}
                </span>
                <span style={{ font: "300 12px/1.3 'Work Sans',sans-serif", color: "rgba(247,247,247,0.6)" }}>
                  {weather ? `Máx.: ${weather.max}° Mín.: ${weather.min}°` : "Máx.: — Mín.: —"}
                </span>
              </div>
            </div>
          </div>

          {/* Folder icon */}
          <div
            style={{ position: "absolute", left: folderPos.x, top: folderPos.y, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: "grab", width: 84, zIndex: 20, userSelect: "none" }}
            onMouseDown={(e) => beginDrag(e, folderPos, setFolderPos, () => openWindow("finder"))}
          >
            <div style={{ width: 64, height: 59, background: "url(/forhuman-lab/icon-folder.svg) center / contain no-repeat" }} />
            <span style={{ font: "400 12px/1.2 'Work Sans',sans-serif", color: "#F7F7F7", textShadow: "0 1px 3px rgba(0,0,0,0.6)" }}>forHuman</span>
          </div>

          {/* Dock */}
          <div
            onMouseMove={(e) => setDockMouseX(e.clientX)}
            onMouseLeave={() => setDockMouseX(null)}
            style={{
              position: "absolute",
              bottom: 14,
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              alignItems: "flex-end",
              gap: 14,
              background: "rgba(247,247,247,0.25)",
              backdropFilter: "blur(24px)",
              borderRadius: 22,
              padding: "10px 14px",
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.3)",
              zIndex: 30,
            }}
          >
            <DockIcon label="Finder" hoverId="finder" hovered={hoveredApp} onHover={setHoveredApp} onClick={() => openWindow("finder")} open={openApp === "finder"} mouseX={dockMouseX}>
              <div style={{ width: 56, height: 56, borderRadius: 14, background: "url(/forhuman-lab/icon-finder-app.svg) center / cover no-repeat" }} />
            </DockIcon>
            <DockIcon label="Figma Camp — Coming soon" hoverId="figma" hovered={hoveredApp} onHover={setHoveredApp} open={false} mouseX={dockMouseX}>
              <div style={{ width: 56, height: 56, borderRadius: 14, background: "url(/forhuman-lab/icon-figma.svg) center / cover no-repeat" }} />
            </DockIcon>
            <DockIcon label="Webflow Camp — Coming soon" hoverId="webflow" hovered={hoveredApp} onHover={setHoveredApp} open={false} mouseX={dockMouseX}>
              <div style={{ width: 56, height: 56, borderRadius: 14, background: "url(/forhuman-lab/icon-webflow.svg) center / cover no-repeat" }} />
            </DockIcon>
            <DockIcon label="flowmcp" hoverId="flowmcp" hovered={hoveredApp} onHover={setHoveredApp} onClick={() => openWindow("flowmcp")} open={openApp === "flowmcp"} mouseX={dockMouseX}>
              <div style={{ width: 56, height: 56, borderRadius: 14, background: "url(/forhuman-lab/icon-flowmcp.svg) center / cover no-repeat" }} />
            </DockIcon>
            <DockIcon label="Fotos" hoverId="photos" hovered={hoveredApp} onHover={setHoveredApp} onClick={() => openWindow("photos")} open={openApp === "photos" || loadingApp === "photos"} mouseX={dockMouseX}>
              <div style={{ width: 56, height: 56, borderRadius: 14, background: "url(/forhuman-lab/icon-fotos.svg) center / cover no-repeat" }} />
            </DockIcon>
            <DockIcon label="Notas" hoverId="notas" hovered={hoveredApp} onHover={setHoveredApp} onClick={() => openWindow("notas")} open={openApp === "notas"} mouseX={dockMouseX}>
              <div style={{ width: 56, height: 56, borderRadius: 14, background: "url(/forhuman-lab/icon-notas.svg) center / cover no-repeat" }} />
            </DockIcon>
            <DockIcon label="Spotify" hoverId="spotify" hovered={hoveredApp} onHover={setHoveredApp} onClick={() => openWindow("spotify")} open={openApp === "spotify"} mouseX={dockMouseX}>
              <div style={{ width: 56, height: 56, borderRadius: 14, background: "url(/forhuman-lab/icon-spotify.svg) center / cover no-repeat" }} />
            </DockIcon>
          </div>

          {loadingApp === "photos" && (
            <WindowChrome title={windowTitles.photos} bg="#1c1c1e" onClose={closeApp}>
              <LoadingScreen />
            </WindowChrome>
          )}
          {(openApp === "figma" || closingApp === "figma") && (
            <WindowChrome
              title={windowTitles.figma}
              onClose={closeApp}
              closing={closingApp === "figma"}
              sidebarOpen={figmaSidebarOpen}
              onToggleSidebar={() => setFigmaSidebarOpen((v) => !v)}
              sidebar={<AppSidebar sections={FIGMA_SECTIONS} active={figmaSection} onSelect={(id) => goToSection(setFigmaSection, id)} open={figmaSidebarOpen} />}
            >
              <FigmaBody />
            </WindowChrome>
          )}
          {(openApp === "webflow" || closingApp === "webflow") && (
            <WindowChrome
              title={windowTitles.webflow}
              onClose={closeApp}
              closing={closingApp === "webflow"}
              sidebarOpen={webflowSidebarOpen}
              onToggleSidebar={() => setWebflowSidebarOpen((v) => !v)}
              sidebar={<AppSidebar sections={WEBFLOW_SECTIONS} active={webflowSection} onSelect={(id) => goToSection(setWebflowSection, id)} open={webflowSidebarOpen} />}
            >
              <WebflowBody />
            </WindowChrome>
          )}
          {(openApp === "flowmcp" || closingApp === "flowmcp") && (
            <WindowChrome
              title={windowTitles.flowmcp}
              onClose={closeApp}
              closing={closingApp === "flowmcp"}
              fullscreen={flowmcpFullscreen}
              titleBarAction={<LangToggle />}
              sidebarOpen={flowmcpSidebarOpen}
              onToggleSidebar={() => setFlowmcpSidebarOpen((v) => !v)}
              sidebar={<AppSidebar sections={flowmcpSections(lang)} active={flowmcpSection} onSelect={(id) => goToSection(setFlowmcpSection, id)} open={flowmcpSidebarOpen} />}
              floatingAction={<WhatsNewButton />}
            >
              <FlowmcpBody />
            </WindowChrome>
          )}
          {(openApp === "finder" || closingApp === "finder") && (
            <WindowChrome
              title={windowTitles.finder}
              onClose={closeApp}
              closing={closingApp === "finder"}
              sidebarOpen={finderSidebarOpen}
              onToggleSidebar={() => setFinderSidebarOpen((v) => !v)}
              sidebar={<AppSidebar sections={FINDER_SECTIONS} active={finderSection} onSelect={(id) => goToSection(setFinderSection, id)} open={finderSidebarOpen} />}
            >
              <FinderBody />
            </WindowChrome>
          )}
          {(openApp === "photos" || closingApp === "photos") && (
            <WindowChrome
              title={windowTitles.photos}
              bg="var(--white)"
              onClose={closeApp}
              closing={closingApp === "photos"}
              sidebarOpen={fotosSidebarOpen}
              onToggleSidebar={() => setFotosSidebarOpen((v) => !v)}
              sidebar={<AppSidebar label="Destacadas" sections={FOTOS_SECTIONS} active={fotosSection} onSelect={(id) => goToSection(setFotosSection, id)} open={fotosSidebarOpen} />}
              inset={{ left: "16%", right: "16%" }}
            >
              <FotosBody />
            </WindowChrome>
          )}
          {(openApp === "notas" || closingApp === "notas") && (
            <WindowChrome
              title={windowTitles.notas}
              bg="#0D0D0D"
              onClose={closeApp}
              closing={closingApp === "notas"}
              inset={{ left: "24%", right: "24%" }}
            >
              <ManifiestoBody now={now} />
            </WindowChrome>
          )}
          {(openApp === "spotify" || closingApp === "spotify") && (
            <WindowChrome
              title={windowTitles.spotify}
              bg="#0D0D0D"
              onClose={closeApp}
              closing={closingApp === "spotify"}
              inset={{ left: "30%", right: "30%" }}
            >
              <SpotifyBody />
            </WindowChrome>
          )}
        </div>
      )}

      {isMobile && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            overflowY: "auto",
            overflowX: "hidden",
            WebkitOverflowScrolling: "touch",
            background: "linear-gradient(160deg,#1c2c8f 0%,#012EDC 30%,#0D0D0D 75%)",
          }}
        >
          <div
            style={{
              position: "fixed",
              left: "50%",
              bottom: "calc(env(safe-area-inset-bottom, 0px) + 8px)",
              transform: "translateX(-50%)",
              width: 134,
              height: 5,
              borderRadius: 100,
              background: "rgba(247,247,247,0.7)",
              zIndex: 90,
              pointerEvents: "none",
            }}
          />
          {loadingApp === "photos" && (
            <div
              className="shs-app-window"
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 70,
                background: "#000",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Loader size={30} />
            </div>
          )}

          {!openApp && !loadingApp && (
            <div style={{ display: "flex", flexDirection: "column", minHeight: "100dvh" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "calc(env(safe-area-inset-top,0px) + 14px) 16px 0",
                  color: "#F7F7F7",
                  textShadow: "0 1px 3px rgba(0,0,0,0.35)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 13, height: 13, background: "url(/forhuman-lab/logo-forhuman-mark.svg) center / contain no-repeat" }} />
                  <span style={{ font: "700 12px/1 'Work Sans',sans-serif" }}>forHuman Lab</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <svg width="14" height="10.5" viewBox="0 0 19 12">
                    <path d="M9.5 3.2C11.8 3.2 13.9 4.1 15.4 5.6L16.5 4.5C14.7 2.7 12.2 1.5 9.5 1.5C6.8 1.5 4.3 2.7 2.5 4.5L3.6 5.6C5.1 4.1 7.2 3.2 9.5 3.2Z" fill="#F7F7F7" />
                    <path d="M9.5 6.8C10.9 6.8 12.1 7.3 13 8.2L14.1 7.1C12.8 5.9 11.2 5.1 9.5 5.1C7.8 5.1 6.2 5.9 4.9 7.1L6 8.2C6.9 7.3 8.1 6.8 9.5 6.8Z" fill="#F7F7F7" />
                    <circle cx="9.5" cy="10.5" r="1.5" fill="#F7F7F7" />
                  </svg>
                  <div style={{ width: 19, height: 9.5, border: "1.2px solid rgba(247,247,247,0.7)", borderRadius: 3, padding: 1.5, display: "flex", position: "relative" }}>
                    <div style={{ width: "75%", height: "100%", background: "#F7F7F7", borderRadius: 1 }} />
                    <div style={{ position: "absolute", right: -2.5, top: 2.5, width: 1.5, height: 4, background: "rgba(247,247,247,0.7)", borderRadius: "0 1px 1px 0" }} />
                  </div>
                  <span style={{ font: "400 12px/1 'Work Sans',sans-serif" }}>{now ? formatMenuBarDateTime(now) : ""}</span>
                </div>
              </div>
              <div style={{ padding: "14px 16px 16px", display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ borderRadius: 22, background: "rgba(13,13,13,0.4)", backdropFilter: "blur(24px)", padding: 16, display: "flex", flexDirection: "column", gap: 9, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 2 }}>
                    <span style={{ font: "400 34px/1 'Manrope',sans-serif", color: "#F7F7F7", letterSpacing: "-0.03em" }}>{now ? now.getDate() : ""}</span>
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      <span style={{ font: "600 10px/1 'Inconsolata',monospace", letterSpacing: "0.08em", color: "rgba(247,247,247,0.75)", textTransform: "uppercase" }}>
                        {now ? MENU_BAR_MONTHS[now.getMonth()] : ""}
                      </span>
                      <span style={{ font: "400 10px/1.2 'Inconsolata',monospace", color: "rgba(247,247,247,0.5)" }}>{now ? now.getFullYear() : ""}</span>
                    </div>
                  </div>
                  {[
                    ["Webflow IA Camp", "Mar y Jue · 7–9pm Perú"],
                    ["Figma Camp", "Mar y Jue · 7–9pm Perú"],
                  ].map(([title, detail]) => (
                    <div key={title} style={{ background: "rgba(255,255,255,0.09)", borderRadius: 10, padding: "8px 10px" }}>
                      <div style={{ font: "500 13px/1.3 'Work Sans',sans-serif", color: "#F7F7F7" }}>{title}</div>
                      <div style={{ font: "400 11px/1.3 'Inconsolata',monospace", color: "rgba(247,247,247,0.6)" }}>{detail}</div>
                    </div>
                  ))}
                </div>
                <div style={{ borderRadius: 22, background: "rgba(13,13,13,0.4)", backdropFilter: "blur(24px)", padding: 16, display: "flex", flexDirection: "column", gap: 10, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ font: "500 13px/1 'Work Sans',sans-serif", color: "#F7F7F7" }}>Próximos lanzamientos</span>
                    <span style={{ font: "600 11px/1 'Work Sans',sans-serif", color: "#F7F7F7", background: "rgba(255,255,255,0.15)", borderRadius: 999, padding: "3px 8px" }}>4</span>
                  </div>
                  {["Webflow IA Camp — Mar y Jue", "Figma Camp — Mar y Jue", "Cupos Early Bird limitados", "Certificado al completar"].map((item) => (
                    <div key={item} style={{ display: "flex", alignItems: "center", gap: 9 }}>
                      <div style={{ width: 15, height: 15, borderRadius: "50%", boxShadow: "inset 0 0 0 1.5px rgba(247,247,247,0.55)", flexShrink: 0 }} />
                      <span style={{ font: "300 12px/1.3 'Work Sans',sans-serif", color: "rgba(247,247,247,0.92)" }}>{item}</span>
                    </div>
                  ))}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginTop: 8 }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }} onClick={() => openWindow("photos")}>
                    <div style={{ width: 56, height: 56, borderRadius: 14, background: "url(/forhuman-lab/icon-fotos.svg) center / cover no-repeat", cursor: "pointer" }} />
                    <span style={{ font: "400 11px/1 'Work Sans',sans-serif", color: "#F7F7F7", textShadow: "0 1px 3px rgba(0,0,0,0.6)" }}>Fotos</span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }} onClick={() => openWindow("spotify")}>
                    <div style={{ width: 56, height: 56, borderRadius: 14, background: "url(/forhuman-lab/icon-spotify.svg) center / cover no-repeat", cursor: "pointer" }} />
                    <span style={{ font: "400 11px/1 'Work Sans',sans-serif", color: "#F7F7F7", textShadow: "0 1px 3px rgba(0,0,0,0.6)" }}>Spotify</span>
                  </div>
                  {WHATSAPP_CONTACTS.map((contact) => (
                    <div
                      key={contact.name}
                      style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: "pointer", width: "100%", minWidth: 0 }}
                      onClick={() => openWhatsApp(contact)}
                    >
                      <ContactIcon contact={contact} size={56} />
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: "auto", padding: "10px 14px calc(env(safe-area-inset-bottom,0px) + 16px)", display: "flex", justifyContent: "center" }}>
                <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", width: "100%", background: "rgba(247,247,247,0.22)", backdropFilter: "blur(24px)", borderRadius: 26, padding: "12px 14px", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.3)" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }} onClick={() => openWindow("finder")}>
                    <div style={{ width: 56, height: 56, borderRadius: 14, background: "url(/forhuman-lab/icon-finder-app.svg) center / cover no-repeat", cursor: "pointer" }} />
                  </div>
                  <div
                    style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}
                    onClick={() => {
                      setHoveredApp("figma");
                      window.setTimeout(() => setHoveredApp(null), 1600);
                    }}
                  >
                    {hoveredApp === "figma" && <DockTooltip label="Figma Camp — Coming soon" />}
                    <div style={{ width: 56, height: 56, borderRadius: 14, background: "url(/forhuman-lab/icon-figma.svg) center / cover no-repeat" }} />
                  </div>
                  <div
                    style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}
                    onClick={() => {
                      setHoveredApp("webflow");
                      window.setTimeout(() => setHoveredApp(null), 1600);
                    }}
                  >
                    {hoveredApp === "webflow" && <DockTooltip label="Webflow Camp — Coming soon" />}
                    <div style={{ width: 56, height: 56, borderRadius: 14, background: "url(/forhuman-lab/icon-webflow.svg) center / cover no-repeat" }} />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }} onClick={() => openWindow("flowmcp")}>
                    <div style={{ width: 56, height: 56, borderRadius: 14, background: "url(/forhuman-lab/icon-flowmcp.svg) center / cover no-repeat", cursor: "pointer" }} />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }} onClick={() => openWindow("notas")}>
                    <div style={{ width: 56, height: 56, borderRadius: 14, background: "url(/forhuman-lab/icon-notas.svg) center / cover no-repeat", cursor: "pointer" }} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {(openApp === "figma" || closingApp === "figma") && (
            <MobileScreen title={windowTitles.figma} bg="var(--white)" onClose={closeApp} closing={closingApp === "figma"}>
              <FigmaBody />
            </MobileScreen>
          )}

          {(openApp === "webflow" || closingApp === "webflow") && (
            <MobileScreen title={windowTitles.webflow} bg="var(--white)" onClose={closeApp} closing={closingApp === "webflow"}>
              <WebflowBody />
            </MobileScreen>
          )}

          {(openApp === "flowmcp" || closingApp === "flowmcp") && (
            <MobileScreen title={windowTitles.flowmcp} bg="var(--white)" onClose={closeApp} closing={closingApp === "flowmcp"} titleBarAction={<LangMenu size={14} />} floatingAction={<WhatsNewButton />}>
              <FlowmcpBody />
            </MobileScreen>
          )}

          {(openApp === "finder" || closingApp === "finder") && (
            <MobileScreen title={windowTitles.finder} bg="var(--white)" onClose={closeApp} closing={closingApp === "finder"}>
              <FinderBody />
            </MobileScreen>
          )}

          {(openApp === "photos" || closingApp === "photos") && (
            <MobileScreen title={windowTitles.photos} bg="var(--white)" onClose={closeApp} closing={closingApp === "photos"}>
              <FotosBody />
            </MobileScreen>
          )}

          {(openApp === "notas" || closingApp === "notas") && (
            <MobileScreen title={windowTitles.notas} bg="#0D0D0D" onClose={closeApp} closing={closingApp === "notas"}>
              <ManifiestoBody now={now} compact />
            </MobileScreen>
          )}

          {(openApp === "spotify" || closingApp === "spotify") && (
            <MobileScreen title={windowTitles.spotify} bg="#0D0D0D" onClose={closeApp} closing={closingApp === "spotify"}>
              <SpotifyBody />
            </MobileScreen>
          )}
        </div>
      )}
    </div>
  );
}

export function MacDesktopExperience() {
  return (
    <FlowmcpLangProvider>
      <MacDesktopExperienceInner />
    </FlowmcpLangProvider>
  );
}
