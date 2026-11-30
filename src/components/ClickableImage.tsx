'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';

export interface GalleryImageItem {
  src: string;
  alt: string;
  caption?: string;
}

interface ClickableImageProps {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  containerClassName?: string;
  sizes?: string;
  priority?: boolean;
  gallery?: GalleryImageItem[];
  initialIndex?: number;
}

const emptySubscribe = () => () => {};

export default function ClickableImage({
  src,
  alt,
  caption,
  className = 'object-contain',
  containerClassName = 'relative w-full aspect-video',
  sizes = '(max-width: 768px) 100vw, 900px',
  priority = false,
  gallery,
  initialIndex = 0,
}: ClickableImageProps) {
  const [isOpen, setIsOpen] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);

  const items: GalleryImageItem[] =
    gallery && gallery.length > 0 ? gallery : [{ src, alt, caption }];
  const current = items[activeIndex] || items[0];
  const hasMultiple = items.length > 1;

  const openModal = () => {
    setActiveIndex(initialIndex);
    setZoomed(false);
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setZoomed(false);
  };

  const showPrev = () => {
    setZoomed(false);
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const showNext = () => {
    setZoomed(false);
    setActiveIndex((prev) => (prev + 1) % items.length);
  };

  // Lock body scroll & handle keyboard shortcuts while lightbox is open
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setZoomed(false);
      }
      if (hasMultiple && e.key === 'ArrowLeft') {
        setZoomed(false);
        setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
      }
      if (hasMultiple && e.key === 'ArrowRight') {
        setZoomed(false);
        setActiveIndex((prev) => (prev + 1) % items.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, hasMultiple, items.length]);

  const lightboxModal = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={closeModal}
          className="fixed inset-0 z-[9999] bg-black/92 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6"
          style={{ color: '#f4f4f5' }}
        >
          {/* Top Header Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-7xl mx-auto flex items-center justify-between gap-4 shrink-0"
          >
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-semibold truncate text-zinc-100">
                {current.caption || current.alt}
              </p>
              {hasMultiple && (
                <p className="text-xs text-zinc-400 mt-0.5">
                  Gambar {activeIndex + 1} dari {items.length}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800/90 hover:bg-purple-600 text-zinc-100 border border-zinc-700/80 text-xs font-medium transition-colors cursor-pointer"
                title={zoomed ? 'Perkecil' : 'Perbesar'}
                aria-label={zoomed ? 'Perkecil gambar' : 'Perbesar gambar'}
              >
                {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                <span className="hidden sm:inline">{zoomed ? 'Fit Layar' : 'Perbesar'}</span>
              </button>
              <button
                type="button"
                onClick={closeModal}
                className="p-2 rounded-xl bg-zinc-800/90 hover:bg-red-600 text-zinc-100 border border-zinc-700/80 transition-colors cursor-pointer"
                title="Tutup (Esc)"
                aria-label="Tutup pratinjau gambar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Center Image Stage */}
          <div className="relative flex-1 min-h-0 w-full max-w-7xl mx-auto my-3 flex items-center justify-center">
            {hasMultiple && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrev();
                }}
                className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full bg-zinc-900/90 hover:bg-purple-600 text-zinc-100 border border-zinc-700/80 shadow-xl transition-all cursor-pointer shrink-0 mr-4 z-20"
                aria-label="Gambar sebelumnya"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <motion.div
              key={current.src}
              initial={{ scale: 0.97, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.97, opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative flex-1 h-full flex items-center justify-center ${
                zoomed ? 'overflow-auto items-start justify-start p-2' : 'overflow-hidden'
              }`}
            >
              <img
                src={current.src}
                alt={current.alt}
                onClick={() => setZoomed((z) => !z)}
                className={`rounded-xl shadow-2xl select-none transition-all duration-200 ${
                  zoomed
                    ? 'max-w-none w-[150%] sm:w-[135%] h-auto cursor-zoom-out mx-auto'
                    : 'max-h-full max-w-full object-contain cursor-zoom-in'
                }`}
              />
            </motion.div>

            {hasMultiple && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
                className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full bg-zinc-900/90 hover:bg-purple-600 text-zinc-100 border border-zinc-700/80 shadow-xl transition-all cursor-pointer shrink-0 ml-4 z-20"
                aria-label="Gambar berikutnya"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Bottom Bar (Thumbnail / Mobile Nav) */}
          {hasMultiple && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-7xl mx-auto flex items-center justify-center gap-2 shrink-0"
            >
              <button
                type="button"
                onClick={showPrev}
                className="sm:hidden p-2 rounded-lg bg-zinc-800/90 text-zinc-100 border border-zinc-700/80"
                aria-label="Gambar sebelumnya"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900/90 border border-zinc-800">
                {items.map((item, idx) => (
                  <button
                    key={`${item.src}-${idx}`}
                    type="button"
                    onClick={() => {
                      setZoomed(false);
                      setActiveIndex(idx);
                    }}
                    aria-label={`Lihat gambar ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === activeIndex
                        ? 'w-6 bg-purple-500'
                        : 'w-2 bg-zinc-600 hover:bg-zinc-400'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={showNext}
                className="sm:hidden p-2 rounded-lg bg-zinc-800/90 text-zinc-100 border border-zinc-700/80"
                aria-label="Gambar berikutnya"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={openModal}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openModal();
          }
        }}
        aria-label={`Perbesar gambar: ${alt}`}
        className={`${containerClassName} cursor-zoom-in group/zoom`}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          quality={85}
          priority={priority}
          className={className}
        />

        <span
          className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/70 text-zinc-100 text-[11px] font-medium border border-white/15 backdrop-blur-md opacity-85 sm:opacity-0 group-hover/zoom:opacity-100 transition-opacity pointer-events-none"
        >
          <ZoomIn className="w-3.5 h-3.5" />
          Klik untuk perbesar
        </span>
      </div>

      {mounted && createPortal(lightboxModal, document.body)}
    </>
  );
}
