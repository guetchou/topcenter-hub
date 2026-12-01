import { useEffect, useRef } from "react";

interface Noeud { x: number; y: number; vx: number; vy: number; r: number }
interface Impulsion { a: Noeud; b: Noeud; t: number }

const DISTANCE = 150;

// Présent entre le texte et le portrait, discret sous le texte et sur le visage.
const attenuation = (x: number, largeur: number): number =>
  0.2 + 0.8 * Math.exp(-((((x / largeur) - 0.5) / 0.17) ** 2));

/** Réseau de nœuds reliés ; des impulsions orange circulent comme des appels routés. Décoratif. */
export const HeroNetwork = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !hero || !ctx) return;

    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let largeur = 0, hauteur = 0, noeuds: Noeud[] = [], impulsions: Impulsion[] = [];
    let visible = true, enCours = false, dernier = 0, prochaine = 0, frame = 0;

    const dimensionner = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      largeur = hero.clientWidth; hauteur = hero.clientHeight;
      canvas.width = largeur * dpr; canvas.height = hauteur * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const nombre = Math.round(Math.min(46, (largeur * hauteur) / 22000));
      noeuds = Array.from({ length: nombre }, () => ({
        x: Math.random() * largeur, y: Math.random() * hauteur,
        vx: (Math.random() - 0.5) * 0.12, vy: (Math.random() - 0.5) * 0.12, r: 1 + Math.random() * 1.4,
      }));
      impulsions = [];
    };

    const dessiner = () => {
      ctx.clearRect(0, 0, largeur, hauteur);
      for (let i = 0; i < noeuds.length; i++) {
        for (let j = i + 1; j < noeuds.length; j++) {
          const a = noeuds[i], b = noeuds[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d >= DISTANCE) continue;
          ctx.strokeStyle = `rgba(143,180,255,${(1 - d / DISTANCE) * 0.28 * attenuation((a.x + b.x) / 2, largeur)})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      for (const n of noeuds) {
        ctx.fillStyle = `rgba(200,218,255,${0.55 * attenuation(n.x, largeur)})`;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      }
      for (const p of impulsions) {
        const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
        const halo = ctx.createRadialGradient(x, y, 0, x, y, 7);
        halo.addColorStop(0, "rgba(240,136,62,.95)"); halo.addColorStop(1, "rgba(240,136,62,0)");
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
      }
    };

    const lancerImpulsion = () => {
      for (let essai = 0; essai < 12; essai++) {
        const a = noeuds[(Math.random() * noeuds.length) | 0], b = noeuds[(Math.random() * noeuds.length) | 0];
        if (a !== b && a.x > largeur * 0.32 && a.x < largeur * 0.7 && Math.hypot(a.x - b.x, a.y - b.y) < DISTANCE) {
          impulsions.push({ a, b, t: 0 });
          return;
        }
      }
    };

    const boucle = (t: number) => {
      if (!visible || document.hidden) { enCours = false; dernier = 0; return; }
      const dt = dernier ? Math.min(50, t - dernier) : 16;
      dernier = t;
      for (const n of noeuds) {
        n.x += n.vx * dt * 0.06; n.y += n.vy * dt * 0.06;
        if (n.x < 0 || n.x > largeur) n.vx *= -1;
        if (n.y < 0 || n.y > hauteur) n.vy *= -1;
      }
      if (t > prochaine) { lancerImpulsion(); prochaine = t + 450 + Math.random() * 700; }
      impulsions = impulsions.filter(p => (p.t += dt / 1100) < 1);
      dessiner();
      frame = requestAnimationFrame(boucle);
    };

    const demarrer = () => {
      if (reduit) { dessiner(); return; }
      if (!enCours) { enCours = true; frame = requestAnimationFrame(boucle); }
    };

    dimensionner();
    demarrer();
    const redim = new ResizeObserver(() => { dimensionner(); if (reduit) dessiner(); });
    redim.observe(hero);
    const vue = new IntersectionObserver(([entree]) => { visible = entree.isIntersecting; if (visible) demarrer(); });
    vue.observe(hero);
    const onVisibilite = () => { if (!document.hidden) demarrer(); };
    document.addEventListener("visibilitychange", onVisibilite);

    return () => {
      cancelAnimationFrame(frame);
      redim.disconnect();
      vue.disconnect();
      document.removeEventListener("visibilitychange", onVisibilite);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="hero-reseau pointer-events-none absolute inset-0 h-full w-full mix-blend-screen" />;
};
