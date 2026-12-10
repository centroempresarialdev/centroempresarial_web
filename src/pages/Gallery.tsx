import { useCallback, useEffect, useId, useRef, useState } from "react";
import { gsap } from "gsap";
import { Button } from "@/components/ui/button";
import { contactInfo } from "@/data/site";
import galleryHeroBg from "@/assets/hero/gallery-hero-bg.jpg";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Camera,
  Images,
  Maximize2,
  MessageCircle,
  Sparkles,
  X,
} from "lucide-react";

const galleryModules = import.meta.glob<{ default: string }>(
  "/src/assets/galeria/*.{jpg,jpeg,png,webp}",
  { eager: true },
);

const largeTileFiles = new Set([
  "cci-encuentro-empresarial-1.jpg",
  "2026 (11).jpg",
  "2026 (10).jpg",
  "2026 (12).jpg",
  "2026 (2).jpg",
  "2026 (15).jpg",
]);

const featuredOrder = [
  // Bloque 1 (1 grande + 4 estándar)
  "cci-encuentro-empresarial-1.jpg",
  "utp-coctel-empresarial-ownership.jpg",
  "cite-agroindustrial-ica.jpg",
  "cci-encuentro-empresarial-2.jpg",
  "cci-encuentro-empresarial-3.jpg",
  // Bloque 2 (1 grande + 4 estándar)
  "2026 (11).jpg",
  "fila-1-columna-1.png",
  "5 de septiembre 2025.jpg",
  "fila-1-columna-2.png",
  "2025.jpg",
  // Bloque 3 (1 grande + 4 estándar)
  "2026 (10).jpg",
  "fila-1-columna-3.png",
  "2025 (4).jpg",
  "fila-1-columna-4.png",
  "2026.jpg",
  // Bloque 4 (1 grande + 4 estándar)
  "2026 (12).jpg",
  "fila-1-columna-5.png",
  "16 de septiembre 2025.jpg",
  "fila-1-columna-6.png",
  "fila-1-columna-7.png",
  // Bloque 5 (1 grande + 4 estándar)
  "2026 (2).jpg",
  "2026 (3).jpg",
  "2026 (4).jpg",
  "2026 (5).jpg",
  "2026 (6).jpg",
  // Bloque 6 (1 grande + 4 estándar)
  "2026 (15).jpg",
  "2026 (7).jpg",
  "2026 (8).jpg",
  "2026 (9).jpg",
  "2026 (13).jpg",
];

const imageTitles: Record<string, string> = {
  "utp-coctel-empresarial-ownership.jpg":
    "Cóctel Empresarial UTP - Culturas de Ownership",
  "cite-agroindustrial-ica.jpg":
    "Encuentro Institucional - CITE Agroindustrial Ica",
  "2026 (2).jpg": "Reconocimiento Empresarial - GEPAC",
  "2026 (10).jpg": "Encuentro Empresarial - Cámara de Comercio de Ica",
  "2026 (11).jpg": "Visita Técnica a Puerto Paracas",
  "2026 (12).jpg": "Desayuno Empresarial - Universidad Continental Ica",
  "2026 (15).jpg": "Integración y Comunidad Empresarial",
  "cci-encuentro-empresarial-1.jpg":
    "Encuentro Empresarial - Cámara de Comercio de Ica",
  "cci-encuentro-empresarial-2.jpg":
    "Representación Directiva y Alianzas Estratégicas",
  "cci-encuentro-empresarial-3.jpg":
    "Networking Ejecutivo y Comunidad Empresarial",
  "fila-1-columna-1.png": "Feria Laboral UTP - Stand Centro Empresarial",
  "2025.jpg": "Talleres y Formación Empresarial",
  "fila-1-columna-6.png": "Asesoría Profesional Personalizada",
  "fila-1-columna-7.png": "Vinculación y Oportunidades Laborales",
  "2025 (4).jpg": "Participación Institucional en Ferias",
  "fila-1-columna-2.png": "Orientación y Empleabilidad UTP",
  "2026.jpg": "Capacitación Aplicada y Dinámicas",
  "fila-1-columna-3.png": "Networking con Empresas Aliadas",
  "16 de septiembre 2025.jpg": "Convenios y Alianzas Educativas",
  "fila-1-columna-5.png": "Comunidad Estudiantil y Talento Joven",
  "5 de septiembre 2025.jpg": "Encuentros con Profesionales",
  "fila-1-columna-4.png": "Presencia Institucional y Convocatorias",
};

interface GalleryItem {
  src: string;
  filename: string;
  title: string;
}

const allGalleryImages: GalleryItem[] = Object.entries(galleryModules)
  .filter(([path]) => {
    const filename = decodeURIComponent(path.split("/").pop() ?? "");
    return !filename.toLowerCase().includes("logo");
  })
  .sort(([a], [b]) => {
    const fileA = decodeURIComponent(a.split("/").pop() ?? "");
    const fileB = decodeURIComponent(b.split("/").pop() ?? "");
    const priorityA = featuredOrder.indexOf(fileA);
    const priorityB = featuredOrder.indexOf(fileB);

    if (priorityA !== -1 || priorityB !== -1) {
      return (
        (priorityA === -1 ? 999 : priorityA) -
        (priorityB === -1 ? 999 : priorityB)
      );
    }

    return fileB.localeCompare(fileA, "es", { numeric: true });
  })
  .map(([path, module]) => {
    const filename = decodeURIComponent(path.split("/").pop() ?? "");
    return {
      src: module.default,
      filename,
      title: imageTitles[filename] || "Actividad institucional",
    };
  });

const Gallery = () => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const heroBgRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dialogTitleId = useId();

  const activePhoto =
    selectedIndex !== null ? (allGalleryImages[selectedIndex] ?? null) : null;

  const openLightbox = (index: number) => {
    setSelectedIndex(index);
  };

  const closeLightbox = useCallback(() => {
    dialogRef.current?.close();
    setSelectedIndex(null);
  }, []);

  const showPrevious = useCallback(() => {
    setSelectedIndex((current) => {
      if (current === null || allGalleryImages.length === 0) return current;
      return (current - 1 + allGalleryImages.length) % allGalleryImages.length;
    });
  }, []);

  const showNext = useCallback(() => {
    setSelectedIndex((current) => {
      if (current === null || allGalleryImages.length === 0) return current;
      return (current + 1) % allGalleryImages.length;
    });
  }, []);

  // Sync native <dialog> modal state with selectedIndex
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedIndex !== null && !dialog.open) {
      dialog.showModal();
    } else if (selectedIndex === null && dialog.open) {
      dialog.close();
    }
  }, [selectedIndex]);

  // Native <dialog> close event & closedby="any" fallback for browsers without closedBy
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      setSelectedIndex(null);
    };

    dialog.addEventListener("close", handleClose);

    let removeFallback: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      let pressedOutside = false;
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) {
          dialog.close();
        }
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      removeFallback = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      removeFallback?.();
    };
  }, []);

  // Keyboard arrow navigation while lightbox is open
  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        showPrevious();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        showNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIndex, showPrevious, showNext]);

  // Hero entrance animation
  useEffect(() => {
    const ctx = gsap.context(() => {
      const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });

      if (heroBgRef.current) {
        gsap.fromTo(
          heroBgRef.current,
          { opacity: 0, scale: 1.06 },
          { opacity: 1, scale: 1, duration: 1.4, ease: "sine.out" },
        );
      }

      heroTl.fromTo(
        ".gallery-hero-lift",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: "power3.out",
        },
        0.1,
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const scrollToGallery = () => {
    document
      .getElementById("galeria-completa")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-x-hidden bg-background"
    >
      {/* ─── HERO: GALERÍA INSTITUCIONAL ─── */}
      <section className="relative flex min-h-screen min-h-[100dvh] w-full flex-col justify-center overflow-hidden bg-gradient-to-br from-[#0c3f30] via-[#105340] to-[#093527] pb-14 pt-28 text-white sm:pb-16 sm:pt-32 md:pb-20 md:pt-36">
        <div
          ref={heroBgRef}
          className="pointer-events-none absolute inset-0 overflow-hidden will-change-transform"
        >
          <img
            src={galleryHeroBg}
            alt="Galería institucional del Centro Empresarial"
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-center opacity-35 lg:opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c3f30]/75 via-[#0c3f30]/60 to-[#093527]/90" />
        </div>

        {/* Decorative ambient glowing lines */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
          viewBox="0 0 1440 600"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M-100 480 C 300 400, 600 580, 1000 320 C 1200 200, 1400 250, 1600 120"
            stroke="#F59E0B"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <path
            d="M-50 560 C 400 480, 700 620, 1100 360 C 1300 220, 1450 280, 1650 180"
            stroke="#10B981"
            strokeWidth="1.5"
          />
        </svg>

        <div className="pointer-events-none absolute -left-20 top-1/4 h-80 w-80 rounded-full bg-primary/20 blur-[100px]" />
        <div className="pointer-events-none absolute bottom-10 right-10 h-72 w-72 rounded-full bg-accent/15 blur-[90px]" />

        <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-12">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="gallery-hero-lift mt-5 text-3xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
              Actividad real,{" "}
              <span className="relative inline-block pb-1 text-accent after:absolute after:bottom-0 after:left-0 after:right-0 after:h-1 after:rounded-full after:bg-gradient-to-r after:from-accent after:via-accent-light after:to-transparent">
                comunidad visible
              </span>
            </h1>

            <p className="gallery-hero-lift mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg sm:leading-8">
              Explora nuestro archivo fotográfico completo: encuentros
              empresariales, ferias laborales, capacitaciones aplicadas y
              alianzas estratégicas que fortalecen a nuestra red en Ica.
            </p>

            <div className="gallery-hero-lift mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
              <Button
                size="lg"
                variant="accent"
                onClick={scrollToGallery}
                className="min-h-[44px] h-12 px-7 text-sm font-bold shadow-lg shadow-accent/20 transition-all duration-300 hover:scale-105"
              >
                <span>Explorar galería completa</span>
                <ArrowDown className="h-4 w-4 shrink-0" />
              </Button>

              <Button
                asChild
                size="lg"
                variant="outline"
                className="min-h-[44px] h-12 border-white/25 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur transition-all duration-300 hover:bg-white hover:text-primary-dark"
              >
                <a
                  href={`https://wa.me/${contactInfo.whatsapp}?text=${encodeURIComponent(
                    "Hola, vi la galería del Centro Empresarial y deseo más información sobre sus próximos eventos y actividades.",
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>Participar en eventos</span>
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── GALERÍA COMPLETA Y AMPLIA ─── */}
      <section
        id="galeria-completa"
        className="relative bg-background py-12 sm:py-16 md:py-20"
      >
        <div className="mx-auto max-w-[1560px] px-4 sm:px-6 lg:px-10">
          {/* Header */}
          <div className="mb-8 flex flex-col gap-3 border-b border-border/80 pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary sm:text-sm">
                Archivo Fotográfico Completo
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-corporate sm:text-3xl md:text-4xl">
                Momentos que construyen nuestra red
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Haz clic en cualquier fotografía para abrirla en pantalla completa
              y recorrer toda nuestra galería.
            </p>
          </div>

          {/* Spacious, neatly aligned Bento Grid */}
          <div className="grid grid-flow-dense grid-cols-1 auto-rows-[240px] gap-4 sm:grid-cols-2 sm:auto-rows-[250px] sm:gap-5 lg:grid-cols-3 lg:auto-rows-[265px] xl:grid-cols-4 xl:auto-rows-[275px]">
            {allGalleryImages.map((image, index) => {
              const isHeroTile = largeTileFiles.has(image.filename);
              const isWideTile =
                !isHeroTile && index >= 30 && (index - 30) % 7 === 0;

              const spanClasses = isHeroTile
                ? "sm:col-span-2 sm:row-span-2"
                : isWideTile
                  ? "sm:col-span-2"
                  : "";

              return (
                <button
                  key={image.filename}
                  type="button"
                  onClick={() => openLightbox(index)}
                  aria-label={`Ampliar fotografía: ${image.title}`}
                  className={`group relative h-full w-full overflow-hidden rounded-2xl border border-border/80 bg-muted text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${spanClasses}`}
                >
                  <img
                    src={image.src}
                    alt={image.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-[center_25%] transition-transform duration-500 ease-out group-hover:scale-105"
                  />

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-95" />

                  {/* Expand indicator */}
                  <div className="pointer-events-none absolute right-3.5 top-3.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100">
                      <Maximize2 className="h-4 w-4" />
                    </span>
                  </div>

                  {/* Caption */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                    <h3
                      className={`font-extrabold leading-snug text-white ${
                        isHeroTile
                          ? "text-xl sm:text-2xl md:text-3xl"
                          : "text-sm sm:text-base"
                      }`}
                    >
                      {image.title}
                    </h3>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── NATIVE MODAL LIGHTBOX (SIN MARCO / FLOTANTE) ─── */}
      <dialog
        ref={dialogRef}
        {...({ closedby: "any" } as Record<string, string>)}
        aria-labelledby={dialogTitleId}
        className="m-auto max-h-[96dvh] max-w-[96vw] overflow-visible border-0 bg-transparent p-0 text-white shadow-none outline-none backdrop:bg-black/90 backdrop:backdrop-blur-md"
      >
        {activePhoto && selectedIndex !== null && (
          <div className="relative flex flex-col items-center justify-center gap-3 px-2 py-2 sm:px-14">
            {/* Close button */}
            <button
              type="button"
              onClick={closeLightbox}
              autoFocus
              aria-label="Cerrar vista ampliada"
              className="fixed right-4 top-4 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-black sm:right-6 sm:top-6"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Previous / Next arrows */}
            {allGalleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={showPrevious}
                  aria-label="Fotografía anterior"
                  className="fixed left-3 top-1/2 z-30 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-accent hover:text-accent-foreground sm:left-6 sm:h-12 sm:w-12"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Siguiente fotografía"
                  className="fixed right-3 top-1/2 z-30 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-accent hover:text-accent-foreground sm:right-6 sm:h-12 sm:w-12"
                >
                  <ArrowRight className="h-5 w-5" />
                </button>
              </>
            )}

            {/* Frameless floating photo */}
            <img
              src={activePhoto.src}
              alt={activePhoto.title}
              className="max-h-[82dvh] max-w-[90vw] rounded-xl object-contain shadow-[0_24px_80px_rgba(0,0,0,0.65)] sm:max-w-[82vw]"
            />

            {/* Minimal caption below photo */}
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
              <h1
                id={dialogTitleId}
                className="text-sm font-bold text-white/95 sm:text-base"
              >
                {activePhoto.title}
              </h1>
              <span className="text-xs font-semibold text-white/60">
                {selectedIndex + 1} / {allGalleryImages.length}
              </span>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
};

export default Gallery;
