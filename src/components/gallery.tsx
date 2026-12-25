"use client";
import { useLanguage } from "./language";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, X, ZoomIn, ZoomOut } from "lucide-react";
import type { GalleryItem } from "@/data/portfolio";

type GalleryProps = {
  label: string;
  items: GalleryItem[];
  initial?: number;
  onDismiss: () => void;
};

export default function Gallery({ label, items, initial = 0, onDismiss }: GalleryProps) {
  const {t}=useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const startTouch = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(initial);
  const [zoom, setZoom] = useState(false);
  const item = items[index];

  useEffect(() => {
    const current = dialog.current!;
    current.showModal();
    return () => current.close();
  }, []);

  useEffect(() => {
    const view = pane.current!;
    view.scrollTo({
      left: (view.scrollWidth - view.clientWidth) / 2,
      top: (view.scrollHeight - view.clientHeight) / 2,
      behavior: "instant",
    });
  }, [zoom, index]);

  function move(step: number) {
    setZoom(false);
    setIndex((n) => (n + step + items.length) % items.length);
  }

  return (
    <dialog
      ref={dialog}
      className="pf-viewer"
      aria-labelledby="viewer-title"
      data-lenis-prevent=""
      onCancel={(e) => { e.preventDefault(); onDismiss(); }}
      onClick={(e) => { if (e.target === dialog.current) onDismiss(); }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          move(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div className="viewer-layout">
        <div className="viewer-top">
          <span>{label}</span>
          <div>
            {item.original && (
              <a href={item.original} download={item.original.split("/").pop()} aria-label={t("Unduh berkas asli","Download original")} title={t("Unduh berkas asli","Download original")}>
                <Download size={18} />
              </a>
            )}
            <button type="button" aria-label={zoom ? t("Perkecil","Zoom out") : t("Perbesar","Zoom in")} onClick={() => setZoom(!zoom)}>
              {zoom ? <ZoomOut size={20} /> : <ZoomIn size={20} />}
            </button>
            <button type="button" aria-label={t("Tutup galeri","Close gallery")} onClick={onDismiss}><X size={22} /></button>
          </div>
        </div>
        <div
          className="viewer-pane"
          ref={pane}
          data-zoom={zoom}
          onTouchStart={(e) => {
            const touch = e.touches[0];
            startTouch.current = !zoom && e.touches.length === 1
              ? { x: touch.clientX, y: touch.clientY } : null;
          }}
          onTouchEnd={(e) => {
            const start = startTouch.current;
            if (!start || e.touches.length) return;
            const dx = e.changedTouches[0].clientX - start.x;
            const dy = e.changedTouches[0].clientY - start.y;
            if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
            startTouch.current = null;
          }}
        >
          <button
            className="viewer-frame"
            type="button"
            tabIndex={-1}
            aria-label={zoom ? t("Kembalikan ukuran gambar","Reset image zoom") : t("Perbesar gambar","Zoom in on image")}
            onClick={() => setZoom(!zoom)}
          >
            <Image key={item.image} src={item.image} alt={item.title} fill unoptimized loading="eager" />
          </button>
        </div>
        <div className="viewer-info" aria-live="polite" aria-atomic="true">
          <h3 id="viewer-title">{item.title}</h3>
          <p>{item.caption}</p>
        </div>
        <div className="viewer-controls">
          <button type="button" aria-label={t("Gambar sebelumnya","Previous image")} onClick={() => move(-1)}><ChevronLeft size={20} /></button>
          <span>{String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
          <button type="button" aria-label={t("Gambar berikutnya","Next image")} onClick={() => move(1)}><ChevronRight size={20} /></button>
        </div>
      </div>
    </dialog>
  );
}
