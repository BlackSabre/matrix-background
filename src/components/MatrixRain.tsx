import React, { useEffect, useRef } from 'react';

const CONFIG = {
  FONT_SIZE: 20,
  FADE_OPACITY: 0.05,
  HIGHLIGHT_CHANCE_FACTOR: 40, // Chance for standard bright drop (1 in X per column)
  BOLD_PALE_CHANCE: 0.05, // Chance for bold pale drop (approx 2-3% of drops)
  FPS: 25,
  COLORS: {
    BACKGROUND: '#000',
    HIGHLIGHT: '#0F0',
    TEXT: 'rgba(0, 153, 0, 1)',
    HIGHLIGHT_SHADOW: 'rgba(135, 255, 135, 1)',
    BOLD_PALE: 'rgba(206, 255, 206, 1)', // Very light green
    BOLD_PALE_SHADOW: 'rgba(178, 247, 178, 1)',
  },
  SHADOW_BLUR: 10,
  CHARACTERS: 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',
};

interface Drop {
  y: number;
  isBright: boolean;
  isBoldPale: boolean;
}

const MatrixRain: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    let columns = 0;
    // Each column holds an array of active drops
    let drops: Drop[][] = [];

    const initRain = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      columns = Math.floor(canvas.width / CONFIG.FONT_SIZE);
      drops = [];

      for (let i = 0; i < columns; i++) {
        drops[i] = [];
        // Initialize with one drop per column at random start
        drops[i].push({
          y: Math.floor(Math.random() * -100),
          isBright: Math.random() < (CONFIG.HIGHLIGHT_CHANCE_FACTOR / columns),
          isBoldPale: Math.random() < CONFIG.BOLD_PALE_CHANCE
        });
      }
    };

    window.addEventListener('resize', initRain);
    initRain();

    const draw = () => {
      ctx.fillStyle = `rgba(0, 0, 0, ${CONFIG.FADE_OPACITY})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < columns; i++) {
        // Process each drop in this column
        for (let j = drops[i].length - 1; j >= 0; j--) {
          const drop = drops[i][j];
          const text = CONFIG.CHARACTERS.charAt(Math.floor(Math.random() * CONFIG.CHARACTERS.length));

          if (drop.isBoldPale) {
            ctx.font = `bold ${CONFIG.FONT_SIZE}px monospace`;
            ctx.fillStyle = CONFIG.COLORS.BOLD_PALE;
            ctx.shadowBlur = CONFIG.SHADOW_BLUR * 1.5;
            ctx.shadowColor = CONFIG.COLORS.BOLD_PALE_SHADOW;
          } else if (drop.isBright) {
            ctx.font = `${CONFIG.FONT_SIZE}px monospace`;
            ctx.fillStyle = CONFIG.COLORS.HIGHLIGHT;
            ctx.shadowBlur = CONFIG.SHADOW_BLUR;
            ctx.shadowColor = CONFIG.COLORS.HIGHLIGHT_SHADOW;
          } else {
            ctx.font = `${CONFIG.FONT_SIZE}px monospace`;
            ctx.fillStyle = CONFIG.COLORS.TEXT;
            ctx.shadowBlur = 0;
          }

          ctx.fillText(text, i * CONFIG.FONT_SIZE, drop.y * CONFIG.FONT_SIZE);
          ctx.shadowBlur = 0;

          drop.y++;

          // Remove drop if it's way off screen (buffer of 50 chars)
          if (drop.y * CONFIG.FONT_SIZE > canvas.height + 50 * CONFIG.FONT_SIZE) {
            drops[i].splice(j, 1);
          }
        }

        // Logic to spawn a new drop in this column
        // We check the last added drop (which is usually the highest up, or most recently added)
        // Actually, since we push new drops, the last one in array is the newest.
        const lastDrop = drops[i][drops[i].length - 1];

        // If the column is empty OR the last drop has fallen far enough...
        // "Far enough" is random to create variation
        if (!lastDrop || (lastDrop.y > Math.random() * 100 + 20)) {
          // Small chance to spawn a new one to prevent flooding
          if (Math.random() > 0.95) {
            drops[i].push({
              y: 0,
              isBright: Math.random() < (CONFIG.HIGHLIGHT_CHANCE_FACTOR / columns),
              isBoldPale: Math.random() < CONFIG.BOLD_PALE_CHANCE
            });
          }
        }
      }
    };

    let lastTime = 0;
    const frameInterval = 1000 / CONFIG.FPS;

    const animate = (time: number) => {
      const deltaTime = time - lastTime;

      if (deltaTime > frameInterval) {
        draw();
        lastTime = time;
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', initRain);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: -1,
        background: CONFIG.COLORS.BACKGROUND,
      }}
    />
  );
};

export default MatrixRain;
