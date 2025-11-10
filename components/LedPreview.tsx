import React, { useEffect, useRef } from 'react';
import { CustomLedPattern } from '../types';

interface LedPreviewProps {
  pattern: CustomLedPattern;
}

const LedPreview: React.FC<LedPreviewProps> = ({ pattern }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameIndexRef = useRef(0);
  const lastTimeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const resizeCanvas = () => {
        const { width, height } = canvas.getBoundingClientRect();
        canvas.width = width;
        canvas.height = height;
    };

    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(canvas);
    resizeCanvas();

    const render = (time: number) => {
      if (pattern.frames.length === 0) return;

      const currentFrame = pattern.frames[frameIndexRef.current];
      const duration = currentFrame?.duration || 100;

      if (time - lastTimeRef.current > duration) {
        frameIndexRef.current = (frameIndexRef.current + 1) % pattern.frames.length;
        lastTimeRef.current = time;
      }
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const frameToDraw = pattern.frames[frameIndexRef.current];
      if (!frameToDraw) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }
      
      const { rows, cols } = pattern;
      const ledCount = rows * cols;
      if (ledCount === 0) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      const padding = 2;
      const ledSizeX = (canvas.width - (cols + 1) * padding) / cols;
      const ledSizeY = (canvas.height - (rows + 1) * padding) / rows;
      const ledSize = Math.max(2, Math.min(ledSizeX, ledSizeY));

      const totalWidth = cols * (ledSize + padding);
      const totalHeight = rows * (ledSize + padding);
      const startX = (canvas.width - totalWidth) / 2 + padding / 2;
      const startY = (canvas.height - totalHeight) / 2 + padding / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const index = r * cols + c;
          const x = startX + c * (ledSize + padding);
          const y = startY + r * (ledSize + padding);
          ctx.fillStyle = frameToDraw.colors[index] || '#000000';
          ctx.beginPath();
          ctx.roundRect(x, y, ledSize, ledSize, ledSize / 3);
          ctx.fill();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    frameIndexRef.current = 0;
    lastTimeRef.current = 0;
    animationFrameId = requestAnimationFrame(render);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(animationFrameId);
    };
  }, [pattern]);

  return (
    <div className="bg-night-dark p-2 rounded-md h-[120px] w-full">
       <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
};

export default LedPreview;