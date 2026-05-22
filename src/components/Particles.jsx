import { useRef, useEffect } from "react";

export default function Particles() {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    
    const resize = () => { 
      c.width = window.innerWidth; 
      c.height = window.innerHeight; 
    };
    resize();
    window.addEventListener("resize", resize);
    
    const pts = Array.from({ length: 45 }, () => ({
      x: Math.random() * c.width,
      y: Math.random() * c.height,
      r: Math.random() * 1.5 + 0.5,
      dx: (Math.random() - 0.5) * 0.15,
      dy: -Math.random() * 0.3 - 0.05,
      a: Math.random() * 0.4 + 0.1,
    }));
    
    let id;
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      pts.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212,175,55,${p.a})`;
        ctx.fill();
        p.x += p.dx;
        p.y += p.dy;
        if (p.y < 0) {
          p.y = c.height;
          p.x = Math.random() * c.width;
        }
        if (p.x < 0 || p.x > c.width) p.dx *= -1;
      });
      id = requestAnimationFrame(draw);
    };
    draw();
    
    return () => { 
      cancelAnimationFrame(id); 
      window.removeEventListener("resize", resize); 
    };
  }, []);
  
  return <canvas ref={ref} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, opacity: 0.55 }} />;
}
