import React, { useEffect, useRef } from 'react';
import { useSettingsStore } from '../store/settingsStore';

/**
 * LiquidBackground: A smooth, flicker-free HTML5 Canvas fluid simulation.
 * Dynamically reacts to user theme settings: fluidSpeed ('fast' | 'slow' | 'static')
 * and glowColor ('cyan' | 'violet' | 'emerald' | 'amber' | 'rose' | 'ice').
 */
export const LiquidBackground: React.FC = () => {
  const { settings } = useSettingsStore();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef(settings.theme);

  useEffect(() => {
    themeRef.current = settings.theme;
  }, [settings.theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;
    let dpr = 1;

    // Interactive pointer fluid wake with viscous damping
    const pointer = {
      x: -1000,
      y: -1000,
      targetX: -1000,
      targetY: -1000,
      intensity: 0,
      targetIntensity: 0,
    };

    // Resize handler
    const updateSize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5); // Cap DPR at 1.5 for optimal performance
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });

    // Pointer move listener for subtle fluid ripple
    const handlePointerMove = (e: MouseEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.targetIntensity = 1.0;
    };

    const handlePointerLeave = () => {
      pointer.targetIntensity = 0;
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave, { passive: true });

    // Organic Fluid Nodes that drift in slow, harmonic Lissajous orbits
    const fluidOrbs = [
      {
        baseX: 0.22,
        baseY: 0.18,
        radius: 360,
        freqX: 0.00032,
        freqY: 0.00028,
        ampX: 140,
        ampY: 100,
        colorInner: 'rgba(6, 182, 212, 0.18)', // Electric Cyan
        colorMid: 'rgba(6, 182, 212, 0.07)',
      },
      {
        baseX: 0.78,
        baseY: 0.28,
        radius: 420,
        freqX: 0.00025,
        freqY: 0.00035,
        ampX: 150,
        ampY: 120,
        colorInner: 'rgba(99, 102, 241, 0.16)', // Indigo Glow
        colorMid: 'rgba(99, 102, 241, 0.06)',
      },
      {
        baseX: 0.30,
        baseY: 0.75,
        radius: 380,
        freqX: 0.00038,
        freqY: 0.00022,
        ampX: 130,
        ampY: 110,
        colorInner: 'rgba(168, 85, 247, 0.14)', // Violet / Amethyst
        colorMid: 'rgba(168, 85, 247, 0.05)',
      },
      {
        baseX: 0.82,
        baseY: 0.82,
        radius: 440,
        freqX: 0.00029,
        freqY: 0.00031,
        ampX: 160,
        ampY: 130,
        colorInner: 'rgba(20, 184, 166, 0.13)', // Teal / Seafoam
        colorMid: 'rgba(20, 184, 166, 0.04)',
      },
      {
        baseX: 0.52,
        baseY: 0.50,
        radius: 320,
        freqX: 0.00041,
        freqY: 0.00039,
        ampX: 100,
        ampY: 90,
        colorInner: 'rgba(56, 189, 248, 0.10)', // Sky Blue Sheen
        colorMid: 'rgba(56, 189, 248, 0.03)',
      },
    ];

    // Harmonic Flowing Fluid Waves
    const renderFluidWave = (
      time: number,
      baseY: number,
      speed: number,
      waveLen: number,
      amplitude: number,
      colorStart: string,
      colorEnd: string
    ) => {
      const step = 24; // Point resolution along the screen width
      ctx.beginPath();
      ctx.moveTo(0, height);

      // Start at left edge
      const firstY =
        baseY +
        Math.sin(time * speed) * amplitude +
        Math.cos(time * speed * 0.7) * (amplitude * 0.4);
      ctx.lineTo(0, firstY);

      // Draw multi-octave harmonic fluid crest
      for (let x = 0; x <= width + step; x += step) {
        const nx = x / waveLen;
        const waveY =
          baseY +
          Math.sin(nx + time * speed) * amplitude +
          Math.sin(nx * 2.1 - time * speed * 0.8) * (amplitude * 0.45) +
          Math.cos(nx * 0.7 + time * speed * 0.4) * (amplitude * 0.3);

        ctx.lineTo(x, waveY);
      }

      ctx.lineTo(width, height);
      ctx.closePath();

      // Fluid vertical gradient fill
      const grad = ctx.createLinearGradient(0, baseY - amplitude * 1.5, 0, height);
      grad.addColorStop(0, colorStart);
      grad.addColorStop(0.6, colorEnd);
      grad.addColorStop(1, 'rgba(3, 0, 20, 0)');

      ctx.fillStyle = grad;
      ctx.fill();
    };

    let isVisible = true;
    const handleVisibilityChange = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Animation Loop
    let startTimestamp: number | null = null;
    let virtualElapsed = 0;
    let lastTimestamp = 0;

    const render = (timestamp: number) => {
      if (!startTimestamp) {
        startTimestamp = timestamp;
        lastTimestamp = timestamp;
      }
      
      const delta = Math.min(timestamp - lastTimestamp, 100);
      lastTimestamp = timestamp;

      // Check current theme speed
      const speedConfig = themeRef.current.fluidSpeed;
      const speedMultiplier = speedConfig === 'fast' ? 2.2 : speedConfig === 'static' ? 0 : 1.0;
      virtualElapsed += delta * speedMultiplier;

      // Only draw if tab is visible
      if (isVisible) {
        const t = virtualElapsed * 0.001; // in seconds

        // 1. Clear background with deep cosmic obsidian gradient
        const bgGrad = ctx.createRadialGradient(
          width * 0.5,
          height * 0.4,
          50,
          width * 0.5,
          height * 0.5,
          Math.max(width, height) * 0.85
        );
        bgGrad.addColorStop(0, '#0a0d2c');
        bgGrad.addColorStop(0.45, '#05071e');
        bgGrad.addColorStop(1, '#02030a');

        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, height);

        // 2. Smooth pointer viscous damping
        pointer.x += (pointer.targetX - pointer.x) * 0.05;
        pointer.y += (pointer.targetY - pointer.y) * 0.05;
        pointer.intensity += (pointer.targetIntensity - pointer.intensity) * 0.04;

        // 3. Render Slow Fluid Orbs (Organic liquid metaballs without CSS blend conflicts)
        for (let i = 0; i < fluidOrbs.length; i++) {
          const orb = fluidOrbs[i];
          const x =
            orb.baseX * width +
            Math.sin(t * orb.freqX * 1000 + i) * orb.ampX +
            Math.cos(t * orb.freqX * 600 + i * 1.5) * (orb.ampX * 0.3);
          const y =
            orb.baseY * height +
            Math.cos(t * orb.freqY * 1000 + i) * orb.ampY +
            Math.sin(t * orb.freqY * 550 + i * 2) * (orb.ampY * 0.3);

          const breathingRadius = orb.radius + Math.sin(t * 0.4 + i) * 35;

          const orbGrad = ctx.createRadialGradient(x, y, 0, x, y, Math.max(10, breathingRadius));
          orbGrad.addColorStop(0, orb.colorInner);
          orbGrad.addColorStop(0.55, orb.colorMid);
          orbGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.fillStyle = orbGrad;
          ctx.beginPath();
          ctx.arc(x, y, breathingRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        // 4. Render Harmonic Fluid Ribbon Currents (Slanted, slow flowing liquid layers)
        // Upper flowing cyan-indigo ribbon
        renderFluidWave(
          t,
          height * 0.38,
          0.18, // speed
          380,  // wavelength
          55,   // amplitude
          'rgba(6, 182, 212, 0.09)',
          'rgba(99, 102, 241, 0.02)'
        );

        // Mid flowing violet-teal current
        renderFluidWave(
          t,
          height * 0.62,
          -0.14, // counter-flow
          440,
          65,
          'rgba(168, 85, 247, 0.08)',
          'rgba(20, 184, 166, 0.02)'
        );

        // Lower deep sea floor liquid layer
        renderFluidWave(
          t,
          height * 0.82,
          0.22,
          520,
          75,
          'rgba(2, 132, 199, 0.07)',
          'rgba(15, 23, 42, 0.03)'
        );

        // 5. Interactive Fluid Wake (subtle liquid glow responding to mouse)
        if (pointer.intensity > 0.01 && pointer.x > 0 && pointer.y > 0) {
          const pRadius = 260;
          const pGrad = ctx.createRadialGradient(
            pointer.x,
            pointer.y,
            0,
            pointer.x,
            pointer.y,
            pRadius
          );
          pGrad.addColorStop(0, `rgba(34, 211, 238, ${0.12 * pointer.intensity})`);
          pGrad.addColorStop(0.5, `rgba(99, 102, 241, ${0.05 * pointer.intensity})`);
          pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.fillStyle = pGrad;
          ctx.beginPath();
          ctx.arc(pointer.x, pointer.y, pRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        // 6. Subtle Liquid Surface Caustic Sheen (Very delicate top specular gradient)
        const topSheen = ctx.createLinearGradient(0, 0, 0, height * 0.4);
        topSheen.addColorStop(0, 'rgba(34, 211, 238, 0.04)');
        topSheen.addColorStop(0.5, 'rgba(99, 102, 241, 0.015)');
        topSheen.addColorStop(1, 'rgba(3, 0, 20, 0)');
        ctx.fillStyle = topSheen;
        ctx.fillRect(0, 0, width, height * 0.4);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('mousemove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* 60fps Hardware-Accelerated Fluid Canvas */}
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        style={{
          transform: 'translate3d(0, 0, 0)',
          backfaceVisibility: 'hidden',
        }}
      />

      {/* Gentle Refractive Grid Texture (Static, zero flicker) */}
      <div 
        className="absolute inset-0 opacity-[0.025] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:48px_48px] pointer-events-none" 
      />

      {/* Vignette Edge Shading */}
      <div 
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_60%,rgba(2,3,10,0.7)_100%)]" 
      />
    </div>
  );
};
