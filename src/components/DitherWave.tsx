"use client";

import { useEffect, useRef } from "react";

// Three moving, backlit folds. One low-resolution pixel is one ink dot:
// the ordered threshold stays pinned to the glass as the silhouette moves.
const screen = [
  0, 48, 12, 60, 3, 51, 15, 63,
  32, 16, 44, 28, 35, 19, 47, 31,
  8, 56, 4, 52, 11, 59, 7, 55,
  40, 24, 36, 20, 43, 27, 39, 23,
  2, 50, 14, 62, 1, 49, 13, 61,
  34, 18, 46, 30, 33, 17, 45, 29,
  10, 58, 6, 54, 9, 57, 5, 53,
  42, 26, 38, 22, 41, 25, 37, 21,
];

const bell = (n: number) => Math.exp(-n * n);
const clamp = (n: number) => Math.max(0, Math.min(1, n));

function draw(ctx: CanvasRenderingContext2D, frame: ImageData, t: number) {
  const { data, width, height } = frame;
  const phase = Math.sin(t * .6);
  const drift = .025 * phase;
  const tilt = Math.sin(t * .9);
  data.fill(0);
  for (let x = 0; x < width; x++) {
    const u = x / width;
    const x1 = u - drift;
    const back = .72 - .58 * bell((x1 - .87) * 5.5) + .04 * Math.sin(u * 16 + t);
    const mid = .76 - .34 * bell((u + drift - .75) * 4.9) - .22 * bell((u - 1.08) * 7)
      + .065 * Math.sin(u * 11 - .9 * t);
    const front = .89 - .32 * bell((u + drift - 1.04) * 4.9)
      - .16 * bell((u - .55) * 6.8) + .035 * Math.sin(u * 20 + t);
    const strength = clamp((u - .04) * 1.55);
    const backWidth = .19 + .15 * Math.cos((u - .81) * 12 + .5 * tilt);
    const midWidth = .14 + .10 * Math.sin(u * 11 + .6 * phase);
    const first = Math.max(0, Math.floor((Math.min(back,mid,front) - .11) * height));
    const last = Math.min(height, Math.ceil((front + .27) * height));
    for (let y = first; y < last; y++) {
      const v = y / height;
      const threshold = (screen[(x & 7) + (y & 7) * 8] + .5) / 64;
      const depth = v - back;
      const cut = v - mid;
      const rim = v - front;
      const isFront = rim >= 0;
      const isMid = cut >= 0 && !isFront;
      const d = isFront ? rim : isMid ? cut : depth;
      const s = d / (isFront ? .128 : isMid ? midWidth : backWidth);
      const key = isFront ? .73 : isMid ? .92 : 1.1;
      const shade = d < 0
        ? .09 * bell(d / .024)
        : (.81 * bell(s * 1.5) + .28 * bell(s * 14) + .08 * bell(s * 3 - 3.5)) * key;
      const grain = .035 * Math.sin(72 * (s + .26 * u) + 3 * t);
      const ink = shade * strength * (1 + grain) * clamp((1 - v) * 7);
      if (ink <= threshold * .86 || ink < .012) continue;
      const pixel = (y * width + x) * 4;
      const heat = clamp((ink - threshold * .6) * 1.55);
      data[pixel] = 158 + 97 * heat;
      data[pixel + 1] = 10 + 39 * heat + 100 * clamp((ink - 1) * 4);
      data[pixel + 2] = 24 + 31 * heat + 72 * clamp((ink - 1) * 4);
      data[pixel + 3] = 160 + 95 * heat;
    }
  }
  ctx.putImageData(frame, 0, 0);
}

export function DitherWave() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let visible = true;
    let previous = 0;
    let elapsed = 0;
    let frame: ImageData;

    function render(time: number) {
      if (time - previous >= 50) {
        elapsed += Math.min(80, time - previous);
        previous = time;
        draw(ctx!, frame, elapsed * .00045);
      }
      raf = requestAnimationFrame(render);
    }

    function play() {
      cancelAnimationFrame(raf);
      if (!media.matches && !document.hidden && visible) {
        previous = performance.now();
        raf = requestAnimationFrame(render);
      }
    }

    const resize = () => {
      const { clientWidth, clientHeight } = canvas;
      const dot = Math.max(2.3, Math.ceil(clientWidth / 610), clientHeight / 460);
      canvas.width = Math.max(1, Math.round(clientWidth / dot));
      canvas.height = Math.max(1, Math.round(clientHeight / dot));
      frame = ctx.createImageData(canvas.width, canvas.height);
      draw(ctx, frame, elapsed * .00045);
      play();
    };
    const bounds = new ResizeObserver(resize);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      play();
    });
    resize();
    bounds.observe(canvas);
    observer.observe(canvas);
    media.addEventListener("change", play);
    document.addEventListener("visibilitychange", play);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      bounds.disconnect();
      media.removeEventListener("change", play);
      document.removeEventListener("visibilitychange", play);
    };
  }, []);
  return <canvas aria-hidden className="vrbl-wave" ref={ref} />;
}
