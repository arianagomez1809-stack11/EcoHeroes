// ambiente.tsx — 365 razones para cuidar la Tierra
// Paleta kawaii pastel: verde menta, azul cielo, lila, melocotón, rosa, amarillo
// Iconos vectorizados SVG (sin emojis en la UI principal)
//
// Dependencias necesarias:
//   npm install firebase
//
// Configura tu Firebase en src/firebaseConfig.ts y ajusta el import de abajo.

import { router } from "expo-router";
import React, { useCallback, useRef, useState } from "react";
// import { db, auth } from "../firebaseConfig";
// import { doc, setDoc, deleteDoc } from "firebase/firestore";

// ─────────────────────────────────────────────
// TIPOS
// ─────────────────────────────────────────────
interface Razon {
  id: number;
  categoria: string;
  color: ColorKey;
  iconKey: IconKey;
  titulo: string;
  descripcion: string;
}

type ColorKey = "mint" | "sky" | "lilac" | "peach" | "pink" | "yellow";
type IconKey =
  | "wave" | "fish" | "tree" | "bird" | "sun" | "bulb" | "recycle"
  | "drop" | "bus" | "bike" | "leaf" | "flower" | "paw" | "thermometer"
  | "book" | "seedling" | "wind" | "building" | "chart" | "heart"
  | "balance" | "star" | "earth" | "shield" | "globe" | "flame";

// ─────────────────────────────────────────────
// PALETA KAWAII PASTEL
// ─────────────────────────────────────────────
const PALETTE: Record<ColorKey, {
  bg: string; fill: string; stroke: string; chip: string; chipText: string;
}> = {
  mint:   { bg: "#d4f5e8", fill: "#6ecfaa", stroke: "#4caf87", chip: "#e8f8f2", chipText: "#2a6b4e" },
  sky:    { bg: "#d4eef9", fill: "#7dc7e8", stroke: "#5aaed4", chip: "#eaf6fd", chipText: "#1a6a8f" },
  lilac:  { bg: "#ead4fa", fill: "#c58aee", stroke: "#9d5dcc", chip: "#f3e8ff", chipText: "#6a2d9a" },
  peach:  { bg: "#ffd9c0", fill: "#f4a07a", stroke: "#e8845a", chip: "#fff0e8", chipText: "#9a4420" },
  pink:   { bg: "#ffd4e8", fill: "#f08ab0", stroke: "#d4638b", chip: "#ffecf4", chipText: "#8a2050" },
  yellow: { bg: "#fff3b0", fill: "#f0d060", stroke: "#c9a72a", chip: "#fffae0", chipText: "#7a5c00" },
};

// ─────────────────────────────────────────────
// ICONOS SVG VECTORIZADOS
// ─────────────────────────────────────────────
const ICONS: Record<IconKey, React.ReactNode> = {
  wave: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <path d="M2 12c1.5-3 3-4.5 6-4.5s4.5 3 7.5 3 4.5-1.5 6-4.5" />
      <path d="M2 18c1.5-3 3-4.5 6-4.5s4.5 3 7.5 3 4.5-1.5 6-4.5" />
    </svg>
  ),
  fish: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <path d="M6.5 12c0 0 3-6 8-6s6 4 6 6-1 6-6 6-8-6-8-6z" />
      <path d="M6.5 12L2 8v8l4.5-4z" />
      <circle cx={16} cy={10} r={1} fill="currentColor" />
    </svg>
  ),
  tree: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <polygon points="12 2 20 18 4 18" />
      <line x1={12} y1={18} x2={12} y2={22} />
    </svg>
  ),
  bird: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <path d="M16 7s-1 6-8 7c5 0 8-3 8-3v5l4-5-4-4z" />
      <path d="M5 14c0 0 2-2 5-2" />
    </svg>
  ),
  sun: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <circle cx={12} cy={12} r={5} />
      <line x1={12} y1={1} x2={12} y2={3} />
      <line x1={12} y1={21} x2={12} y2={23} />
      <line x1={4.22} y1={4.22} x2={5.64} y2={5.64} />
      <line x1={18.36} y1={18.36} x2={19.78} y2={19.78} />
      <line x1={1} y1={12} x2={3} y2={12} />
      <line x1={21} y1={12} x2={23} y2={12} />
      <line x1={4.22} y1={19.78} x2={5.64} y2={18.36} />
      <line x1={18.36} y1={5.64} x2={19.78} y2={4.22} />
    </svg>
  ),
  bulb: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <path d="M9 21h6" />
      <path d="M12 3a6 6 0 0 1 6 6c0 2.5-1.5 4.5-3 6H9c-1.5-1.5-3-3.5-3-6a6 6 0 0 1 6-6z" />
    </svg>
  ),
  recycle: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <polyline points="1 4 1 10 7 10" />
      <polyline points="23 20 23 14 17 14" />
      <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 0 1 3.51 15" />
    </svg>
  ),
  drop: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <path d="M12 2L6 9a6 6 0 1 0 12 0z" />
    </svg>
  ),
  bus: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <rect x={2} y={4} width={20} height={14} rx={3} />
      <line x1={2} y1={9} x2={22} y2={9} />
      <line x1={8} y1={18} x2={8} y2={22} />
      <line x1={16} y1={18} x2={16} y2={22} />
      <circle cx={7} cy={14} r={1} fill="currentColor" />
      <circle cx={17} cy={14} r={1} fill="currentColor" />
    </svg>
  ),
  bike: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <circle cx={5.5} cy={17.5} r={3.5} />
      <circle cx={18.5} cy={17.5} r={3.5} />
      <path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" fill="currentColor" />
      <path d="M12 17.5l2-5.5h4M12 17.5l-4-4 4-4 2 2" />
    </svg>
  ),
  leaf: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <path d="M17 8C8 10 5.9 16.17 3.82 19.34a1 1 0 0 0 1.38 1.38C8.55 18.62 14 17 16 14" />
      <path d="M17 8A6 6 0 0 0 6 17" />
    </svg>
  ),
  flower: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <circle cx={12} cy={12} r={3} />
      <path d="M12 3a3 3 0 0 1 3 3v1a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z" />
      <path d="M12 21a3 3 0 0 1-3-3v-1a3 3 0 0 1 6 0v1a3 3 0 0 1-3 3z" />
      <path d="M3 12a3 3 0 0 1 3-3h1a3 3 0 0 1 0 6H6a3 3 0 0 1-3-3z" />
      <path d="M21 12a3 3 0 0 1-3 3h-1a3 3 0 0 1 0-6h1a3 3 0 0 1 3 3z" />
    </svg>
  ),
  paw: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <circle cx={5} cy={6} r={2} />
      <circle cx={19} cy={6} r={2} />
      <circle cx={3} cy={13} r={2} />
      <circle cx={21} cy={13} r={2} />
      <path d="M12 21c-4 0-7-2-7-5s2.5-5 7-5 7 2 7 5-3 5-7 5z" />
    </svg>
  ),
  thermometer: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
    </svg>
  ),
  book: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  ),
  seedling: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <path d="M12 22v-8" />
      <path d="M5 7c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2v3c0 3.3-2.7 6-6 6S7 13.3 7 10V7z" />
      <path d="M9 12c0 0 1 3 3 4" />
    </svg>
  ),
  wind: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" />
      <path d="M9.6 4.6A2 2 0 1 1 11 8H2" />
      <path d="M12.6 19.4A2 2 0 1 0 14 16H2" />
    </svg>
  ),
  building: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <rect x={4} y={2} width={16} height={20} />
      <line x1={9} y1={22} x2={9} y2={12} />
      <line x1={15} y1={22} x2={15} y2={12} />
      <rect x={9} y={12} width={6} height={10} />
      <rect x={8} y={5} width={3} height={3} />
      <rect x={13} y={5} width={3} height={3} />
    </svg>
  ),
  chart: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <line x1={18} y1={20} x2={18} y2={10} />
      <line x1={12} y1={20} x2={12} y2={4} />
      <line x1={6} y1={20} x2={6} y2={14} />
      <line x1={2} y1={20} x2={22} y2={20} />
    </svg>
  ),
  heart: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
  balance: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <line x1={12} y1={3} x2={12} y2={21} />
      <path d="M5 21h14" />
      <path d="M5 8l7-5 7 5" />
      <path d="M2 12h6l-3 6z" />
      <path d="M16 12h6l-3 6z" />
    </svg>
  ),
  star: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  earth: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <circle cx={12} cy={12} r={10} />
      <line x1={2} y1={12} x2={22} y2={12} />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  ),
  shield: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  globe: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <circle cx={12} cy={12} r={10} />
      <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
    </svg>
  ),
  flame: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 17c1 0 2-.5 2-1.5 0-1.5-3-3-3-6 0 0 2 2 4 2s3-1 3-3c0-4-5-7-5-7s0 3-3 5c-2 1.5-3 3.5-3 5.5a5 5 0 0 0 5 5" />
    </svg>
  ),
};

// ─────────────────────────────────────────────
// 365 RAZONES (con color e iconKey asignados)
// ─────────────────────────────────────────────
const RAZONES: Razon[] = [
  // ── OCÉANOS (1-20) ──────────────────────────────
  { id: 1,  categoria: "Océanos",    color: "sky",    iconKey: "fish",         titulo: "Protege los océanos",           descripcion: "Los océanos regulan el clima y producen el 50 % del oxígeno." },
  { id: 2,  categoria: "Océanos",    color: "sky",    iconKey: "wave",         titulo: "Salva a las ballenas",           descripcion: "Las ballenas bombean nutrientes que fertilizan el fitoplancton." },
  { id: 3,  categoria: "Océanos",    color: "sky",    iconKey: "wave",         titulo: "Cuida a las tortugas marinas",   descripcion: "Mantienen el equilibrio de los pastos marinos y los arrecifes." },
  { id: 4,  categoria: "Océanos",    color: "sky",    iconKey: "globe",        titulo: "Protege los arrecifes de coral", descripcion: "Albergan el 25 % de la vida marina a pesar de cubrir el 1 % del fondo." },
  { id: 5,  categoria: "Océanos",    color: "sky",    iconKey: "wave",         titulo: "Reduce el plástico marino",      descripcion: "8 millones de toneladas de plástico entran al océano cada año." },
  { id: 6,  categoria: "Océanos",    color: "sky",    iconKey: "shield",       titulo: "Preserva los mamíferos marinos", descripcion: "Son indicadores clave de la salud del ecosistema oceánico." },
  { id: 7,  categoria: "Océanos",    color: "sky",    iconKey: "fish",         titulo: "Defiende a los delfines",        descripcion: "Controlan poblaciones de peces y mantienen la cadena trófica." },
  { id: 8,  categoria: "Océanos",    color: "sky",    iconKey: "fish",         titulo: "Respeta a los cefalópodos",      descripcion: "Son alimento clave para aves, mamíferos y peces grandes." },
  { id: 9,  categoria: "Océanos",    color: "sky",    iconKey: "thermometer",  titulo: "Detén el calentamiento marino",  descripcion: "Océanos más cálidos intensifican huracanes y deshielo polar." },
  { id: 10, categoria: "Océanos",    color: "sky",    iconKey: "drop",         titulo: "Evita la acidificación",         descripcion: "El CO₂ acidifica el agua, disolviendo las conchas de moluscos." },
  { id: 11, categoria: "Océanos",    color: "sky",    iconKey: "leaf",         titulo: "Cuida las marismas costeras",    descripcion: "Filtran contaminantes y protegen costas de tormentas." },
  { id: 12, categoria: "Océanos",    color: "sky",    iconKey: "fish",         titulo: "No compres peces de captura ilegal", descripcion: "La pesca ilegal destruye ecosistemas y comunidades costeras." },
  { id: 13, categoria: "Océanos",    color: "sky",    iconKey: "leaf",         titulo: "Conserva los manglares",         descripcion: "Secuestran 4 veces más CO₂ que los bosques tropicales." },
  { id: 14, categoria: "Océanos",    color: "sky",    iconKey: "globe",        titulo: "Apoya el transporte limpio",      descripcion: "El tráfico marítimo emite el 2,5 % del CO₂ global." },
  { id: 15, categoria: "Océanos",    color: "sky",    iconKey: "fish",         titulo: "Pesca de forma sostenible",       descripcion: "El 34 % de las pesquerías mundiales están sobreexplotadas." },
  { id: 16, categoria: "Océanos",    color: "sky",    iconKey: "recycle",      titulo: "Recoge basura en la playa",       descripcion: "Cada kilómetro de playa limpia protege kilómetros de fondo marino." },
  { id: 17, categoria: "Océanos",    color: "sky",    iconKey: "drop",         titulo: "Cuida los ríos que llegan al mar", descripcion: "El 80 % de la contaminación oceánica proviene de tierra firme." },
  { id: 18, categoria: "Océanos",    color: "sky",    iconKey: "shield",       titulo: "Protege a los tiburones",         descripcion: "Regulan la cadena trófica; sin ellos colapsan los ecosistemas." },
  { id: 19, categoria: "Océanos",    color: "sky",    iconKey: "globe",        titulo: "Conserva la biodiversidad marina", descripcion: "El océano alberga 250 000 especies conocidas y muchas más por descubrir." },
  { id: 20, categoria: "Océanos",    color: "sky",    iconKey: "earth",        titulo: "El océano es tuyo también",       descripcion: "Cubre el 71 % de la Tierra — todos dependemos de él." },

  // ── BOSQUES (21-40) ─────────────────────────────
  { id: 21, categoria: "Bosques",    color: "mint",   iconKey: "tree",         titulo: "Planta un árbol hoy",             descripcion: "Un árbol adulto absorbe 22 kg de CO₂ al año." },
  { id: 22, categoria: "Bosques",    color: "mint",   iconKey: "bird",         titulo: "Protege el hábitat de las aves",   descripcion: "El 75 % de las aves terrestres depende de los bosques." },
  { id: 23, categoria: "Bosques",    color: "mint",   iconKey: "paw",          titulo: "Conserva los bosques tropicales",  descripcion: "El 50 % de las especies terrestres viven en ellos." },
  { id: 24, categoria: "Bosques",    color: "mint",   iconKey: "seedling",     titulo: "Respeta los hongos del suelo",     descripcion: "Son la red de comunicación y nutrición de los árboles." },
  { id: 25, categoria: "Bosques",    color: "mint",   iconKey: "flame",        titulo: "Prevén los incendios forestales",  descripcion: "Los incendios destruyen millones de hectáreas cada año." },
  { id: 26, categoria: "Bosques",    color: "mint",   iconKey: "tree",         titulo: "Defiende los bosques primarios",   descripcion: "Almacenan el doble de carbono que los bosques secundarios." },
  { id: 27, categoria: "Bosques",    color: "mint",   iconKey: "flower",       titulo: "Preserva la polinización natural", descripcion: "El 87 % de las plantas con flor necesitan polinizadores." },
  { id: 28, categoria: "Bosques",    color: "mint",   iconKey: "paw",          titulo: "Protege a los depredadores",       descripcion: "Los lobos y pumas regulan herbívoros y regeneran bosques." },
  { id: 29, categoria: "Bosques",    color: "mint",   iconKey: "seedling",     titulo: "Restaura suelos degradados",       descripcion: "El 33 % de los suelos del mundo están degradados por la actividad humana." },
  { id: 30, categoria: "Bosques",    color: "mint",   iconKey: "tree",         titulo: "Visita los bosques con respeto",   descripcion: "El ecoturismo responsable financia la conservación forestal." },
  { id: 31, categoria: "Bosques",    color: "mint",   iconKey: "recycle",      titulo: "Usa papel reciclado",               descripcion: "Cada tonelada de papel reciclado salva 17 árboles." },
  { id: 32, categoria: "Bosques",    color: "mint",   iconKey: "leaf",         titulo: "Elige madera certificada FSC",      descripcion: "Garantiza que proviene de bosques gestionados sosteniblemente." },
  { id: 33, categoria: "Bosques",    color: "mint",   iconKey: "bird",         titulo: "Conoce la fauna de tu región",      descripcion: "Entender el ecosistema local ayuda a protegerlo mejor." },
  { id: 34, categoria: "Bosques",    color: "mint",   iconKey: "drop",         titulo: "Los bosques filtran tu agua",       descripcion: "Las cuencas forestales proveen agua limpia a 4 mil millones de personas." },
  { id: 35, categoria: "Bosques",    color: "mint",   iconKey: "wind",         titulo: "Los bosques regulan el clima",      descripcion: "Crean lluvia local y enfrían el ambiente varios grados." },
  { id: 36, categoria: "Bosques",    color: "mint",   iconKey: "shield",       titulo: "Defiende los primates",             descripcion: "El 60 % de las especies de primates están en peligro de extinción." },
  { id: 37, categoria: "Bosques",    color: "mint",   iconKey: "leaf",         titulo: "Aprende a compostar",               descripcion: "Los residuos orgánicos compostados nutren el suelo sin químicos." },
  { id: 38, categoria: "Bosques",    color: "mint",   iconKey: "shield",       titulo: "Apoya las áreas protegidas",        descripcion: "Solo el 17 % de la tierra mundial tiene algún nivel de protección." },
  { id: 39, categoria: "Bosques",    color: "mint",   iconKey: "leaf",         titulo: "Elige productos sin deforestación",  descripcion: "Soya, palma y carne son causas principales de tala ilegal." },
  { id: 40, categoria: "Bosques",    color: "mint",   iconKey: "tree",         titulo: "Adopta un árbol",                   descripcion: "Muchas organizaciones permiten financiar la protección de árboles reales." },

  // ── ENERGÍA (41-60) ─────────────────────────────
  { id: 41, categoria: "Energía",    color: "yellow", iconKey: "sun",          titulo: "Aprovecha la energía solar",       descripcion: "El sol envía más energía en una hora de la que usamos en un año." },
  { id: 42, categoria: "Energía",    color: "yellow", iconKey: "bulb",         titulo: "Cambia a bombillas LED",            descripcion: "Consumen un 80 % menos que las bombillas incandescentes." },
  { id: 43, categoria: "Energía",    color: "yellow", iconKey: "wind",         titulo: "Apoya la energía eólica",          descripcion: "Un aerogenerador compensa su fabricación en pocos meses de operación." },
  { id: 44, categoria: "Energía",    color: "yellow", iconKey: "bulb",         titulo: "Desconecta los aparatos en standby", descripcion: "El standby representa hasta el 10 % del consumo eléctrico del hogar." },
  { id: 45, categoria: "Energía",    color: "yellow", iconKey: "shield",       titulo: "Aísla bien tu hogar",               descripcion: "Una buena aislación reduce hasta el 50 % el consumo de calefacción." },
  { id: 46, categoria: "Energía",    color: "yellow", iconKey: "star",         titulo: "Carga tu auto eléctrico de noche",  descripcion: "De noche la red eléctrica usa más renovables y hay menos demanda." },
  { id: 47, categoria: "Energía",    color: "yellow", iconKey: "star",         titulo: "Revisa el sello energético",        descripcion: "Los electrodomésticos A+++ pueden ahorrar cientos al año en electricidad." },
  { id: 48, categoria: "Energía",    color: "yellow", iconKey: "drop",         titulo: "Ducha de 5 minutos",                descripcion: "Reduce hasta 50 litros de agua caliente y la energía asociada." },
  { id: 49, categoria: "Energía",    color: "yellow", iconKey: "wave",         titulo: "La hidroeléctrica responsable",     descripcion: "Bien diseñada, genera electricidad sin emisiones directas de carbono." },
  { id: 50, categoria: "Energía",    color: "yellow", iconKey: "recycle",      titulo: "Reciclar ahorra energía",           descripcion: "Reciclar aluminio gasta el 95 % menos energía que producirlo desde cero." },
  { id: 51, categoria: "Energía",    color: "yellow", iconKey: "thermometer",  titulo: "Ajusta el termostato 1 °C",         descripcion: "Un grado menos en invierno reduce el 7 % del consumo de calefacción." },
  { id: 52, categoria: "Energía",    color: "yellow", iconKey: "star",         titulo: "Carga al 80 %, no al 100 %",        descripcion: "Prolonga la vida de la batería y reduce ciclos innecesarios." },
  { id: 53, categoria: "Energía",    color: "yellow", iconKey: "bike",         titulo: "Pedalea en lugar de conducir",      descripcion: "Una bicicleta usa cero energía fósil y reduce emisiones por desplazamiento." },
  { id: 54, categoria: "Energía",    color: "yellow", iconKey: "building",     titulo: "Construye con materiales locales",  descripcion: "Reduce la energía embebida del transporte de materiales." },
  { id: 55, categoria: "Energía",    color: "yellow", iconKey: "bulb",         titulo: "Apaga la luz al salir",             descripcion: "Un hábito simple que puede ahorrar kilowatts-hora al mes." },
  { id: 56, categoria: "Energía",    color: "yellow", iconKey: "star",         titulo: "Usa baterías recargables",          descripcion: "Reducen residuos tóxicos y ahorran dinero a largo plazo." },
  { id: 57, categoria: "Energía",    color: "yellow", iconKey: "chart",        titulo: "Exige energía limpia a tu empresa",  descripcion: "Empresas que compran energía renovable reducen millones de toneladas de CO₂." },
  { id: 58, categoria: "Energía",    color: "yellow", iconKey: "globe",        titulo: "Apoya la red eléctrica inteligente", descripcion: "Las smart grids integran renovables y evitan el desperdicio." },
  { id: 59, categoria: "Energía",    color: "yellow", iconKey: "leaf",         titulo: "La biomasa responsable",            descripcion: "Residuos agrícolas pueden generar energía sin deforestar." },
  { id: 60, categoria: "Energía",    color: "yellow", iconKey: "star",         titulo: "El futuro es eléctrico",            descripcion: "Electrificar transporte e industria es la clave de la descarbonización." },

  // ── AGUA (61-80) ────────────────────────────────
  { id: 61, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "Cierra el grifo al lavarte",        descripcion: "Dejar el grifo abierto gasta 6 litros por minuto innecesariamente." },
  { id: 62, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "Recoge el agua de lluvia",          descripcion: "Puedes usarla para regar plantas y limpiar espacios exteriores." },
  { id: 63, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "Instala un aireador en el grifo",   descripcion: "Reduce el caudal hasta un 50 % sin perder presión." },
  { id: 64, categoria: "Agua",       color: "sky",    iconKey: "leaf",         titulo: "Riega por la mañana o al anochecer", descripcion: "Evita la evaporación y reduce el consumo hasta un 30 %." },
  { id: 65, categoria: "Agua",       color: "sky",    iconKey: "building",     titulo: "Exige menos agua a la industria",   descripcion: "La industria usa el 22 % del agua dulce mundial." },
  { id: 66, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "Menos carne, más agua",             descripcion: "1 kg de carne de vacuno requiere 15 000 litros de agua virtual." },
  { id: 67, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "Repara las fugas en casa",           descripcion: "Un grifo que gotea desperdicia hasta 30 litros diarios." },
  { id: 68, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "Limpia con balde, no con manguera",  descripcion: "Una manguera usa 200 L en el tiempo que un balde usa 10 L." },
  { id: 69, categoria: "Agua",       color: "sky",    iconKey: "leaf",         titulo: "Cuida los humedales",               descripcion: "Regulan inundaciones, filtran agua y albergan biodiversidad única." },
  { id: 70, categoria: "Agua",       color: "sky",    iconKey: "paw",          titulo: "Protege a los anfibios",             descripcion: "Son los primeros en indicar que un ecosistema acuático está enfermo." },
  { id: 71, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "Bebe agua del grifo",               descripcion: "En muchos países es segura y elimina millones de botellas plásticas." },
  { id: 72, categoria: "Agua",       color: "sky",    iconKey: "seedling",     titulo: "Apoya la agricultura de precisión",  descripcion: "Usa sensores para aplicar justo el agua que el cultivo necesita." },
  { id: 73, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "No tires aceite por el desagüe",     descripcion: "Un litro de aceite contamina un millón de litros de agua." },
  { id: 74, categoria: "Agua",       color: "sky",    iconKey: "globe",        titulo: "Defiende los glaciares",            descripcion: "Son reservas de agua dulce para cientos de millones de personas." },
  { id: 75, categoria: "Agua",       color: "sky",    iconKey: "leaf",         titulo: "Instala jardines de lluvia",         descripcion: "Absorben el escurrimiento urbano y recargan los acuíferos." },
  { id: 76, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "Usa detergentes biodegradables",     descripcion: "Los convencionales contaminan ríos y lagos con fosfatos." },
  { id: 77, categoria: "Agua",       color: "sky",    iconKey: "fish",         titulo: "No pestes ríos con químicos",       descripcion: "Los pesticidas destruyen la vida acuática río abajo." },
  { id: 78, categoria: "Agua",       color: "sky",    iconKey: "earth",        titulo: "El agua es un derecho humano",       descripcion: "2 200 millones de personas aún carecen de agua potable segura." },
  { id: 79, categoria: "Agua",       color: "sky",    iconKey: "leaf",         titulo: "Planta vegetación autóctona",       descripcion: "Requiere hasta un 75 % menos riego que las plantas exóticas." },
  { id: 80, categoria: "Agua",       color: "sky",    iconKey: "wave",         titulo: "Mantén limpios los ríos de tu ciudad", descripcion: "Los ríos urbanos limpios mejoran la calidad de vida de millones." },

  // ── RESIDUOS (81-100) ───────────────────────────
  { id: 81,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "Separa tus residuos",              descripcion: "El reciclaje correcto reduce hasta un 70 % la basura que va al vertedero." },
  { id: 82,  categoria: "Residuos",  color: "lilac",  iconKey: "leaf",         titulo: "Lleva tu bolsa de tela",            descripcion: "Una bolsa de tela reemplaza cientos de bolsas de plástico de un solo uso." },
  { id: 83,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "Usa envases reutilizables",         descripcion: "Evitan decenas de miles de envases desechables a lo largo de tu vida." },
  { id: 84,  categoria: "Residuos",  color: "lilac",  iconKey: "book",         titulo: "Imprime menos",                     descripcion: "El papel representa el 26 % de los residuos de oficina." },
  { id: 85,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "Rechaza el sobreempaquetado",       descripcion: "Elige productos con el mínimo de envase necesario." },
  { id: 86,  categoria: "Residuos",  color: "lilac",  iconKey: "seedling",     titulo: "Compostar los residuos orgánicos",  descripcion: "El 40 % de los residuos domésticos son orgánicos y compostables." },
  { id: 87,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "Recicla tus aparatos electrónicos", descripcion: "Los e-waste contienen metales tóxicos y también materiales valiosos." },
  { id: 88,  categoria: "Residuos",  color: "lilac",  iconKey: "star",         titulo: "Compra ropa de segunda mano",       descripcion: "La industria de la moda genera el 10 % de las emisiones globales." },
  { id: 89,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "Aceite usado al punto limpio",      descripcion: "Se convierte en biodiesel; jamás debe ir por el desagüe." },
  { id: 90,  categoria: "Residuos",  color: "lilac",  iconKey: "shield",       titulo: "Lleva los medicamentos al farmacéutico", descripcion: "No tirarlos al agua evita contaminación farmacéutica grave." },
  { id: 91,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "Repara antes de reemplazar",        descripcion: "El derecho a reparar reduce millones de toneladas de e-waste." },
  { id: 92,  categoria: "Residuos",  color: "lilac",  iconKey: "heart",        titulo: "Regala experiencias, no objetos",   descripcion: "Reduce producción, packaging y residuos al mismo tiempo." },
  { id: 93,  categoria: "Residuos",  color: "lilac",  iconKey: "leaf",         titulo: "Planifica tu compra de alimentos",  descripcion: "El 30 % de la comida mundial se desperdicia antes de consumirse." },
  { id: 94,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "Refill en lugar de recomprar",      descripcion: "Las tiendas a granel reducen envases hasta en un 90 %." },
  { id: 95,  categoria: "Residuos",  color: "lilac",  iconKey: "star",         titulo: "Cero residuos es una meta posible", descripcion: "Comunidades de todo el mundo ya desvían el 90 % de sus residuos." },
  { id: 96,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "Reutiliza antes de reciclar",       descripcion: "La jerarquía: reducir → reutilizar → reciclar → recuperar → eliminar." },
  { id: 97,  categoria: "Residuos",  color: "lilac",  iconKey: "shield",       titulo: "Lleva las pilas al punto de recogida", descripcion: "Contienen mercurio, cadmio y plomo — no van a la basura general." },
  { id: 98,  categoria: "Residuos",  color: "lilac",  iconKey: "leaf",         titulo: "Usa pañuelos de tela",              descripcion: "Los pañuelos desechables suman millones de toneladas de residuos." },
  { id: 99,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "Apoya la economía circular",        descripcion: "Un modelo que elimina el concepto de basura, reutilizando todo." },
  { id: 100, categoria: "Residuos",  color: "lilac",  iconKey: "earth",        titulo: "Cada residuo cuenta",               descripcion: "La suma de millones de pequeñas acciones cambia el planeta." },

  // ── TRANSPORTE (101-120) ─────────────────────────
  { id: 101, categoria: "Transporte", color: "peach",  iconKey: "bus",         titulo: "Usa el transporte público",        descripcion: "Un autobús lleno emite 20 veces menos CO₂ por pasajero que un auto." },
  { id: 102, categoria: "Transporte", color: "peach",  iconKey: "bike",        titulo: "La bici es el futuro urbano",       descripcion: "Para trayectos de menos de 5 km, la bici es más rápida y más sana." },
  { id: 103, categoria: "Transporte", color: "peach",  iconKey: "star",        titulo: "Camina cuando puedas",              descripcion: "Cero emisiones, mejor salud, calles más vivas." },
  { id: 104, categoria: "Transporte", color: "peach",  iconKey: "bus",         titulo: "Comparte tu coche",                 descripcion: "El carpooling reduce a la mitad las emisiones por persona." },
  { id: 105, categoria: "Transporte", color: "peach",  iconKey: "globe",       titulo: "Vuela menos, disfruta más",         descripcion: "Un vuelo transatlántico emite tanto CO₂ como 3 meses de auto." },
  { id: 106, categoria: "Transporte", color: "peach",  iconKey: "bus",         titulo: "Viaja en tren cuando sea posible",  descripcion: "El tren emite 6 veces menos CO₂ que el avión en el mismo trayecto." },
  { id: 107, categoria: "Transporte", color: "peach",  iconKey: "star",        titulo: "Considera un vehículo eléctrico",   descripcion: "Con red eléctrica limpia, emite un 70 % menos de CO₂ que uno de gasolina." },
  { id: 108, categoria: "Transporte", color: "peach",  iconKey: "bike",        titulo: "El patinete para el último kilómetro", descripcion: "Complementa el transporte público reduciendo el uso del auto." },
  { id: 109, categoria: "Transporte", color: "peach",  iconKey: "building",    titulo: "Teletrabaja cuando sea posible",    descripcion: "Un día menos de desplazamiento por semana reduce un 20 % las emisiones." },
  { id: 110, categoria: "Transporte", color: "peach",  iconKey: "bus",         titulo: "Agrupa tus recados en un solo viaje", descripcion: "Planificar rutas reduce km recorridos y combustible quemado." },
  { id: 111, categoria: "Transporte", color: "peach",  iconKey: "leaf",        titulo: "Mantén tu auto a punto",            descripcion: "Llantas bien infladas y filtros limpios reducen el consumo hasta un 15 %." },
  { id: 112, categoria: "Transporte", color: "peach",  iconKey: "star",        titulo: "Conduce a velocidad constante",     descripcion: "Las aceleraciones y frenadas bruscas aumentan el consumo hasta un 40 %." },
  { id: 113, categoria: "Transporte", color: "peach",  iconKey: "building",    titulo: "Apoya las ciudades de 15 minutos",  descripcion: "Diseñar ciudades donde todo está cerca elimina viajes innecesarios." },
  { id: 114, categoria: "Transporte", color: "peach",  iconKey: "leaf",        titulo: "Los biocombustibles avanzados",     descripcion: "Algas y residuos pueden producir combustible sin usar tierras agrícolas." },
  { id: 115, categoria: "Transporte", color: "peach",  iconKey: "wave",        titulo: "Los cruceros más eficientes",       descripcion: "Exige a la industria naviera adoptar propulsión de hidrógeno." },
  { id: 116, categoria: "Transporte", color: "peach",  iconKey: "globe",       titulo: "Esquí sostenible",                  descripcion: "Las estaciones de esquí son muy dependientes de la energía y el agua." },
  { id: 117, categoria: "Transporte", color: "peach",  iconKey: "earth",       titulo: "Turismo local primero",             descripcion: "Explorar tu región reduce emisiones y apoya la economía local." },
  { id: 118, categoria: "Transporte", color: "peach",  iconKey: "recycle",     titulo: "Agrupa tus pedidos online",         descripcion: "Una sola entrega es más eficiente que varias entregas separadas." },
  { id: 119, categoria: "Transporte", color: "peach",  iconKey: "wave",        titulo: "El transporte fluvial es más limpio", descripcion: "Mover mercancía por río emite mucho menos que por camión." },
  { id: 120, categoria: "Transporte", color: "peach",  iconKey: "star",        titulo: "¿Realmente necesitas un auto?",     descripcion: "Pregúntate cuánto realmente lo usas — quizás es menos de lo que piensas." },

  // ── ALIMENTACIÓN (121-150) ───────────────────────
  { id: 121, categoria: "Alimentación", color: "mint", iconKey: "leaf",        titulo: "Come más vegetales",             descripcion: "Una dieta plant-based reduce tu huella de carbono hasta un 73 %." },
  { id: 122, categoria: "Alimentación", color: "mint", iconKey: "leaf",        titulo: "Reduce el consumo de carne roja", descripcion: "La ganadería produce más gases de efecto invernadero que el transporte." },
  { id: 123, categoria: "Alimentación", color: "mint", iconKey: "seedling",    titulo: "Compra local y de temporada",    descripcion: "Los alimentos locales viajan menos y son más nutritivos." },
  { id: 124, categoria: "Alimentación", color: "mint", iconKey: "bird",        titulo: "Huevos de gallinas camperas",    descripcion: "Menor impacto ambiental y mejor bienestar animal." },
  { id: 125, categoria: "Alimentación", color: "mint", iconKey: "fish",        titulo: "Elige pescado sostenible",       descripcion: "Consulta la guía de pesca sostenible de tu país antes de comprar." },
  { id: 126, categoria: "Alimentación", color: "mint", iconKey: "seedling",    titulo: "Apoya la agricultura ecológica", descripcion: "Sin pesticidas, respeta el suelo, la biodiversidad y el agua." },
  { id: 127, categoria: "Alimentación", color: "mint", iconKey: "leaf",        titulo: "Aprovecha las sobras",           descripcion: "Cocinar con sobras puede reducir tu basura alimentaria hasta un 30 %." },
  { id: 128, categoria: "Alimentación", color: "mint", iconKey: "seedling",    titulo: "Prueba proteínas alternativas",  descripcion: "Legumbres, tofu, tempeh y hongos tienen huella de carbono mínima." },
  { id: 129, categoria: "Alimentación", color: "mint", iconKey: "leaf",        titulo: "Elige cacao de comercio justo",  descripcion: "El cacao convencional a menudo implica deforestación y explotación." },
  { id: 130, categoria: "Alimentación", color: "mint", iconKey: "leaf",        titulo: "Café con certificación sostenible", descripcion: "Busca sellos Rainforest Alliance o Fair Trade en tu café." },
  { id: 131, categoria: "Alimentación", color: "mint", iconKey: "drop",        titulo: "Consume aguacate con moderación", descripcion: "Requiere mucha agua; consúmelo de fuentes cercanas y responsables." },
  { id: 132, categoria: "Alimentación", color: "mint", iconKey: "star",        titulo: "Panadería artesanal local",      descripcion: "Apoya la economía circular y reduce el packaging industrial." },
  { id: 133, categoria: "Alimentación", color: "mint", iconKey: "seedling",    titulo: "Cultiva en casa",                descripcion: "Una maceta de tomates o hierbas ya es un paso hacia la soberanía alimentaria." },
  { id: 134, categoria: "Alimentación", color: "mint", iconKey: "flower",      titulo: "Planta flores para las abejas",  descripcion: "Sin polinizadores, el 70 % de los cultivos desaparecerían." },
  { id: 135, categoria: "Alimentación", color: "mint", iconKey: "leaf",        titulo: "El aceite de oliva extra virgen", descripcion: "Cultivo mediterráneo ancestral con menor huella que las grasas industriales." },
  { id: 136, categoria: "Alimentación", color: "mint", iconKey: "leaf",        titulo: "Los frutos secos como proteína", descripcion: "Su producción emite hasta 10 veces menos CO₂ que la carne de vacuno." },
  { id: 137, categoria: "Alimentación", color: "mint", iconKey: "leaf",        titulo: "Hierbas aromáticas frescas",     descripcion: "Reemplazan la sal y reducen el sodio sin esfuerzo." },
  { id: 138, categoria: "Alimentación", color: "mint", iconKey: "drop",        titulo: "Zumos naturales sin envase",     descripcion: "Un exprimidor casero elimina decenas de botellas plásticas al mes." },
  { id: 139, categoria: "Alimentación", color: "mint", iconKey: "leaf",        titulo: "La dieta mediterránea y el planeta", descripcion: "Cereales, legumbres, verduras y poco procesado: es sana y sostenible." },
  { id: 140, categoria: "Alimentación", color: "mint", iconKey: "recycle",     titulo: "Lleva tu tupper al trabajo",     descripcion: "Evitas envases desechables y controlas mejor lo que comes." },
  { id: 141, categoria: "Alimentación", color: "mint", iconKey: "leaf",        titulo: "Revisa tu nevera regularmente",  descripcion: "Organizar los alimentos reduce el desperdicio hasta un 25 %." },
  { id: 142, categoria: "Alimentación", color: "mint", iconKey: "leaf",        titulo: "Un día sin carne a la semana",   descripcion: "Si todos lo hiciéramos, reduciríamos las emisiones ganaderas un 14 %." },
  { id: 143, categoria: "Alimentación", color: "mint", iconKey: "flower",      titulo: "Frutas del bosque locales",      descripcion: "Frambuesas, arándanos o moras crecen en tu región sin necesidad de importar." },
  { id: 144, categoria: "Alimentación", color: "mint", iconKey: "seedling",    titulo: "Maíz nativo vs transgénico",     descripcion: "El maíz nativo conserva biodiversidad y cultura ancestral." },
  { id: 145, categoria: "Alimentación", color: "mint", iconKey: "bird",        titulo: "Aves de corral locales",         descripcion: "Menor transporte, menor impacto y mayor frescura garantizada." },
  { id: 146, categoria: "Alimentación", color: "mint", iconKey: "seedling",    titulo: "Las legumbres son superalimentos", descripcion: "Fijan nitrógeno en el suelo, reduciendo el uso de fertilizantes químicos." },
  { id: 147, categoria: "Alimentación", color: "mint", iconKey: "leaf",        titulo: "Té sin bolsita de plástico",     descripcion: "Muchas bolsitas de té contienen polipropileno — usa hojas sueltas." },
  { id: 148, categoria: "Alimentación", color: "mint", iconKey: "recycle",     titulo: "Conservas caseras",               descripcion: "Aprovechan excedentes de cosecha y eliminan la cadena de frío industrial." },
  { id: 149, categoria: "Alimentación", color: "mint", iconKey: "star",        titulo: "Gastronomía local como patrimonio", descripcion: "Las tradiciones culinarias locales son sostenibles por definición." },
  { id: 150, categoria: "Alimentación", color: "mint", iconKey: "leaf",        titulo: "Vino local y biodinámico",        descripcion: "La viticultura biodinámica mejora el suelo y respeta el ecosistema." },

  // ── BIODIVERSIDAD (151-170) ──────────────────────
  { id: 151, categoria: "Biodiversidad", color: "lilac", iconKey: "paw",       titulo: "Protege a los grandes felinos",  descripcion: "Son reguladores clave de los ecosistemas en todo el mundo." },
  { id: 152, categoria: "Biodiversidad", color: "lilac", iconKey: "bird",      titulo: "Conserva los flamencos",         descripcion: "Indicadores de salud de los humedales salados de todo el mundo." },
  { id: 153, categoria: "Biodiversidad", color: "lilac", iconKey: "paw",       titulo: "Los elefantes son jardineros",    descripcion: "Dispersan semillas y crean claros que permiten la renovación del bosque." },
  { id: 154, categoria: "Biodiversidad", color: "lilac", iconKey: "leaf",      titulo: "Jardines amigables con la fauna", descripcion: "Un montón de hojas secas puede ser el hogar de erizos e invertebrados." },
  { id: 155, categoria: "Biodiversidad", color: "lilac", iconKey: "flower",    titulo: "Los insectos son esenciales",     descripcion: "Polinizan, descomponen materia orgánica y alimentan aves y reptiles." },
  { id: 156, categoria: "Biodiversidad", color: "lilac", iconKey: "flower",    titulo: "Planta flores autóctonas",        descripcion: "Atraen polinizadores locales mucho más que las flores exóticas." },
  { id: 157, categoria: "Biodiversidad", color: "lilac", iconKey: "bird",      titulo: "Instala cajas nido",              descripcion: "Ayudan a las aves a criar en entornos urbanizados." },
  { id: 158, categoria: "Biodiversidad", color: "lilac", iconKey: "paw",       titulo: "Protege los reptiles",            descripcion: "Controlan plagas de insectos y roedores de forma natural." },
  { id: 159, categoria: "Biodiversidad", color: "lilac", iconKey: "shield",    titulo: "No uses plaguicidas en casa",     descripcion: "Los pesticidas domésticos matan insectos beneficiosos y contaminan el suelo." },
  { id: 160, categoria: "Biodiversidad", color: "lilac", iconKey: "flower",    titulo: "Apoya a los apicultores locales", descripcion: "Las abejas criadas localmente fortalecen los ecosistemas de tu región." },
  { id: 161, categoria: "Biodiversidad", color: "lilac", iconKey: "tree",      titulo: "La biodiversidad es resiliencia",  descripcion: "Más diversidad = mayor capacidad de los ecosistemas para recuperarse." },
  { id: 162, categoria: "Biodiversidad", color: "lilac", iconKey: "paw",       titulo: "La reintroducción del lobo",      descripcion: "En Yellowstone restauró ríos, bosques y fauna al regular ciervos." },
  { id: 163, categoria: "Biodiversidad", color: "lilac", iconKey: "leaf",      titulo: "Conserva las plantas medicinales", descripcion: "El 70 % de los medicamentos tienen origen en plantas silvestres." },
  { id: 164, categoria: "Biodiversidad", color: "lilac", iconKey: "wave",      titulo: "Los océanos necesitan corredores", descripcion: "Las rutas migratorias marinas deben estar libres de tráfico y ruido." },
  { id: 165, categoria: "Biodiversidad", color: "lilac", iconKey: "bird",      titulo: "Las aves rapaces controlan roedores", descripcion: "Un búho devora hasta 1 000 ratones al año, sin pesticidas." },
  { id: 166, categoria: "Biodiversidad", color: "lilac", iconKey: "seedling",  titulo: "Apoya los bancos de semillas",     descripcion: "Preservan variedades agrícolas que podrían salvar futuras cosechas." },
  { id: 167, categoria: "Biodiversidad", color: "lilac", iconKey: "flower",    titulo: "El efecto mariposa es real",       descripcion: "Cada especie perdida afecta a decenas de otras en la red trófica." },
  { id: 168, categoria: "Biodiversidad", color: "lilac", iconKey: "fish",      titulo: "Los peces de agua dulce en peligro", descripcion: "El 30 % de las especies de agua dulce están amenazadas de extinción." },
  { id: 169, categoria: "Biodiversidad", color: "lilac", iconKey: "seedling",  titulo: "Conserva las variedades agrícolas", descripcion: "Solo 9 cultivos alimentan el 66 % de la humanidad — una fragilidad enorme." },
  { id: 170, categoria: "Biodiversidad", color: "lilac", iconKey: "earth",     titulo: "La naturaleza vale billones",      descripcion: "Los servicios ecosistémicos representan 125 billones de dólares al año." },

  // ── CLIMA (171-190) ──────────────────────────────
  { id: 171, categoria: "Clima",     color: "sky",    iconKey: "thermometer",  titulo: "Limita el calentamiento a 1,5 °C",  descripcion: "Más allá de eso, los efectos del cambio climático se vuelven catastróficos." },
  { id: 172, categoria: "Clima",     color: "sky",    iconKey: "wind",         titulo: "Los huracanes se intensifican",       descripcion: "Aguas más cálidas dan más energía a los ciclones tropicales." },
  { id: 173, categoria: "Clima",     color: "sky",    iconKey: "globe",        titulo: "Los glaciares retroceden",           descripcion: "El 68 % del agua dulce del mundo está atrapada en hielo glaciar." },
  { id: 174, categoria: "Clima",     color: "sky",    iconKey: "wave",         titulo: "El nivel del mar sube",              descripcion: "Ya ha subido 20 cm desde 1900; podría subir 1 m más este siglo." },
  { id: 175, categoria: "Clima",     color: "sky",    iconKey: "globe",        titulo: "La desertificación avanza",          descripcion: "1 500 millones de personas viven en zonas afectadas por la sequía." },
  { id: 176, categoria: "Clima",     color: "sky",    iconKey: "drop",         titulo: "Las lluvias se vuelven extremas",    descripcion: "El clima cálido retiene más vapor de agua, intensificando tormentas." },
  { id: 177, categoria: "Clima",     color: "sky",    iconKey: "globe",        titulo: "Defensa del Ártico y la Antártida",  descripcion: "Son refrigeradoras naturales que regulan el clima planetario." },
  { id: 178, categoria: "Clima",     color: "sky",    iconKey: "tree",         titulo: "Los sumideros de carbono",           descripcion: "Bosques, océanos y suelos absorben el 50 % del CO₂ que emitimos." },
  { id: 179, categoria: "Clima",     color: "sky",    iconKey: "book",         titulo: "La ciencia del clima es clara",      descripcion: "El 97 % de los científicos coincide: el cambio climático es de origen humano." },
  { id: 180, categoria: "Clima",     color: "sky",    iconKey: "earth",        titulo: "El Acuerdo de París",                descripcion: "196 países se comprometieron a reducir emisiones en 2015." },
  { id: 181, categoria: "Clima",     color: "sky",    iconKey: "leaf",         titulo: "El metano también importa",          descripcion: "Es 80 veces más potente que el CO₂ a 20 años — la ganadería es una fuente clave." },
  { id: 182, categoria: "Clima",     color: "sky",    iconKey: "sun",          titulo: "La transición energética es urgente", descripcion: "Para 2050 necesitamos emitir cero carbono neto en la generación de energía." },
  { id: 183, categoria: "Clima",     color: "sky",    iconKey: "wave",         titulo: "El permafrost libera metano",        descripcion: "Al descongelarse, libera gas que acelera el calentamiento en espiral." },
  { id: 184, categoria: "Clima",     color: "sky",    iconKey: "building",     titulo: "Las ciudades son clave",             descripcion: "Representan el 70 % de las emisiones globales y el 50 % de la población." },
  { id: 185, categoria: "Clima",     color: "sky",    iconKey: "tree",         titulo: "La reforestación masiva es posible",  descripcion: "1 billón de árboles podrían absorber el 25 % del carbono atmosférico." },
  { id: 186, categoria: "Clima",     color: "sky",    iconKey: "chart",        titulo: "Finanzas climáticas responsables",   descripcion: "No inviertas en empresas que financian combustibles fósiles." },
  { id: 187, categoria: "Clima",     color: "sky",    iconKey: "star",         titulo: "Sé un activista climático",          descripcion: "La presión ciudadana es el motor histórico de cambios de política." },
  { id: 188, categoria: "Clima",     color: "sky",    iconKey: "seedling",     titulo: "La agricultura regenerativa",        descripcion: "Puede secuestrar suficiente carbono para compensar el 10 % de emisiones globales." },
  { id: 189, categoria: "Clima",     color: "sky",    iconKey: "star",         titulo: "El almacenamiento de energía",       descripcion: "Baterías y bombeos de agua permiten usar renovables cuando el sol no brilla." },
  { id: 190, categoria: "Clima",     color: "sky",    iconKey: "earth",        titulo: "Actúa ahora, no después",            descripcion: "Cada año de retraso hace la solución más costosa y más difícil." },

  // ── EDUCACIÓN AMBIENTAL (191-210) ────────────────
  { id: 191, categoria: "Educación", color: "pink",   iconKey: "book",         titulo: "Aprende sobre tu ecosistema",       descripcion: "Conocer tu entorno natural es el primer paso para protegerlo." },
  { id: 192, categoria: "Educación", color: "pink",   iconKey: "book",         titulo: "La educación ambiental en la escuela", descripcion: "Los niños que aprenden sobre naturaleza son adultos más responsables." },
  { id: 193, categoria: "Educación", color: "pink",   iconKey: "heart",        titulo: "Enseña con el ejemplo",             descripcion: "Los hábitos sostenibles de los adultos moldean los de los niños." },
  { id: 194, categoria: "Educación", color: "pink",   iconKey: "book",         titulo: "Apoya la ciencia ambiental",        descripcion: "Los datos son la base de las políticas de conservación efectivas." },
  { id: 195, categoria: "Educación", color: "pink",   iconKey: "earth",        titulo: "Sal a explorar la naturaleza",      descripcion: "El contacto directo con el medio natural genera amor y responsabilidad." },
  { id: 196, categoria: "Educación", color: "pink",   iconKey: "book",         titulo: "Lee sobre sostenibilidad",          descripcion: "Hay cientos de libros accesibles que cambian perspectivas radicalmente." },
  { id: 197, categoria: "Educación", color: "pink",   iconKey: "star",         titulo: "Comparte documentales de naturaleza", descripcion: "Pueden despertar la conciencia ambiental en familiares y amigos." },
  { id: 198, categoria: "Educación", color: "pink",   iconKey: "flower",       titulo: "Involucra a los niños en la naturaleza", descripcion: "Jardines, huertos y parques son aulas extraordinarias." },
  { id: 199, categoria: "Educación", color: "pink",   iconKey: "globe",        titulo: "Sigue a científicos en redes",      descripcion: "La divulgación científica directa combate la desinformación climática." },
  { id: 200, categoria: "Educación", color: "pink",   iconKey: "heart",        titulo: "Únete a grupos locales",            descripcion: "La acción colectiva multiplica el impacto individual." },
  { id: 201, categoria: "Educación", color: "pink",   iconKey: "chart",        titulo: "Conoce tu huella de carbono",       descripcion: "Calculadoras online te muestran dónde tienes más margen de mejora." },
  { id: 202, categoria: "Educación", color: "pink",   iconKey: "leaf",         titulo: "La permacultura como filosofía",    descripcion: "Diseña tu entorno para trabajar con la naturaleza, no contra ella." },
  { id: 203, categoria: "Educación", color: "pink",   iconKey: "seedling",     titulo: "Crea un huerto comunitario",        descripcion: "Fortalece vínculos, produce alimentos locales y educa a todos." },
  { id: 204, categoria: "Educación", color: "pink",   iconKey: "heart",        titulo: "Habla de sostenibilidad en casa",   descripcion: "Las conversaciones familiares sobre el medio ambiente generan cambio." },
  { id: 205, categoria: "Educación", color: "pink",   iconKey: "bird",         titulo: "Participa en avistamientos de aves",  descripcion: "El ciudadano científico aporta datos valiosos para la conservación." },
  { id: 206, categoria: "Educación", color: "pink",   iconKey: "star",         titulo: "Astronomía y respeto por la Tierra", descripcion: "Ver la Tierra desde el espacio cambia para siempre la perspectiva humana." },
  { id: 207, categoria: "Educación", color: "pink",   iconKey: "star",         titulo: "El arte como herramienta ambiental", descripcion: "Murales, instalaciones y música amplifican los mensajes ecologistas." },
  { id: 208, categoria: "Educación", color: "pink",   iconKey: "shield",       titulo: "Exige políticas climáticas",        descripcion: "Escribe a tus representantes y vota por el clima en cada elección." },
  { id: 209, categoria: "Educación", color: "pink",   iconKey: "book",         titulo: "El conocimiento indígena del medio", descripcion: "Las comunidades originarias guardan siglos de sabiduría ecológica." },
  { id: 210, categoria: "Educación", color: "pink",   iconKey: "star",         titulo: "La tecnología verde es tu aliada",   descripcion: "Apps, sensores y IA ayudan a monitorizar y proteger el medio ambiente." },

  // ── SUELO Y AGRICULTURA (211-230) ────────────────
  { id: 211, categoria: "Suelo",     color: "mint",   iconKey: "seedling",     titulo: "El suelo está vivo",               descripcion: "1 cucharada de tierra fértil contiene más organismos que humanos en la Tierra." },
  { id: 212, categoria: "Suelo",     color: "mint",   iconKey: "seedling",     titulo: "La rotación de cultivos",           descripcion: "Alterna cultivos para mantener el suelo fértil sin fertilizantes químicos." },
  { id: 213, categoria: "Suelo",     color: "mint",   iconKey: "seedling",     titulo: "Las lombrices son ingenieras del suelo", descripcion: "Airean y fertilizan el suelo de forma natural e incansable." },
  { id: 214, categoria: "Suelo",     color: "mint",   iconKey: "leaf",         titulo: "Cubiertas vegetales en invierno",   descripcion: "Protegen el suelo de la erosión y añaden materia orgánica." },
  { id: 215, categoria: "Suelo",     color: "mint",   iconKey: "seedling",     titulo: "La labranza mínima protege el suelo", descripcion: "Remover el suelo libera carbono y destruye la red de hongos." },
  { id: 216, categoria: "Suelo",     color: "mint",   iconKey: "tree",         titulo: "La agroforestería combina árboles y cultivos", descripcion: "Mejora la biodiversidad, el suelo y la productividad agrícola." },
  { id: 217, categoria: "Suelo",     color: "mint",   iconKey: "shield",       titulo: "Evita los fertilizantes de síntesis", descripcion: "El exceso de nitrógeno contamina acuíferos y genera zonas muertas en el mar." },
  { id: 218, categoria: "Suelo",     color: "mint",   iconKey: "drop",         titulo: "El suelo almacena agua",             descripcion: "Un suelo sano retiene el agua de lluvia y previene inundaciones." },
  { id: 219, categoria: "Suelo",     color: "mint",   iconKey: "earth",        titulo: "El suelo captura carbono",           descripcion: "Los suelos del mundo almacenan 3 veces más carbono que la atmósfera." },
  { id: 220, categoria: "Suelo",     color: "mint",   iconKey: "globe",        titulo: "Frena la desertificación",          descripcion: "La vegetación ancla el suelo; sin ella, el viento lo dispersa para siempre." },
  { id: 221, categoria: "Suelo",     color: "mint",   iconKey: "flower",       titulo: "Jardines sin césped",               descripcion: "Las plantas autóctonas requieren menos agua y alimentan más fauna." },
  { id: 222, categoria: "Suelo",     color: "mint",   iconKey: "seedling",     titulo: "Compostar en casa",                 descripcion: "Devuelve nutrientes al suelo y reduce residuos orgánicos un 40 %." },
  { id: 223, categoria: "Suelo",     color: "mint",   iconKey: "seedling",     titulo: "El biochar mejora suelos pobres",    descripcion: "Carbón vegetal activado que retiene nutrientes y humedad por siglos." },
  { id: 224, categoria: "Suelo",     color: "mint",   iconKey: "seedling",     titulo: "Vermicompostaje urbano",            descripcion: "Con una caja de lombrices puedes compostar en un apartamento." },
  { id: 225, categoria: "Suelo",     color: "mint",   iconKey: "seedling",     titulo: "Semillas autóctonas",               descripcion: "Las variedades locales están adaptadas al suelo y el clima de tu región." },
  { id: 226, categoria: "Suelo",     color: "mint",   iconKey: "tree",         titulo: "Aprende sobre micorrizas",          descripcion: "Son la internet del bosque, conectando árboles e intercambiando recursos." },
  { id: 227, categoria: "Suelo",     color: "mint",   iconKey: "drop",         titulo: "Suelo permeable en jardines",       descripcion: "El asfalto impide la recarga de acuíferos y provoca inundaciones." },
  { id: 228, categoria: "Suelo",     color: "mint",   iconKey: "leaf",         titulo: "La ganadería extensiva regenerativa", descripcion: "El pastoreo bien gestionado puede restaurar praderas degradadas." },
  { id: 229, categoria: "Suelo",     color: "mint",   iconKey: "seedling",     titulo: "Rocas molidas como fertilizante",   descripcion: "Añaden minerales al suelo de forma natural y lenta, sin contaminar." },
  { id: 230, categoria: "Suelo",     color: "mint",   iconKey: "earth",        titulo: "Sin suelo no hay comida",           descripcion: "Tardamos 1 000 años en formar 2,5 cm de suelo fértil — cuídalo." },

  // ── AIRE Y CONTAMINACIÓN (231-250) ───────────────
  { id: 231, categoria: "Aire",      color: "sky",    iconKey: "wind",         titulo: "El aire limpio es un derecho",      descripcion: "9 de cada 10 personas respiran aire con niveles contaminantes peligrosos." },
  { id: 232, categoria: "Aire",      color: "sky",    iconKey: "building",     titulo: "Exige emisiones industriales cero", descripcion: "Las fábricas pueden filtrar sus chimeneas con tecnología ya disponible." },
  { id: 233, categoria: "Aire",      color: "sky",    iconKey: "tree",         titulo: "Los árboles filtran el aire",       descripcion: "Un árbol urbano puede absorber 100 g de contaminación al año." },
  { id: 234, categoria: "Aire",      color: "sky",    iconKey: "bus",          titulo: "Las zonas de bajas emisiones funcionan", descripcion: "En Londres y Madrid han reducido el NO₂ hasta en un 40 %." },
  { id: 235, categoria: "Aire",      color: "sky",    iconKey: "wind",         titulo: "Ventila tu hogar 10 minutos al día", descripcion: "El aire interior puede ser 5 veces más contaminado que el exterior." },
  { id: 236, categoria: "Aire",      color: "sky",    iconKey: "leaf",         titulo: "Plantas purificadoras de interior",  descripcion: "Potus, espatifilo y helechos filtran VOCs del aire de tu hogar." },
  { id: 237, categoria: "Aire",      color: "sky",    iconKey: "flame",        titulo: "No quemes residuos",               descripcion: "Quemar plástico o biomasa en espacios abiertos genera dioxinas tóxicas." },
  { id: 238, categoria: "Aire",      color: "sky",    iconKey: "shield",       titulo: "Productos de limpieza sin VOCs",    descripcion: "Los compuestos volátiles de los detergentes contaminan el aire interior." },
  { id: 239, categoria: "Aire",      color: "sky",    iconKey: "wind",         titulo: "El tabaco contamina el aire",       descripcion: "El humo del tabaco contiene más de 7 000 sustancias químicas." },
  { id: 240, categoria: "Aire",      color: "sky",    iconKey: "bulb",         titulo: "Cocinas de inducción vs gas",        descripcion: "El gas natural quemado en interiores emite NO₂ peligroso para la salud." },
  { id: 241, categoria: "Aire",      color: "sky",    iconKey: "flame",        titulo: "Quema de rastrojos: ¡no!",          descripcion: "Genera partículas PM2.5 que penetran en los pulmones y causan enfermedades." },
  { id: 242, categoria: "Aire",      color: "sky",    iconKey: "globe",        titulo: "La contaminación cruza fronteras",  descripcion: "El SO₂ de Asia llega a América; el polvo del Sahara llega a Europa." },
  { id: 243, categoria: "Aire",      color: "sky",    iconKey: "tree",         titulo: "Corredores verdes urbanos",        descripcion: "Las avenidas arboladas reducen la temperatura hasta 8 °C y filtran el aire." },
  { id: 244, categoria: "Aire",      color: "sky",    iconKey: "wind",         titulo: "El smog cuesta vidas",              descripcion: "7 millones de personas mueren prematuramente por contaminación del aire cada año." },
  { id: 245, categoria: "Aire",      color: "sky",    iconKey: "shield",       titulo: "Elige pinturas sin disolventes",    descripcion: "Las pinturas de base agua emiten hasta 10 veces menos VOCs." },
  { id: 246, categoria: "Aire",      color: "sky",    iconKey: "leaf",         titulo: "Techos y paredes verdes",           descripcion: "Enfrían edificios, retienen agua y mejoran la calidad del aire urbano." },
  { id: 247, categoria: "Aire",      color: "sky",    iconKey: "bike",         titulo: "Menos coches = aire más limpio",    descripcion: "Madrid en confinamiento (2020) redujo el NO₂ un 75 % en días." },
  { id: 248, categoria: "Aire",      color: "sky",    iconKey: "globe",        titulo: "Activa alertas de calidad del aire", descripcion: "Apps como IQAir o AirVisual te informan en tiempo real de los niveles." },
  { id: 249, categoria: "Aire",      color: "sky",    iconKey: "building",     titulo: "Apoya la descarbonización industrial", descripcion: "Acero, cemento y química son los sectores más difíciles de descarbonizar." },
  { id: 250, categoria: "Aire",      color: "sky",    iconKey: "wind",         titulo: "El aire es el primer bien común",   descripcion: "Sin él, ningún ser vivo sobrevive más de unos minutos." },

  // ── CIUDAD SOSTENIBLE (251-270) ──────────────────
  { id: 251, categoria: "Ciudad",    color: "lilac",  iconKey: "building",     titulo: "Las ciudades pueden ser verdes",    descripcion: "Singapur, Viena y Copenhague muestran que lo urbano y lo natural coexisten." },
  { id: 252, categoria: "Ciudad",    color: "lilac",  iconKey: "tree",         titulo: "Más parques, menos asfalto",        descripcion: "Los parques urbanos reducen el estrés, las inundaciones y las temperaturas." },
  { id: 253, categoria: "Ciudad",    color: "lilac",  iconKey: "building",     titulo: "Edificios de energía casi cero",    descripcion: "Los edificios consumen el 40 % de la energía total en países desarrollados." },
  { id: 254, categoria: "Ciudad",    color: "lilac",  iconKey: "bulb",         titulo: "Alumbrado público LED inteligente",  descripcion: "Se adapta al tráfico y ahorra hasta un 70 % de energía." },
  { id: 255, categoria: "Ciudad",    color: "lilac",  iconKey: "bike",         titulo: "Infraestructura ciclista segura",    descripcion: "Las ciudades con más carriles bici tienen menos accidentes y más salud." },
  { id: 256, categoria: "Ciudad",    color: "lilac",  iconKey: "seedling",     titulo: "Huertos urbanos comunitarios",      descripcion: "Producen alimentos, educan y crean comunidad al mismo tiempo." },
  { id: 257, categoria: "Ciudad",    color: "lilac",  iconKey: "building",     titulo: "Rehabilitar es mejor que construir", descripcion: "Reformar un edificio viejo emite un 50 % menos que construir uno nuevo." },
  { id: 258, categoria: "Ciudad",    color: "lilac",  iconKey: "drop",         titulo: "Recogida de agua de lluvia urbana",  descripcion: "Recargar acuíferos y aliviar el drenaje en episodios de tormenta." },
  { id: 259, categoria: "Ciudad",    color: "lilac",  iconKey: "thermometer",  titulo: "Islas de calor urbanas",            descripcion: "Las ciudades pueden ser 10 °C más calientes que el campo — la vegetación ayuda." },
  { id: 260, categoria: "Ciudad",    color: "lilac",  iconKey: "recycle",      titulo: "Puntos limpios accesibles",         descripcion: "Una red densa de puntos limpios multiplica el reciclaje ciudadano." },
  { id: 261, categoria: "Ciudad",    color: "lilac",  iconKey: "bus",          titulo: "Transporte público eléctrico",       descripcion: "Autobuses eléctricos eliminan el ruido y las emisiones en el centro urbano." },
  { id: 262, categoria: "Ciudad",    color: "lilac",  iconKey: "leaf",         titulo: "Zonas de naturaleza sin intervención", descripcion: "Dejar crecer la vegetación espontánea crea corredores de biodiversidad." },
  { id: 263, categoria: "Ciudad",    color: "lilac",  iconKey: "star",         titulo: "El arte urbano medioambiental",     descripcion: "Los murales ecologistas sensibilizan a miles de personas cada día." },
  { id: 264, categoria: "Ciudad",    color: "lilac",  iconKey: "globe",        titulo: "Smart cities para la sostenibilidad", descripcion: "Sensores que optimizan el riego, la basura y el transporte en tiempo real." },
  { id: 265, categoria: "Ciudad",    color: "lilac",  iconKey: "heart",        titulo: "Bancos de tiempo y economía compartida", descripcion: "Intercambiar servicios y objetos reduce el consumo y forja comunidad." },
  { id: 266, categoria: "Ciudad",    color: "lilac",  iconKey: "drop",         titulo: "Piscinas naturales sin químicos",   descripcion: "Las piscinas biológicas usan plantas para filtrar el agua sin químicos." },
  { id: 267, categoria: "Ciudad",    color: "lilac",  iconKey: "leaf",         titulo: "Jardines verticales en fachadas",    descripcion: "Aíslan térmicamente, absorben agua y mejoran el paisaje urbano." },
  { id: 268, categoria: "Ciudad",    color: "lilac",  iconKey: "wind",         titulo: "Ciudades con menos ruido",          descripcion: "El ruido crónico genera estrés, insomnio y enfermedades cardiovasculares." },
  { id: 269, categoria: "Ciudad",    color: "lilac",  iconKey: "bulb",         titulo: "Contaminación lumínica",            descripcion: "Afecta a aves, insectos y a la salud humana — usa alumbrado bien dirigido." },
  { id: 270, categoria: "Ciudad",    color: "lilac",  iconKey: "building",     titulo: "Vecindades compactas y caminables",  descripcion: "Concentrar servicios cerca reduce la necesidad de desplazamientos en coche." },

  // ── ECONOMÍA VERDE (271-290) ─────────────────────
  { id: 271, categoria: "Economía",  color: "yellow", iconKey: "chart",        titulo: "La economía verde crea empleos",    descripcion: "El sector de energías renovables emplea ya a 12 millones de personas." },
  { id: 272, categoria: "Economía",  color: "yellow", iconKey: "shield",       titulo: "Banca ética y responsable",         descripcion: "Elige bancos que no financien proyectos de combustibles fósiles." },
  { id: 273, categoria: "Economía",  color: "yellow", iconKey: "chart",        titulo: "Inversión socialmente responsable",  descripcion: "Los fondos ESG crecen año a año y superan en rentabilidad a muchos convencionales." },
  { id: 274, categoria: "Economía",  color: "yellow", iconKey: "star",         titulo: "El consumidor tiene el poder",      descripcion: "Cada compra es un voto por el tipo de empresas y prácticas que quieres." },
  { id: 275, categoria: "Economía",  color: "yellow", iconKey: "building",     titulo: "Empresas B Corp y su propósito",    descripcion: "Certifican que una empresa balancea beneficio con impacto social y ambiental." },
  { id: 276, categoria: "Economía",  color: "yellow", iconKey: "leaf",         titulo: "El precio del carbono funciona",    descripcion: "Los mercados de carbono incentivan a las empresas a reducir emisiones." },
  { id: 277, categoria: "Economía",  color: "yellow", iconKey: "chart",        titulo: "El coste real del petróleo",        descripcion: "Incluir los daños ambientales haría las renovables aún más baratas." },
  { id: 278, categoria: "Economía",  color: "yellow", iconKey: "recycle",      titulo: "Economía circular reduce costes",    descripcion: "Europa podría ahorrar 600 000 millones al año con un modelo circular pleno." },
  { id: 279, categoria: "Economía",  color: "yellow", iconKey: "leaf",         titulo: "Apoya a los agricultores locales",  descripcion: "Comprar directo al productor reduce intermediarios y garantiza precio justo." },
  { id: 280, categoria: "Economía",  color: "yellow", iconKey: "earth",        titulo: "Los países más verdes son más prósperos", descripcion: "Escandinavia combina las mayores tasas de bienestar con las más altas de reciclaje." },
  { id: 281, categoria: "Economía",  color: "yellow", iconKey: "heart",        titulo: "Comercio justo = planeta justo",    descripcion: "Pagar precios justos a productores del sur evita la sobreexplotación." },
  { id: 282, categoria: "Economía",  color: "yellow", iconKey: "chart",        titulo: "Green bonds para infraestructura",  descripcion: "Los bonos verdes financian trenes, renovables y eficiencia energética." },
  { id: 283, categoria: "Economía",  color: "yellow", iconKey: "wave",         titulo: "Startups de limpieza oceánica",     descripcion: "Empresas como The Ocean Cleanup demuestran que la innovación salva mares." },
  { id: 284, categoria: "Economía",  color: "yellow", iconKey: "earth",        titulo: "El turismo sostenible genera riqueza", descripcion: "Y no destruye los ecosistemas que son su propia razón de ser." },
  { id: 285, categoria: "Economía",  color: "yellow", iconKey: "chart",        titulo: "El PIB verde mide lo que importa",   descripcion: "Métricas alternativas al PIB incluyen el capital natural y el bienestar." },
  { id: 286, categoria: "Economía",  color: "yellow", iconKey: "globe",        titulo: "Patentes de tecnología limpia",      descripcion: "Compartirlas con países en desarrollo acelera la transición global." },
  { id: 287, categoria: "Economía",  color: "yellow", iconKey: "seedling",     titulo: "La regeneración como modelo de negocio", descripcion: "Empresas que restauran ecosistemas son más rentables a largo plazo." },
  { id: 288, categoria: "Economía",  color: "yellow", iconKey: "shield",       titulo: "Química verde: sin tóxicos",        descripcion: "Diseñar procesos y productos sin sustancias peligrosas desde el principio." },
  { id: 289, categoria: "Economía",  color: "yellow", iconKey: "earth",        titulo: "Finanzas climáticas para el sur global", descripcion: "Los países más vulnerables necesitan fondos para adaptarse al cambio climático." },
  { id: 290, categoria: "Economía",  color: "yellow", iconKey: "earth",        titulo: "La naturaleza es capital, no recurso", descripcion: "Tratarla como activo que crece, no como stock que se agota, cambia todo." },

  // ── SALUD Y BIENESTAR (291-310) ──────────────────
  { id: 291, categoria: "Salud",     color: "pink",   iconKey: "leaf",         titulo: "La naturaleza sana el cuerpo",      descripcion: "20 minutos en un parque reducen el cortisol y la presión arterial." },
  { id: 292, categoria: "Salud",     color: "pink",   iconKey: "heart",        titulo: "El ecoansiedad es real",            descripcion: "Conectarse con la naturaleza y actuar localmente reduce la ansiedad climática." },
  { id: 293, categoria: "Salud",     color: "pink",   iconKey: "heart",        titulo: "Ejercítate al aire libre",           descripcion: "Combina actividad física con exposición a la naturaleza para doble beneficio." },
  { id: 294, categoria: "Salud",     color: "pink",   iconKey: "leaf",         titulo: "Dieta sostenible = dieta saludable", descripcion: "Las dietas de base vegetal reducen el riesgo de enfermedades cardiovasculares." },
  { id: 295, categoria: "Salud",     color: "pink",   iconKey: "star",         titulo: "La oscuridad nocturna mejora el sueño", descripcion: "Reduce la luz artificial nocturna para respetar tu ritmo circadiano." },
  { id: 296, categoria: "Salud",     color: "pink",   iconKey: "sun",          titulo: "Luz natural en el trabajo",         descripcion: "Mejora el estado de ánimo, la productividad y el sueño nocturno." },
  { id: 297, categoria: "Salud",     color: "pink",   iconKey: "tree",         titulo: "El baño en entornos naturales",      descripcion: "El shinrin-yoku (baño de bosque) reduce el estrés y refuerza el sistema inmune." },
  { id: 298, categoria: "Salud",     color: "pink",   iconKey: "flower",       titulo: "Jardinería terapéutica",            descripcion: "Cuidar plantas reduce la ansiedad y aumenta el sentido de propósito." },
  { id: 299, categoria: "Salud",     color: "pink",   iconKey: "drop",         titulo: "Hidratación con agua limpia",       descripcion: "Garantizar el acceso a agua potable salva más vidas que cualquier medicamento." },
  { id: 300, categoria: "Salud",     color: "pink",   iconKey: "heart",        titulo: "Las mascotas y el bienestar",       descripcion: "Las personas con mascotas tienen menor riesgo cardiovascular demostrado." },
  { id: 301, categoria: "Salud",     color: "pink",   iconKey: "leaf",         titulo: "Medicina basada en plantas",        descripcion: "El 25 % de los fármacos modernos derivan de compuestos de plantas." },
  { id: 302, categoria: "Salud",     color: "pink",   iconKey: "shield",       titulo: "Menos plásticos en tu cuerpo",      descripcion: "Las micropartículas de plástico ya se han encontrado en sangre y pulmones humanos." },
  { id: 303, categoria: "Salud",     color: "pink",   iconKey: "sun",          titulo: "Vitamina D del sol",                descripcion: "15 minutos de sol diario en brazos y cara son suficientes en la mayoría de zonas." },
  { id: 304, categoria: "Salud",     color: "pink",   iconKey: "wind",         titulo: "Respirar bien empieza por el aire limpio", descripcion: "El aire contaminado causa 7 millones de muertes prematuras al año." },
  { id: 305, categoria: "Salud",     color: "pink",   iconKey: "leaf",         titulo: "Antioxidantes naturales",           descripcion: "Las frutas y verduras coloridas contienen compuestos protectores únicos." },
  { id: 306, categoria: "Salud",     color: "pink",   iconKey: "leaf",         titulo: "Herboristería y fitoterapia",       descripcion: "Usada con rigor científico, reduce la dependencia de fármacos sintéticos." },
  { id: 307, categoria: "Salud",     color: "pink",   iconKey: "tree",         titulo: "Campamentos de naturaleza",        descripcion: "Los jóvenes que pasan tiempo en la naturaleza son menos propensos a la depresión." },
  { id: 308, categoria: "Salud",     color: "pink",   iconKey: "wave",         titulo: "El mar como terapia",               descripcion: "La talasoterapia mejora enfermedades de piel, respiratorias y articulares." },
  { id: 309, categoria: "Salud",     color: "pink",   iconKey: "seedling",     titulo: "Alimentos fermentados y microbioma", descripcion: "Un intestino sano depende de una dieta diversa y rica en fibra vegetal." },
  { id: 310, categoria: "Salud",     color: "pink",   iconKey: "earth",        titulo: "One Health: salud humana y planetaria", descripcion: "La salud de las personas, los animales y el planeta son inseparables." },

  // ── JUSTICIA AMBIENTAL (311-330) ─────────────────
  { id: 311, categoria: "Justicia",  color: "peach",  iconKey: "balance",      titulo: "El clima no es igual para todos", descripcion: "Los países menos emisores son los más afectados por sus consecuencias." },
  { id: 312, categoria: "Justicia",  color: "peach",  iconKey: "globe",        titulo: "Refugiados climáticos",             descripcion: "Para 2050, podrían desplazarse entre 200 y 1 000 millones de personas por el clima." },
  { id: 313, categoria: "Justicia",  color: "peach",  iconKey: "building",     titulo: "Comunidades pobres y polución",     descripcion: "Los vertederos y fábricas más contaminantes suelen estar en barrios vulnerables." },
  { id: 314, categoria: "Justicia",  color: "peach",  iconKey: "drop",         titulo: "El agua como derecho humano",       descripcion: "ONU lo reconoció en 2010, pero 2 200 millones aún no tienen acceso seguro." },
  { id: 315, categoria: "Justicia",  color: "peach",  iconKey: "seedling",     titulo: "Soberanía alimentaria",             descripcion: "Los pueblos tienen derecho a definir sus propios sistemas alimentarios." },
  { id: 316, categoria: "Justicia",  color: "peach",  iconKey: "leaf",         titulo: "Derechos de la naturaleza",        descripcion: "Ecuador, Nueva Zelanda y Colombia reconocen legalmente derechos a la naturaleza." },
  { id: 317, categoria: "Justicia",  color: "peach",  iconKey: "shield",       titulo: "Conocimiento indígena y biodiversidad", descripcion: "Los pueblos originarios protegen el 80 % de la biodiversidad restante." },
  { id: 318, categoria: "Justicia",  color: "peach",  iconKey: "shield",       titulo: "Defiende a los defensores del medio", descripcion: "200 activistas ambientales son asesinados cada año en el mundo." },
  { id: 319, categoria: "Justicia",  color: "peach",  iconKey: "earth",        titulo: "Deuda ecológica del norte global",   descripcion: "Los países ricos deben reparar el daño causado a la atmósfera global." },
  { id: 320, categoria: "Justicia",  color: "peach",  iconKey: "bulb",         titulo: "Acceso a energía limpia para todos", descripcion: "600 millones de personas aún no tienen acceso a la electricidad." },
  { id: 321, categoria: "Justicia",  color: "peach",  iconKey: "seedling",     titulo: "Agroecología para la seguridad alimentaria", descripcion: "Produce más por hectárea sin depender de insumos costosos importados." },
  { id: 322, categoria: "Justicia",  color: "peach",  iconKey: "heart",        titulo: "Salud ambiental para todos",        descripcion: "La contaminación es la mayor causa de enfermedades evitables en el mundo." },
  { id: 323, categoria: "Justicia",  color: "peach",  iconKey: "wave",         titulo: "Islas en peligro por el nivel del mar", descripcion: "Tuvalu, Kiribati y Maldivas podrían desaparecer antes de 2100." },
  { id: 324, categoria: "Justicia",  color: "peach",  iconKey: "tree",         titulo: "Economía comunitaria y bosques",    descripcion: "Las comunidades locales son los mejores gestores de sus recursos naturales." },
  { id: 325, categoria: "Justicia",  color: "peach",  iconKey: "chart",        titulo: "Transparencia en las emisiones",    descripcion: "Las empresas deben reportar su huella de carbono de forma obligatoria." },
  { id: 326, categoria: "Justicia",  color: "peach",  iconKey: "heart",        titulo: "Justicia intergeneracional",        descripcion: "Las decisiones de hoy determinan el planeta que heredan las próximas generaciones." },
  { id: 327, categoria: "Justicia",  color: "peach",  iconKey: "seedling",     titulo: "Reforma agraria y medioambiente",   descripcion: "La concentración de tierra en pocas manos favorece la deforestación." },
  { id: 328, categoria: "Justicia",  color: "peach",  iconKey: "building",     titulo: "Gentrificación verde y equidad",    descripcion: "Los parques urbanos no deben expulsar a los vecinos que ya vivían allí." },
  { id: 329, categoria: "Justicia",  color: "peach",  iconKey: "shield",       titulo: "El Acuerdo de Escazú",             descripcion: "Primer tratado ambiental de América Latina que protege a los defensores del medio." },
  { id: 330, categoria: "Justicia",  color: "peach",  iconKey: "balance",      titulo: "Ecofeminismo",                      descripcion: "La explotación de la naturaleza y de la mujer tienen raíces comunes que hay que desafiar." },

  // ── TECNOLOGÍA VERDE (331-350) ───────────────────
  { id: 331, categoria: "Tecnología", color: "lilac", iconKey: "sun",          titulo: "Paneles solares cada vez más baratos", descripcion: "El coste de la energía solar ha caído un 90 % en la última década." },
  { id: 332, categoria: "Tecnología", color: "lilac", iconKey: "star",         titulo: "Baterías de estado sólido",        descripcion: "La próxima generación de baterías será más segura, densa y duradera." },
  { id: 333, categoria: "Tecnología", color: "lilac", iconKey: "leaf",         titulo: "Bioplásticos a partir de algas",   descripcion: "Completamente biodegradables y no compiten con los cultivos alimentarios." },
  { id: 334, categoria: "Tecnología", color: "lilac", iconKey: "globe",        titulo: "Captura y almacenamiento de carbono", descripcion: "La tecnología existe; escalarla podría compensar emisiones difíciles de eliminar." },
  { id: 335, categoria: "Tecnología", color: "lilac", iconKey: "wave",         titulo: "Energía de las mareas y las olas",  descripcion: "El potencial energético oceánico podría cubrir el 10 % de la demanda mundial." },
  { id: 336, categoria: "Tecnología", color: "lilac", iconKey: "recycle",      titulo: "Impresión 3D con materiales sostenibles", descripcion: "Reduce residuos de producción y permite fabricación local bajo demanda." },
  { id: 337, categoria: "Tecnología", color: "lilac", iconKey: "globe",        titulo: "IA para optimizar el consumo energético", descripcion: "Sistemas de IA reducen hasta un 30 % el consumo en edificios y fábricas." },
  { id: 338, categoria: "Tecnología", color: "lilac", iconKey: "globe",        titulo: "Satélites para monitorizar bosques",  descripcion: "Detectan deforestación ilegal en tiempo real desde el espacio." },
  { id: 339, categoria: "Tecnología", color: "lilac", iconKey: "seedling",     titulo: "Biotecnología para descontaminar suelos", descripcion: "Bacterias diseñadas que degradan hidrocarburos y metales pesados." },
  { id: 340, categoria: "Tecnología", color: "lilac", iconKey: "seedling",     titulo: "Agricultura vertical e hidropónica", descripcion: "Produce en interiores con el 95 % menos agua que la agricultura convencional." },
  { id: 341, categoria: "Tecnología", color: "lilac", iconKey: "leaf",         titulo: "Carne cultivada en laboratorio",    descripcion: "Mismas proteínas sin ganadería; ya se vende legalmente en Singapur y EE. UU." },
  { id: 342, categoria: "Tecnología", color: "lilac", iconKey: "drop",         titulo: "Desalación con energía solar",      descripcion: "Agua dulce del mar sin combustibles fósiles, en zonas áridas costeras." },
  { id: 343, categoria: "Tecnología", color: "lilac", iconKey: "leaf",         titulo: "Tejidos de origen microbiano",      descripcion: "Hongos y bacterias pueden producir materiales textiles sin agricultura ni petróleo." },
  { id: 344, categoria: "Tecnología", color: "lilac", iconKey: "sun",          titulo: "El hidrógeno verde como energía",   descripcion: "Producido con renovables, puede almacenar energía y mover industria pesada." },
  { id: 345, categoria: "Tecnología", color: "lilac", iconKey: "tree",         titulo: "Drones para reforestar",           descripcion: "Pueden plantar hasta 100 000 semillas al día en terrenos inaccesibles." },
  { id: 346, categoria: "Tecnología", color: "lilac", iconKey: "globe",        titulo: "Apps de huella de carbono",         descripcion: "Miden el impacto de tu consumo y te sugieren alternativas más sostenibles." },
  { id: 347, categoria: "Tecnología", color: "lilac", iconKey: "globe",        titulo: "Internet de las cosas verde",       descripcion: "Sensores conectados que optimizan el riego, la iluminación y la calefacción." },
  { id: 348, categoria: "Tecnología", color: "lilac", iconKey: "building",     titulo: "Materiales de construcción del futuro", descripcion: "Hormigón de CO₂, madera contralaminada y cáñamo son más sostenibles que el cemento." },
  { id: 349, categoria: "Tecnología", color: "lilac", iconKey: "star",         titulo: "La fusión nuclear como promesa",     descripcion: "Podría ofrecer energía limpia e ilimitada; los primeros reactores se prueban hoy." },
  { id: 350, categoria: "Tecnología", color: "lilac", iconKey: "earth",        titulo: "La tecnología sola no salva el planeta", descripcion: "Sin cambios de comportamiento y política, la tecnología llega tarde." },

  // ── ACCIÓN INDIVIDUAL (351-365) ──────────────────
  { id: 351, categoria: "Acción",    color: "mint",   iconKey: "seedling",     titulo: "Comienza hoy",                      descripcion: "El mejor momento para actuar era ayer; el segundo mejor momento es ahora." },
  { id: 352, categoria: "Acción",    color: "mint",   iconKey: "recycle",      titulo: "Haz una auditoría de tu basura",    descripcion: "Descubre qué produces más y reduce desde ahí — es revelador." },
  { id: 353, categoria: "Acción",    color: "mint",   iconKey: "heart",        titulo: "Habla de sostenibilidad",           descripcion: "Cada conversación puede inspirar a otra persona a cambiar sus hábitos." },
  { id: 354, categoria: "Acción",    color: "mint",   iconKey: "star",         titulo: "Vota por el planeta",               descripcion: "Las elecciones locales, regionales y nacionales deciden el futuro ambiental." },
  { id: 355, categoria: "Acción",    color: "mint",   iconKey: "heart",        titulo: "Escribe a tu representante",        descripcion: "Una carta o email ciudadano tiene más peso del que imaginas en política." },
  { id: 356, categoria: "Acción",    color: "mint",   iconKey: "shield",       titulo: "Apoya a organizaciones ambientales", descripcion: "Tu donación, aunque pequeña, financia litigios, investigación y protección." },
  { id: 357, categoria: "Acción",    color: "mint",   iconKey: "heart",        titulo: "Participa en limpiezas locales",    descripcion: "Una hora de voluntariado semanal transforma barrios enteros al año." },
  { id: 358, categoria: "Acción",    color: "mint",   iconKey: "book",         titulo: "Comparte lo que sabes",             descripcion: "El conocimiento ambiental que no se transmite no llega a cambiar nada." },
  { id: 359, categoria: "Acción",    color: "mint",   iconKey: "leaf",         titulo: "Adopta un trozo de naturaleza",     descripcion: "Muchas comunidades permiten adoptar kilómetros de playa, río o monte." },
  { id: 360, categoria: "Acción",    color: "mint",   iconKey: "star",         titulo: "Sé el cambio que quieres ver",      descripcion: "Gandhi lo dijo para la paz; funciona igual para el planeta." },
  { id: 361, categoria: "Acción",    color: "mint",   iconKey: "earth",        titulo: "Pequeños pasos, gran impacto",      descripcion: "Un millón de personas cambiando un hábito equivale a ciudades enteras." },
  { id: 362, categoria: "Acción",    color: "mint",   iconKey: "earth",        titulo: "La Tierra es el único hogar que tenemos", descripcion: "No hay planeta B — cuidar este es la tarea más importante de nuestra especie." },
  { id: 363, categoria: "Acción",    color: "mint",   iconKey: "flame",        titulo: "La urgencia es real",               descripcion: "Cada fracción de grado de calentamiento que evitemos salva vidas y ecosistemas." },
  { id: 364, categoria: "Acción",    color: "mint",   iconKey: "heart",        titulo: "La solución es colectiva",          descripcion: "El cambio climático es un problema de todos y solo se resuelve juntos." },
  { id: 365, categoria: "Acción",    color: "mint",   iconKey: "heart",        titulo: "Amas la Tierra: demuéstralo",       descripcion: "Cada día tienes 365 oportunidades de hacer algo por el planeta que te da la vida." },
];

// ─────────────────────────────────────────────
// COMPONENTE ICONO SVG
// ─────────────────────────────────────────────
function IconoSVG({ iconKey, color }: { iconKey: IconKey; color: string }) {
  return (
    <span style={{ color, width: 56, height: 56, display: "flex" }}>
      {ICONS[iconKey]}
    </span>
  );
}

// ─────────────────────────────────────────────
// COMPONENTE PRINCIPAL
// ─────────────────────────────────────────────
export default function AmbientePage() {
  const [indice, setIndice] = useState<number>(() => Math.floor(Math.random() * RAZONES.length));
  const [meImporta, setMeImporta] = useState<boolean>(false);
  const [guardado, setGuardado] = useState<boolean>(false);
  const [cargando, setCargando] = useState<"compartir" | "guardar" | null>(null);
  const tarjetaRef = useRef<HTMLDivElement>(null);

  const razon = RAZONES[indice];
  const paleta = PALETTE[razon.color];

  const DOT_COLORS = ["#ffc8d8", "#b5ead7", "#c7e9fb", "#dbb8f5", "#ffd6b0"];

  // ── Ver otra razón ──────────────────────────
  const verOtra = useCallback(() => {
    setIndice((prev) => {
      let next: number;
      do { next = Math.floor(Math.random() * RAZONES.length); } while (next === prev);
      return next;
    });
    setMeImporta(false);
    setGuardado(false);
  }, []);

  // ── Me importa (toggle local + Firestore opcional) ──
  const toggleMeImporta = useCallback(async () => {
    const nuevo = !meImporta;
    setMeImporta(nuevo);
    // TODO Firestore:
    // const uid = auth.currentUser?.uid;
    // if (!uid) return;
    // const ref = doc(db, "usuarios", uid, "meImporta", String(razon.id));
    // if (nuevo) await setDoc(ref, { razonId: razon.id, titulo: razon.titulo, fecha: new Date() });
    // else await deleteDoc(ref);
  }, [meImporta]);

  // ── Compartir (Web Share API con fallback a clipboard) ──
  const compartir = useCallback(async () => {
    setCargando("compartir");
    try {
      const shareData = {
        title: razon.titulo,
        text: `${razon.titulo}\n${razon.descripcion}\n\n#EcoHéroes`,
        url: window.location.href,
      };
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(`${shareData.text}\n${shareData.url}`);
        alert("¡Copiado al portapapeles!");
      }
    } catch (err) {
      console.error("Error al compartir:", err);
    } finally {
      setCargando(null);
    }
  }, [razon]);

  // ── Guardar en Firestore ──
  const guardarEnFirestore = useCallback(async () => {
    setCargando("guardar");
    try {
      // TODO Firestore:
      // const uid = auth.currentUser?.uid;
      // if (!uid) { alert("Inicia sesión para guardar"); return; }
      // await setDoc(
      //   doc(db, "usuarios", uid, "razonesGuardadas", String(razon.id)),
      //   { razonId: razon.id, titulo: razon.titulo, categoria: razon.categoria,
      //     iconKey: razon.iconKey, descripcion: razon.descripcion, guardadaEn: new Date() }
      // );
      await new Promise((r) => setTimeout(r, 600)); // simula latencia
      setGuardado(true);
    } catch (err) {
      console.error("Error al guardar:", err);
    } finally {
      setCargando(null);
    }
  }, [razon]);

  return (
    <div style={styles.page}>
        <div
    onClick={() => router.push("/home")}
  style={{
    position: "absolute",
    top: 20,
    left: 20,
    width: 48,
    height: 48,
    borderRadius: "50%",
    background: "#d7efe6",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    zIndex: 1000,
  }}
>
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#2a6b4e"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M15 18l-6-6 6-6" />
  </svg>
</div>
      {/* CABECERA */}
      <header style={styles.header}>
        
        <div style={styles.headerIconWrap}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2a6b4e" strokeWidth={2} strokeLinecap="round">
            <path d="M17 8C8 10 5.9 16.17 3.82 19.34a1 1 0 0 0 1.38 1.38C8.55 18.62 14 17 16 14" />
            <path d="M17 8A6 6 0 0 0 6 17" />
          </svg>
        </div>
        <div>
          <p style={styles.headerTitle}>Razón del día</p>
          <p style={styles.headerSub}>365 razones para cuidar la Tierra</p>
        </div>
      </header>

      {/* TARJETA */}
      <main style={styles.card} ref={tarjetaRef}>
        {/* Burbuja decorativa top-right */}
        <div style={{ ...styles.bubble, top: -40, right: -40, background: `${paleta.bg}99` }} />
        {/* Burbuja decorativa bottom-left */}
        <div style={{ ...styles.bubble, bottom: -30, left: -30, width: 100, height: 100, background: `${paleta.bg}88` }} />

        {/* Categoría */}
        <div style={styles.categoriaRow}>
          <span style={{ ...styles.categoriaChip, background: paleta.chip, color: paleta.chipText }}>
            → {razon.categoria}
          </span>
          <span style={styles.contador}>{razon.id} / 365</span>
        </div>

        {/* Icono vectorizado */}
        <div style={{ ...styles.iconoCirculo, background: paleta.bg }}>
          <IconoSVG iconKey={razon.iconKey} color={paleta.stroke} />
        </div>

        {/* Texto */}
        <h2 style={styles.titulo}>{razon.titulo}</h2>
        <p style={styles.descripcion}>{razon.descripcion}</p>

        {/* Saber más */}
        <button
          style={{ ...styles.saberMas, borderColor: paleta.stroke, color: paleta.stroke }}
          onClick={() => window.open(`https://www.google.com/search?q=${encodeURIComponent(razon.titulo)}`, "_blank")}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
            <circle cx={12} cy={12} r={10} /><line x1={12} y1={8} x2={12} y2={12} /><line x1={12} y1={16} x2={12.01} y2={16} />
          </svg>
          Saber más
        </button>

        {/* Dots */}
        <div style={styles.dots}>
          {DOT_COLORS.map((col, i) => (
            <div key={i} style={{ ...styles.dot, background: i === 2 ? paleta.fill : col }} />
          ))}
          <span style={styles.dotsMore}>+{365 - DOT_COLORS.length}</span>
        </div>
      </main>

      {/* VER OTRA */}
      <button style={styles.btnVerOtra} onClick={verOtra}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round">
          <polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" />
          <polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" />
        </svg>
        Ver otra razón
      </button>

      {/* ACCIONES */}
      <div style={styles.acciones}>
        {/* Me importa */}
        <button
          style={{
            ...styles.btnAccion,
            background: meImporta ? "#ffa0c8" : "#ffd4e8",
            color: meImporta ? "#a03060" : "#d4638b",
          }}
          onClick={toggleMeImporta}
          aria-label="Me importa"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill={meImporta ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
          Me importa
        </button>

        {/* Compartir */}
        <button
          style={{ ...styles.btnAccion, background: "#c7e9fb", color: "#5aaed4" }}
          onClick={compartir}
          disabled={cargando === "compartir"}
          aria-label="Compartir"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
            <circle cx={18} cy={5} r={3} /><circle cx={6} cy={12} r={3} /><circle cx={18} cy={19} r={3} />
            <line x1={8.59} y1={13.51} x2={15.42} y2={17.49} /><line x1={15.41} y1={6.51} x2={8.59} y2={10.49} />
          </svg>
          {cargando === "compartir" ? "…" : "Compartir"}
        </button>

        {/* Guardar */}
        <button
          style={{
            ...styles.btnAccion,
            background: guardado ? "#b5ead7" : "#e8f8f2",
            color: guardado ? "#2a6b4e" : "#4caf87",
          }}
          onClick={guardarEnFirestore}
          disabled={guardado || cargando === "guardar"}
          aria-label="Guardar"
        >
          {guardado ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" />
            </svg>
          )}
          {cargando === "guardar" ? "…" : guardado ? "¡Guardado!" : "Guardar"}
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// ESTILOS (inline — paleta kawaii pastel)
// ─────────────────────────────────────────────
const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #e8f8f2 0%, #eaf6fd 50%, #f3e8ff 100%)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "16px",
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },
  header: {
    width: "100%",
    maxWidth: 680,
    background: "linear-gradient(135deg, #b5ead7 0%, #c7e9fb 100%)",
    borderRadius: 20,
    padding: "14px 20px",
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  headerIconWrap: {
    width: 42,
    height: 42,
    borderRadius: "50%",
    background: "rgba(255,255,255,0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  headerTitle: { margin: 0, fontWeight: 700, color: "#2a6b4e", fontSize: 15 },
  headerSub:   { margin: 0, color: "#4a9070", fontSize: 12, marginTop: 2 },

  card: {
    width: "100%",
    maxWidth: 680,
    background: "linear-gradient(160deg, #ffffff 0%, #f0fbf7 100%)",
    borderRadius: 28,
    padding: "28px 24px",
    border: "1.5px solid rgba(181,234,215,0.5)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 14,
    position: "relative",
    overflow: "hidden",
  },
  bubble: {
    position: "absolute",
    width: 130,
    height: 130,
    borderRadius: "50%",
    pointerEvents: "none",
  },

  categoriaRow: {
    width: "100%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoriaChip: {
    borderRadius: 20,
    padding: "5px 14px",
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: "0.3px",
  },
  contador: { color: "#a0b8aa", fontSize: 12, fontWeight: 600 },

  iconoCirculo: {
    width: 110,
    height: 110,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "6px 0",
    position: "relative",
    flexShrink: 0,
  },

  titulo: {
    margin: 0,
    fontSize: 22,
    fontWeight: 800,
    color: "#3d4a42",
    textAlign: "center",
    lineHeight: 1.3,
  },
  descripcion: {
    margin: 0,
    color: "#6b8070",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 1.7,
    maxWidth: 420,
  },

  saberMas: {
    border: "1.5px solid",
    background: "rgba(181,234,215,0.15)",
    borderRadius: 20,
    padding: "7px 18px",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
    transition: "background 0.2s",
  },

  dots: {
    display: "flex",
    gap: 6,
    alignItems: "center",
    marginTop: 4,
  },
  dot:      { width: 8, height: 8, borderRadius: "50%" },
  dotsMore: { color: "#a0b8aa", fontSize: 12 },

  btnVerOtra: {
    width: "100%",
    maxWidth: 680,
    marginTop: 14,
    padding: "15px",
    borderRadius: 16,
    background: "linear-gradient(135deg, #6ecfaa 0%, #7dc7e8 100%)",
    color: "#fff",
    fontWeight: 800,
    fontSize: 15,
    border: "none",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    letterSpacing: "0.2px",
  },

  acciones: {
    display: "flex",
    gap: 10,
    marginTop: 10,
    width: "100%",
    maxWidth: 680,
  },
  btnAccion: {
    flex: 1,
    padding: "11px 6px",
    borderRadius: 28,
    border: "none",
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    transition: "filter 0.2s",
  },
};