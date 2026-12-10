import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { Button } from "@/components/ui/button";
import ScrollReveal from "@/components/ScrollReveal";
import {
  contactInfo,
  eventHighlights,
  type CalendarEventItem,
} from "@/data/site";
import defaultHeroBg from "@/assets/hero/inner-hero-office.jpg";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Maximize2,
  MessageCircle,
  Monitor,
  X,
} from "lucide-react";

const MONTH_NAMES_ES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const SHORT_MONTHS_ES = [
  "ENE",
  "FEB",
  "MAR",
  "ABR",
  "MAY",
  "JUN",
  "JUL",
  "AGO",
  "SEP",
  "OCT",
  "NOV",
  "DIC",
];

const WEEKDAYS_ES = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

const parseIsoDate = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  return { year, month: month - 1, day };
};

const formatDateLong = (iso: string) => {
  const { year, month, day } = parseIsoDate(iso);
  return `${day} de ${MONTH_NAMES_ES[month]} de ${year}`;
};

const toIsoKey = (year: number, monthIndex: number, day: number) =>
  `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

const Eventos = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const heroBgRef = useRef<HTMLDivElement>(null);
  const flyerPanelRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);
  const lightboxTitleId = useId();

  const initialEvent = eventHighlights[0];
  const initialParsed = initialEvent
    ? parseIsoDate(initialEvent.date)
    : { year: new Date().getFullYear(), month: new Date().getMonth(), day: 1 };

  const [viewYear, setViewYear] = useState(initialParsed.year);
  const [viewMonth, setViewMonth] = useState(initialParsed.month);
  const [selectedEventId, setSelectedEventId] = useState<string>(
    initialEvent?.id ?? "",
  );
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEventItem[]>();
    for (const ev of eventHighlights) {
      const existing = map.get(ev.date) ?? [];
      existing.push(ev);
      map.set(ev.date, existing);
    }
    return map;
  }, []);

  const selectedEvent = useMemo(
    () =>
      eventHighlights.find((ev) => ev.id === selectedEventId) ??
      eventHighlights[0] ??
      null,
    [selectedEventId],
  );

  const sameDayEvents = useMemo(
    () => (selectedEvent ? eventsByDate.get(selectedEvent.date) ?? [] : []),
    [eventsByDate, selectedEvent],
  );

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Monday-first offset (0 = Mon ... 6 = Sun)
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;

    const cells: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ day: null, iso: null });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({ day, iso: toIsoKey(viewYear, viewMonth, day) });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const goToPreviousMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goToNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectEvent = (ev: CalendarEventItem, scrollOnMobile = false) => {
    const parsed = parseIsoDate(ev.date);
    setViewYear(parsed.year);
    setViewMonth(parsed.month);
    setSelectedEventId(ev.id);

    if (scrollOnMobile && window.innerWidth < 1024) {
      flyerPanelRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const closeLightbox = useCallback(() => {
    lightboxRef.current?.close();
    setIsLightboxOpen(false);
  }, []);

  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;

    if (isLightboxOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isLightboxOpen && dialog.open) {
      dialog.close();
    }
  }, [isLightboxOpen]);

  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      setIsLightboxOpen(false);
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

  useEffect(() => {
    const ctx = gsap.context(() => {
      const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });

      if (heroBgRef.current) {
        gsap.fromTo(
          heroBgRef.current,
          { opacity: 0, scale: 1.1 },
          { opacity: 1, scale: 1, duration: 1.8, ease: "sine.out" },
        );
      }

      heroTl.fromTo(
        ".events-hero-lift",
        { y: 38, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.0,
          stagger: 0.12,
          ease: "power3.out",
        },
        0.1,
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-x-hidden bg-background"
    >
      {/* ─── HERO: EVENTOS & CONVOCATORIAS ─── */}
      <section className="relative flex min-h-screen min-h-[100dvh] w-full flex-col justify-center overflow-hidden bg-gradient-to-br from-[#0c3f30] via-[#105340] to-[#093527] pb-12 pt-28 text-white sm:pb-14 sm:pt-32 md:pb-16 md:pt-36">
        {/* Background photography on right with smooth gradient mask */}
        <div
          ref={heroBgRef}
          className="pointer-events-none absolute inset-0 overflow-hidden will-change-transform"
        >
          <img
            src={defaultHeroBg}
            alt="Eventos y Convocatorias"
            className="h-full w-full object-cover object-center lg:object-right opacity-25 lg:opacity-40 [mask-image:linear-gradient(to_right,transparent_0%,transparent_30%,black_80%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,transparent_30%,black_80%)]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0c3f30] via-transparent to-transparent lg:w-1/2" />
        </div>

        {/* Decorative ambient glowing lines */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
          viewBox="0 0 1440 600"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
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

        {/* Ambient glow halos */}
        <div className="pointer-events-none absolute -left-20 top-1/4 h-80 w-80 rounded-full bg-primary/20 blur-[100px]" />
        <div className="pointer-events-none absolute bottom-10 right-10 h-72 w-72 rounded-full bg-accent/15 blur-[90px]" />

        <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-12">
          <div className="max-w-3xl lg:max-w-4xl">
            {/* Pill Badge */}
            <div className="events-hero-lift inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-accent backdrop-blur-md">
              <CalendarDays className="h-4 w-4 shrink-0" />
              <span>Eventos &amp; Convocatorias</span>
            </div>

            {/* Main Headline */}
            <h1 className="events-hero-lift mt-5 text-3xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
              Comunicados, eventos y{" "}
              <span className="relative inline-block pb-1 text-accent after:absolute after:bottom-0 after:left-0 after:right-0 after:h-1 after:rounded-full after:bg-gradient-to-r after:from-accent after:via-accent-light after:to-transparent">
                actualidad de nuestra red
              </span>
            </h1>

            {/* Description */}
            <p className="events-hero-lift mt-5 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg sm:leading-8">
              Accede a convocatorias oficiales, foros especializados y alianzas
              estratégicas diseñadas para potenciar tu desarrollo empresarial y
              profesional.
            </p>

            {/* Action Buttons */}
            <div className="events-hero-lift mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
              <Button
                asChild
                size="lg"
                variant="accent"
                className="min-h-[44px] h-12 px-7 text-sm font-bold shadow-lg shadow-accent/20 transition-all duration-300 hover:scale-105"
              >
                <a
                  href={`https://wa.me/${contactInfo.whatsapp}?text=${encodeURIComponent(
                    "Hola, deseo recibir información sobre los próximos eventos y convocatorias.",
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gap-2.5"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>Recibir avisos por WhatsApp</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </Button>

              <Button
                asChild
                size="lg"
                variant="outline"
                className="min-h-[44px] h-12 border-white/25 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur transition-all duration-300 hover:bg-white hover:text-primary-dark"
              >
                <a href="#agenda-eventos" className="gap-2">
                  <span>Ver próximos eventos</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id="agenda-eventos" className="bg-background py-14 md:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <ScrollReveal className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary sm:text-sm">
                Calendario de Eventos
              </p>
              <h2 className="mt-2 text-3xl font-extrabold leading-tight text-corporate md:text-5xl">
                Agenda y flyers oficiales
              </h2>
            </div>
            <p className="max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
              Selecciona una fecha marcada en el calendario o elige un evento de
              la lista para revisar su flyer completo e inscribirte.
            </p>
          </ScrollReveal>

          {/* ─── SPLIT VIEW: CALENDARIO INTERACTIVO + PANEL DE FLYER ─── */}
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[410px_1fr] xl:grid-cols-[440px_1fr]">
            {/* Columna Izquierda: Calendario Mensual + Lista de Eventos */}
            <div className="flex flex-col gap-6">
              {/* Tarjeta del Calendario */}
              <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
                {/* Cabecera del mes */}
                <div className="mb-5 flex items-center justify-between gap-2">
                  <h3 className="text-lg font-extrabold text-corporate sm:text-xl">
                    {MONTH_NAMES_ES[viewMonth]} {viewYear}
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={goToPreviousMonth}
                      aria-label="Mes anterior"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-foreground/80 transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goToNextMonth}
                      aria-label="Mes siguiente"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-foreground/80 transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Días de la semana */}
                <div className="mb-2 grid grid-cols-7 text-center">
                  {WEEKDAYS_ES.map((dayName) => (
                    <span
                      key={dayName}
                      className="py-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground"
                    >
                      {dayName}
                    </span>
                  ))}
                </div>

                {/* Grilla de días */}
                <div className="grid grid-cols-7 gap-1.5">
                  {calendarCells.map((cell, idx) => {
                    if (!cell.day || !cell.iso) {
                      return <div key={`empty-${idx}`} className="h-11" />;
                    }

                    const dayEvents = eventsByDate.get(cell.iso) ?? [];
                    const hasEvent = dayEvents.length > 0;
                    const isSelected = selectedEvent?.date === cell.iso;

                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        disabled={!hasEvent}
                        onClick={() => {
                          if (dayEvents[0]) {
                            handleSelectEvent(dayEvents[0], true);
                          }
                        }}
                        aria-label={
                          hasEvent
                            ? `${cell.day} de ${MONTH_NAMES_ES[viewMonth]}: ${dayEvents.map((e) => e.title).join(", ")}`
                            : `${cell.day} de ${MONTH_NAMES_ES[viewMonth]}, sin eventos`
                        }
                        className={`relative flex h-11 flex-col items-center justify-center rounded-xl text-sm transition-all duration-200 ${
                          isSelected
                            ? "bg-primary font-extrabold text-primary-foreground shadow-md ring-2 ring-primary/30"
                            : hasEvent
                              ? "cursor-pointer bg-primary/10 font-extrabold text-primary ring-1 ring-inset ring-primary/25 hover:bg-primary hover:text-primary-foreground"
                              : "cursor-default text-muted-foreground/75"
                        }`}
                      >
                        <span>{cell.day}</span>
                        {hasEvent && (
                          <span
                            className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                              isSelected ? "bg-accent" : "bg-accent"
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Leyenda */}
                <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-border/70 pt-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-accent" />
                    Fecha con evento
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                    Seleccionado
                  </span>
                </div>
              </div>

              {/* Lista rápida de eventos publicados */}
              <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-primary">
                  Eventos programados ({eventHighlights.length})
                </p>
                <div className="space-y-2.5">
                  {eventHighlights.map((ev) => {
                    const parsed = parseIsoDate(ev.date);
                    const isSelected = selectedEvent?.id === ev.id;
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => handleSelectEvent(ev, true)}
                        className={`group flex w-full items-center gap-3.5 rounded-xl border p-3 text-left transition-all duration-200 ${
                          isSelected
                            ? "border-primary bg-primary/[0.06] shadow-sm"
                            : "border-border/70 bg-background hover:border-primary/40 hover:bg-muted/40"
                        }`}
                      >
                        <div
                          className={`flex h-13 w-13 shrink-0 flex-col items-center justify-center rounded-xl px-2.5 py-1.5 text-center transition-colors ${
                            isSelected
                              ? "bg-primary text-primary-foreground"
                              : "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground"
                          }`}
                        >
                          <span className="text-lg font-extrabold leading-none">
                            {String(parsed.day).padStart(2, "0")}
                          </span>
                          <span className="mt-0.5 text-[10px] font-bold uppercase tracking-wider opacity-85">
                            {SHORT_MONTHS_ES[parsed.month]}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-accent">
                            {ev.label}
                          </p>
                          <p className="truncate text-sm font-extrabold text-corporate">
                            {ev.title}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {ev.time} · {ev.location}
                          </p>
                        </div>
                        <ArrowRight
                          className={`h-4 w-4 shrink-0 transition-transform ${
                            isSelected
                              ? "translate-x-0.5 text-primary"
                              : "text-muted-foreground group-hover:translate-x-0.5 group-hover:text-primary"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Columna Derecha: Panel de Flyer Seleccionado */}
            <div ref={flyerPanelRef} className="scroll-mt-28">
              {selectedEvent && (
                <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-elevated">
                  {/* Si hay más de un evento el mismo día */}
                  {sameDayEvents.length > 1 && (
                    <div className="flex flex-wrap items-center gap-2 border-b border-border/70 bg-muted/40 px-5 py-3">
                      <span className="text-xs font-bold text-muted-foreground">
                        Eventos en esta fecha:
                      </span>
                      {sameDayEvents.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => setSelectedEventId(ev.id)}
                          className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                            ev.id === selectedEvent.id
                              ? "bg-primary text-primary-foreground"
                              : "bg-background text-foreground/80 hover:bg-primary/10"
                          }`}
                        >
                          {ev.title}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 xl:grid-cols-[1.08fr_0.92fr]">
                    {/* Vista del Flyer */}
                    <button
                      type="button"
                      onClick={() => setIsLightboxOpen(true)}
                      aria-label={`Ampliar flyer: ${selectedEvent.title}`}
                      className="group relative flex items-center justify-center bg-muted/40 p-4 sm:p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
                    >
                      <img
                        src={selectedEvent.src}
                        alt={selectedEvent.title}
                        className="max-h-[640px] w-full rounded-xl object-contain shadow-md transition-transform duration-300 group-hover:scale-[1.015]"
                      />
                      <span className="pointer-events-none absolute bottom-7 right-7 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md transition-colors group-hover:bg-primary">
                        <Maximize2 className="h-3.5 w-3.5" />
                        <span>Ampliar flyer</span>
                      </span>
                    </button>

                    {/* Detalles e inscripción */}
                    <div className="flex flex-col justify-between border-t border-border/70 p-6 sm:p-8 xl:border-l xl:border-t-0">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center rounded-full bg-accent/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-accent">
                            {selectedEvent.label}
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold text-primary">
                            <CalendarDays className="h-3.5 w-3.5" />
                            {formatDateLong(selectedEvent.date)}
                          </span>
                        </div>

                        <h3 className="mt-4 text-2xl font-extrabold leading-tight text-corporate sm:text-3xl">
                          {selectedEvent.title}
                        </h3>

                        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                          {selectedEvent.description}
                        </p>

                        <div className="mt-6 space-y-3 border-t border-border/70 pt-5">
                          <div className="flex items-start gap-3 text-sm">
                            <div className="icon-badge icon-badge-sm shrink-0">
                              <Clock className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                Horario
                              </p>
                              <p className="font-bold text-corporate">
                                {selectedEvent.time}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-3 text-sm">
                            <div className="icon-badge icon-badge-sm shrink-0">
                              <MapPin className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                Ubicación
                              </p>
                              <p className="font-bold text-corporate">
                                {selectedEvent.location}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-3 text-sm">
                            <div className="icon-badge icon-badge-sm shrink-0">
                              <Monitor className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                Modalidad
                              </p>
                              <p className="font-bold text-corporate">
                                {selectedEvent.modality}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-8 flex flex-col gap-3 border-t border-border/70 pt-6">
                        <Button
                          asChild
                          size="lg"
                          variant="accent"
                          className="min-h-[44px] w-full font-bold"
                        >
                          <a
                            href={`https://wa.me/${contactInfo.whatsapp}?text=${encodeURIComponent(
                              `Hola, deseo inscribirme y recibir más información sobre el evento: ${selectedEvent.title} (${formatDateLong(selectedEvent.date)}).`,
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2"
                          >
                            <MessageCircle className="h-4 w-4 shrink-0" />
                            <span>Inscribirme por WhatsApp</span>
                            <ArrowRight className="h-4 w-4 shrink-0" />
                          </a>
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsLightboxOpen(true)}
                          className="min-h-[44px] w-full font-semibold"
                        >
                          <Maximize2 className="h-4 w-4 shrink-0" />
                          <span>Ver flyer en pantalla completa</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── VISOR DE FLYER SIN MARCO ─── */}
      <dialog
        ref={lightboxRef}
        {...({ closedby: "any" } as Record<string, string>)}
        aria-labelledby={lightboxTitleId}
        className="m-auto max-h-[96dvh] max-w-[96vw] overflow-visible border-0 bg-transparent p-0 text-white shadow-none outline-none backdrop:bg-black/90 backdrop:backdrop-blur-md"
      >
        {selectedEvent && (
          <div className="relative flex flex-col items-center justify-center gap-3 p-2">
            <button
              type="button"
              onClick={closeLightbox}
              autoFocus
              aria-label="Cerrar flyer ampliado"
              className="fixed right-4 top-4 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-black sm:right-6 sm:top-6"
            >
              <X className="h-5 w-5" />
            </button>

            <img
              src={selectedEvent.src}
              alt={selectedEvent.title}
              className="max-h-[85dvh] max-w-[92vw] rounded-xl object-contain shadow-[0_24px_80px_rgba(0,0,0,0.65)]"
            />

            <h1
              id={lightboxTitleId}
              className="text-center text-sm font-bold text-white/95 sm:text-base"
            >
              {selectedEvent.title}
            </h1>
          </div>
        )}
      </dialog>
    </div>
  );
};

export default Eventos;
