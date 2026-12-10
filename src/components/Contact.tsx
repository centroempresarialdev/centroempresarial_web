import React, { useState, useEffect, useRef, FormEvent } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import advisorImg from "@/assets/hero/asesora-contacto.png";
import consultingBenefitsImage from "@/assets/hero/consulting-benefits.png";
import img1Default from "@/assets/hero/Membresia1.2.png";
import img1Hover from "@/assets/hero/Membresia1.3.png";
import img2Default from "@/assets/hero/Membresia2.2.png";
import img2Hover from "@/assets/hero/Membresia2.3.png";
import img3Default from "@/assets/hero/Membresia3.2.png";
import img3Hover from "@/assets/hero/Membresia3.3.png";
import { Button } from "@/components/ui/button";
import ScrollReveal from "@/components/ScrollReveal";
import {
  Sparkles,
  ArrowRight,
  CalendarDays,
  Crown,
  Handshake,
  MessageCircle,
  Mail,
  MapPin,
  Building2,
  Percent,
  Target,
  UserCheck,
  Users,
  Loader2,
  CheckCircle2,
  ExternalLink,
  Clock,
} from "lucide-react";
import { leadsService } from "@/services";
import { contactInfo } from "@/data/site";

interface MembershipPlan {
  name: string;
  price: string;
  period: string;
  audience: string;
  benefits: string[];
  featured: boolean;
  imgDefault: string;
  imgHover: string;
  accentColor: string;
  badgeLabel?: string;
  haloGradient: string;
  ringBorder: string;
}

const plans: MembershipPlan[] = [
  {
    name: "Estudiante",
    price: "S/ 360",
    period: "anual",
    audience:
      "Orientada a estudiantes que buscan capacitaciones, recursos empresariales y apoyo académico.",
    benefits: [
      "Capacitaciones con 50% dto.",
      "Videos y blog gratuitos.",
      "Tesis y proyectos con 20% dto.",
    ],
    featured: false,
    imgDefault: img1Default,
    imgHover: img1Hover,
    accentColor: "bg-primary",
    haloGradient: "from-primary/15 via-emerald-400/10 to-transparent",
    ringBorder: "border-primary/30",
  },
  {
    name: "Profesional",
    price: "S/ 780",
    period: "anual",
    audience:
      "Orientada a profesionales que buscan formación continua, beneficios académicos y acceso a eventos especializados.",
    benefits: [
      "Capacitaciones con 50% dto.",
      "Postgrado con 20% dto.",
      "Webinars con ponentes internacionales.",
      "Alianzas con colegios profesionales.",
    ],
    featured: true,
    imgDefault: img2Default,
    imgHover: img2Hover,
    accentColor: "bg-accent",
    badgeLabel: "Más solicitado",
    haloGradient: "from-accent/25 via-amber-300/15 to-transparent",
    ringBorder: "border-accent/40",
  },
  {
    name: "Empresarial",
    price: "S/ 1,500",
    period: "anual",
    audience:
      "Orientada a empresas que requieren capacitaciones, asesorías, consultorías y acompañamiento en mejora continua.",
    benefits: [
      "Ponentes nacionales e internacionales.",
      "Asesorías públicas y privadas.",
      "Consultorías y auditorías.",
      "IA aplicada a negocios.",
    ],
    featured: false,
    imgDefault: img3Default,
    imgHover: img3Hover,
    accentColor: "bg-primary-dark",
    haloGradient: "from-primary-dark/15 via-slate-400/10 to-transparent",
    ringBorder: "border-corporate/25",
  },
];

const valueHighlights = [
  {
    icon: Percent,
    title: "Descuentos en formación",
    text: "Capacitaciones, programas y recursos con condiciones preferenciales.",
  },
  {
    icon: CalendarDays,
    title: "Eventos especializados",
    text: "Espacios presenciales y webinars para actualizarte y conectar.",
  },
  {
    icon: Handshake,
    title: "Aliados estratégicos",
    text: "Convenios que suman oportunidades académicas, comerciales e institucionales.",
  },
];

function PlanEnfoque({ text }: { text: string }) {
  return (
    <div className="mt-2.5 rounded-xl border border-border/80 bg-muted/40 p-2.5 shadow-sm">
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-corporate">
        <Target className="h-3 w-3 shrink-0 text-accent" />
        <span>Enfoque</span>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {text}
      </p>
    </div>
  );
}

const processSteps = [
  {
    icon: UserCheck,
    title: "Datos claros",
    text: "Nombre, teléfono y correo.",
  },
  {
    icon: Building2,
    title: "Perfil correcto",
    text: "Estudiante, profesional, institución pública o empresa privada.",
  },
  {
    icon: MessageCircle,
    title: "Cierre directo",
    text: "Mensaje listo para WhatsApp.",
  },
  {
    icon: Users,
    title: "Acompañamiento",
    text: "Nuestro equipo te brinda el soporte que necesitas.",
  },
];

interface FormDataState {
  name: string;
  phone: string;
  email: string;
  profileType: string;
  serviceInterest: string;
  message: string;
}

const initialFormData: FormDataState = {
  name: "",
  phone: "",
  email: "",
  profileType: "Profesional",
  serviceInterest: "Asesoría de Tesis",
  message: "",
};

const Contact: React.FC = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [formData, setFormData] = useState<FormDataState>(initialFormData);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "fallback">("idle");

  const sectionRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const formCardRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const bottomGridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (location.hash === "#planes-membresia") {
      window.setTimeout(() => {
        document
          .getElementById("planes-membresia")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 120);
    }
  }, [location.hash]);

  useEffect(() => {
    const planParam = searchParams.get("plan")?.toLowerCase();
    const serviceParam = searchParams.get("servicio")?.toLowerCase();

    if (planParam) {
      if (planParam.includes("estudiante")) {
        setFormData((prev) => ({
          ...prev,
          profileType: "Estudiante",
          serviceInterest: "Membresía Estudiante",
        }));
      } else if (planParam.includes("profesional")) {
        setFormData((prev) => ({
          ...prev,
          profileType: "Profesional",
          serviceInterest: "Membresía Profesional",
        }));
      } else if (
        planParam.includes("public") ||
        planParam.includes("institucion")
      ) {
        setFormData((prev) => ({
          ...prev,
          profileType: "Institución Pública",
          serviceInterest: "Membresía Empresarial",
        }));
      } else if (
        planParam.includes("empresa") ||
        planParam.includes("privada") ||
        planParam.includes("corporaci")
      ) {
        setFormData((prev) => ({
          ...prev,
          profileType: "Empresa Privada",
          serviceInterest: "Membresía Empresarial",
        }));
      }
    }

    if (serviceParam) {
      if (serviceParam.includes("tesis") || serviceParam.includes("asesoria")) {
        setFormData((prev) => ({
          ...prev,
          serviceInterest: "Asesoría de Tesis",
        }));
      } else if (
        serviceParam.includes("curso") ||
        serviceParam.includes("capacitacion")
      ) {
        setFormData((prev) => ({
          ...prev,
          serviceInterest: "Cursos de Capacitación",
        }));
      } else if (
        serviceParam.includes("empresa") ||
        serviceParam.includes("solucion")
      ) {
        setFormData((prev) => ({
          ...prev,
          serviceInterest: "Soluciones Empresariales",
        }));
      }
    }
  }, [searchParams]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim() || !formData.email.trim()) {
      alert("Por favor completa nombre, teléfono y correo electrónico.");
      return;
    }

    setIsSubmitting(true);

    // 1. Guardar prospecto en la base de datos a través del backend FastAPI
    try {
      const validTypes: Array<
        "Estudiante" | "Profesional" | "Empresa" | "Institución Pública" | "Empresa Privada"
      > = [
        "Estudiante",
        "Profesional",
        "Institución Pública",
        "Empresa Privada",
      ];
      const interested_type = validTypes.includes(formData.profileType as any)
        ? (formData.profileType as
            | "Estudiante"
            | "Profesional"
            | "Empresa"
            | "Institución Pública"
            | "Empresa Privada")
        : "Profesional";

      await leadsService.create({
        full_name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        interested_type,
        target_plan: formData.serviceInterest || undefined,
        message: formData.message || undefined,
      });
      setSubmitStatus("success");
    } catch (err) {
      // Si el backend no está corriendo aún en local, no bloqueamos al usuario
      console.warn(
        "Aviso: Backend no respondió o no disponible. Procediendo con WhatsApp directo.",
        err
      );
      setSubmitStatus("fallback");
    } finally {
      setIsSubmitting(false);
      setFormSubmitted(true);
    }

    // 2. Abrir WhatsApp para atención directa y personalizada
    const messageLines = [
      "¡Hola Centro Empresarial! Deseo solicitar orientación personalizada:",
      `• Nombre / Razón Social: ${formData.name}`,
      `• Teléfono / WhatsApp: ${formData.phone}`,
      formData.email ? `• Correo electrónico: ${formData.email}` : null,
      `• Tipo de perfil: ${formData.profileType}`,
      `• Servicio de interés: ${formData.serviceInterest}`,
      formData.message ? `• Mensaje / Consulta: ${formData.message}` : null,
    ].filter(Boolean);

    const fullMessage = messageLines.join("\n");
    const waUrl = `https://wa.me/51906491859?text=${encodeURIComponent(fullMessage)}`;

    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const scrollToForm = () => {
    formCardRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const handleSelectPlan = (planName: string) => {
    const normalized = planName.toLowerCase();
    if (normalized.includes("estudiante")) {
      setFormData((prev) => ({
        ...prev,
        profileType: "Estudiante",
        serviceInterest: "Membresía Estudiante",
      }));
    } else if (normalized.includes("profesional")) {
      setFormData((prev) => ({
        ...prev,
        profileType: "Profesional",
        serviceInterest: "Membresía Profesional",
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        profileType: "Empresa Privada",
        serviceInterest: "Membresía Empresarial",
      }));
    }
    scrollToForm();
  };

  return (
    <div ref={sectionRef} className="relative w-full bg-[#f8f9fa]">
      {/* ─── PROCESO TRANSPARENTE (antes del formulario para generar confianza) ─── */}
      <section className="relative w-full bg-white pt-28 pb-10 sm:pt-32 md:pb-12 lg:pt-36">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
                ¿Cómo podemos ayudarte?
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-[#1a4a38] sm:text-3xl md:text-4xl">
                Proceso transparente y atención dedicada
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-gray-600">
              Cuatro pasos simples para que tu solicitud llegue completa y
              recibas una respuesta directa de nuestro equipo.
            </p>
          </div>

          <div
            ref={bottomGridRef}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {processSteps.map((step, index) => (
              <div
                key={step.title}
                className="group relative flex flex-col rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
              >
                <span className="absolute right-5 top-5 text-xs font-extrabold text-primary/30">
                  0{index + 1}
                </span>
                <div className="icon-badge icon-badge-md mb-3 group-hover:bg-primary group-hover:text-primary-foreground">
                  <step.icon />
                </div>
                <h3 className="text-base font-bold text-gray-900 md:text-base lg:text-base">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-gray-600">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FORMULARIO DE MEMBRESÍA ─── */}
      <section className="relative w-full flex flex-col justify-center overflow-hidden bg-[#f8f9fa] py-12 sm:py-14 lg:py-12">
        {/* Elementos decorativos sutiles de fondo */}
        <div className="pointer-events-none absolute -left-20 top-1/4 h-96 w-96 rounded-full bg-[#1a4a38]/5 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 top-1/2 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />

        <div className="container relative z-10 mx-auto px-6 lg:px-12 my-auto">
          {/* ═════════════════════════════════════════════════════════════
              COMPOSICIÓN DE 3 COLUMNAS:
              IZQUIERDA (Contenido ~33%) | CENTRO (Persona Grande ~33%) | DERECHA (Formulario ~33%)
             ═════════════════════════════════════════════════════════════ */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6 xl:gap-8">
            {/* 1. Bloque Izquierdo: Contenido y CTA */}
            <div
              ref={leftColRef}
              className="lg:col-span-4 flex flex-col justify-center"
            >
              {/* Badge superior */}
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#1a4a38]/15 bg-[#1a4a38]/5 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#1a4a38]">
                <span>Tu aliado en el crecimiento empresarial</span>
              </div>

              {/* Título grande y en negrita verde oscuro */}
              <h1 className="mt-4 text-2xl sm:text-3xl lg:text-3xl xl:text-4xl font-extrabold leading-tight text-[#1a4a38] lg:leading-[1.18]">
                Solicita orientación y recibe una respuesta directa
              </h1>

              {/* Párrafo descriptivo con tarjeta visual integrada */}
              <div className="mt-4 rounded-2xl border border-[#1a4a38]/15 bg-white/85 p-4 shadow-sm backdrop-blur-md transition-all duration-300 hover:bg-white/95 hover:shadow-md">
                <div className="flex items-start gap-3">
                  <div className="icon-badge icon-badge-sm">
                    <Sparkles />
                  </div>
                  <p className="text-xs sm:text-sm font-medium leading-relaxed text-[#1a4a38]/90">
                    Completa los datos principales y la web preparará un mensaje
                    profesional para continuar por WhatsApp con el asesor.
                  </p>
                </div>
              </div>

              {/* Botón primario verde oscuro con icono de WhatsApp */}
              <div className="mt-6">
                <button
                  type="button"
                  onClick={scrollToForm}
                  className="group inline-flex items-center gap-2.5 rounded-xl bg-[#1a4a38] px-6 py-3.5 text-sm font-bold text-white shadow-md transition-all duration-300 hover:bg-[#13372a] hover:shadow-lg hover:-translate-y-0.5"
                >
                  <MessageCircle className="h-4 w-4 text-[#25D366]" />
                  <span>Enviar por WhatsApp</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </div>
            </div>

            {/* 2. Bloque Central: Persona Visible y con Gran Tamaño */}
            <div
              ref={imageRef}
              className="relative z-10 flex flex-col items-center justify-end lg:col-span-4 w-full self-center lg:self-end overflow-visible pt-4 lg:pt-0"
            >
              {/* Círculo suave de fondo */}
              <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 h-[320px] w-[320px] sm:h-[380px] sm:w-[380px] lg:h-[420px] lg:w-[420px] xl:h-[480px] xl:w-[480px] rounded-full bg-gradient-to-t from-[#105340]/15 via-[#ecf2ea] to-transparent -z-10" />

              {/* Imagen de la asesora de gran presencia con degradado suave en la parte inferior */}
              <img
                src={advisorImg}
                alt="Asesora Centro Empresarial"
                style={{
                  maskImage:
                    "linear-gradient(to bottom, black 0%, black 72%, transparent 98%)",
                  WebkitMaskImage:
                    "linear-gradient(to bottom, black 0%, black 72%, transparent 87%)",
                }}
                className="relative z-10 h-[400px] sm:h-[520px] md:h-[520px] lg:h-[540px] xl:h-[600px] 2xl:h-[640px] w-auto max-w-full object-contain drop-shadow-2xl"
              />

              {/* Puesto / Rol de la asesora */}
              <div className="relative z-20 -mt-20 sm:-mt-28 lg:-mt-32 -translate-x-5 sm:-translate-x-8 mb-3 flex flex-col items-center text-center">
                <div className="inline-flex items-center gap-2.5 rounded-full border border-[#1a4a38]/25 bg-white/95 px-6 py-2.5 shadow-lg backdrop-blur-md">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#1a4a38]" />
                  <span className="text-sm sm:text-base font-extrabold text-[#1a4a38]">
                    Líder de Gestión Empresarial y TI
                  </span>
                </div>
              </div>
            </div>

            {/* 3. Bloque Derecho: Formulario a la Derecha */}
            <div ref={formCardRef} className="lg:col-span-4 z-20">
              <div className="relative rounded-2xl border border-gray-200/80 bg-white p-5 sm:p-6 lg:p-5 xl:p-6 shadow-xl">
                {/* Cabecera del formulario */}
                <div className="mb-4 flex items-center gap-3 border-b border-gray-100 pb-3">
                  <div className="icon-badge icon-badge-md">
                    <MessageCircle />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold text-gray-900">
                      Solicitud de membresía
                    </h2>
                  </div>
                </div>

                {/* Formulario */}
                <form onSubmit={handleSubmit} className="space-y-3">
                  {/* Nombre y apellidos / razón social * (full width) */}
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-xs font-semibold text-gray-700 mb-1"
                    >
                      Nombre y apellidos / razón social{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Ej. Juan Pérez / Empresa SAC"
                      className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-sm text-gray-800 transition-colors placeholder:text-gray-400 focus:border-[#1a4a38] focus:outline-none focus:ring-2 focus:ring-[#1a4a38]/20"
                    />
                  </div>

                  {/* Grid 2 Columnas: Teléfono y Correo */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                    <div>
                      <label
                        htmlFor="phone"
                        className="block text-xs font-semibold text-gray-700 mb-1"
                      >
                        Teléfono o WhatsApp{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+51 999 999 999"
                        className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-sm text-gray-800 transition-colors placeholder:text-gray-400 focus:border-[#1a4a38] focus:outline-none focus:ring-2 focus:ring-[#1a4a38]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-xs font-semibold text-gray-700 mb-1"
                      >
                        Correo electrónico{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="tu@email.com"
                        className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-sm text-gray-800 transition-colors placeholder:text-gray-400 focus:border-[#1a4a38] focus:outline-none focus:ring-2 focus:ring-[#1a4a38]/20"
                      />
                    </div>
                  </div>

                  {/* Grid 2 Columnas: Tipo de interesado y Membresía de interés */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                    <div>
                      <label
                        htmlFor="profileType"
                        className="block text-xs font-semibold text-gray-700 mb-1"
                      >
                        Tipo de interesado{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="profileType"
                        name="profileType"
                        value={formData.profileType}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 transition-colors focus:border-[#1a4a38] focus:outline-none focus:ring-2 focus:ring-[#1a4a38]/20"
                      >
                        <option value="">Seleccionar</option>
                        <option value="Estudiante">Estudiante</option>
                        <option value="Profesional">Profesional</option>
                        <option value="Institución Pública">Institución Pública</option>
                        <option value="Empresa Privada">Empresa Privada</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="serviceInterest"
                        className="block text-xs font-semibold text-gray-700 mb-1"
                      >
                        Membresía de interés{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="serviceInterest"
                        name="serviceInterest"
                        value={formData.serviceInterest}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 transition-colors focus:border-[#1a4a38] focus:outline-none focus:ring-2 focus:ring-[#1a4a38]/20"
                      >
                        <option value="">Seleccionar</option>
                        <option value="Membresía Estudiante">
                          Membresía Estudiante
                        </option>
                        <option value="Membresía Profesional">
                          Membresía Profesional
                        </option>
                        <option value="Membresía Empresarial">
                          Membresía Empresarial
                        </option>
                        <option value="Asesoría de Tesis">
                          Asesoría de Tesis
                        </option>
                        <option value="Cursos de Capacitación">
                          Cursos de Capacitación
                        </option>
                        <option value="Soluciones Empresariales">
                          Soluciones Empresariales
                        </option>
                      </select>
                    </div>
                  </div>

                  {/* Mensaje o consulta adicional */}
                  <div>
                    <label
                      htmlFor="message"
                      className="block text-xs font-semibold text-gray-700 mb-1"
                    >
                      Mensaje o consulta adicional
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={2}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Cuéntanos qué necesitas o qué beneficio te interesa..."
                      className="w-full resize-none rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-sm text-gray-800 transition-colors placeholder:text-gray-400 focus:border-[#1a4a38] focus:outline-none focus:ring-2 focus:ring-[#1a4a38]/20"
                    />
                  </div>

                  {/* Botón de envío ancho completo en verde oscuro corporativo */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1a4a38] px-6 py-3 text-sm font-bold text-white shadow-md transition-all duration-300 hover:bg-[#13372a] hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-75 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-white" />
                        <span>Registrando solicitud...</span>
                      </>
                    ) : (
                      <>
                        <MessageCircle className="h-4 w-4 text-[#25D366]" />
                        <span>Enviar por WhatsApp</span>
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </>
                    )}
                  </button>

                  {formSubmitted && (
                    <div className="flex items-center justify-center gap-1.5 text-center text-xs font-semibold text-emerald-600">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span>
                        {submitStatus === "success"
                          ? "Solicitud registrada en el sistema y abriendo WhatsApp..."
                          : "Abriendo conversación directa en WhatsApp..."}
                      </span>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── PLANES DE MEMBRESÍA (Mobile-First) ─── */}
      <section
        id="planes-membresia"
        className="relative overflow-hidden bg-gradient-to-b from-[#e6f0ea] via-[#edf4ef] to-[#e3eee7] py-14 sm:py-16 md:py-20"
      >
        <div className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(hsl(var(--primary)/0.18)_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-accent to-primary" />
        <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-accent/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />

        <div className="container relative mx-auto px-4 sm:px-6 lg:px-12">
          <ScrollReveal className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary-foreground">
                <Crown className="h-3.5 w-3.5 shrink-0 text-accent" />
                <span>Planes e inscripción anual</span>
              </p>
              <h2 className="text-2xl font-extrabold leading-tight text-corporate sm:text-3xl md:text-5xl">
                Beneficios por tipo de asociado
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-foreground/70 sm:text-base sm:leading-7">
              Cada plan responde a una necesidad distinta: apoyo académico,
              desarrollo profesional o crecimiento empresarial.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 gap-x-6 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan, index) => (
              <ScrollReveal key={plan.name} delay={index * 0.08}>
                <div
                  className={`group relative mt-20 flex min-h-[500px] flex-col justify-between overflow-visible rounded-2xl border bg-white py-5 pl-[42%] pr-4 shadow-md transition-all duration-300 ease-out hover:shadow-[0_20px_60px_-12px_rgba(0,0,0,0.25)] sm:mt-24 sm:min-h-[520px] sm:py-6 sm:pl-[45%] sm:pr-5 ${
                    plan.featured
                      ? "border-accent ring-2 ring-accent/40"
                      : "border-border"
                  }`}
                >
                  <div
                    className={`absolute left-0 right-0 top-0 h-1.5 rounded-t-2xl ${plan.accentColor}`}
                  />

                  <div className="pointer-events-none absolute bottom-0 left-0 z-10 h-[115%] w-[41%] overflow-hidden rounded-bl-2xl sm:h-[120%] sm:w-[44%]">
                    <div
                      className={`absolute left-1/2 top-[44%] h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr ${plan.haloGradient} opacity-70 blur-xl sm:h-44 sm:w-44`}
                    />
                    <div
                      className={`absolute left-1/2 top-[44%] h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed ${plan.ringBorder} opacity-60 sm:h-40 sm:w-40`}
                    />
                    <div
                      className={`absolute left-1/2 top-[44%] h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border ${plan.ringBorder} opacity-40 sm:h-28 sm:w-28`}
                    />

                    <img
                      src={plan.imgDefault}
                      alt={plan.name}
                      loading="lazy"
                      decoding="async"
                      className="absolute bottom-0 left-1/2 h-full w-[130%] -translate-x-1/2 object-cover object-top transition-opacity duration-300 group-hover:opacity-0"
                    />
                    <img
                      src={plan.imgHover}
                      alt={`${plan.name} — acción`}
                      loading="lazy"
                      decoding="async"
                      className="absolute bottom-0 left-1/2 h-full w-[130%] -translate-x-1/2 object-cover object-top opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                  </div>

                  {plan.badgeLabel && (
                    <span className="mb-2 w-fit rounded-full bg-accent/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-accent sm:text-[11px]">
                      {plan.badgeLabel}
                    </span>
                  )}

                  <h3 className="text-xl font-extrabold text-corporate sm:text-2xl lg:text-3xl">
                    {plan.name}
                  </h3>
                  <div className="mt-2 flex w-fit items-end gap-1 rounded-xl bg-primary/[0.07] px-2.5 py-1.5 ring-1 ring-inset ring-primary/15 sm:px-3">
                    <span className="text-2xl font-extrabold text-corporate sm:text-3xl lg:text-4xl">
                      {plan.price}
                    </span>
                    <span className="pb-0.5 text-xs text-muted-foreground">
                      /{plan.period}
                    </span>
                  </div>

                  <PlanEnfoque text={plan.audience} />

                  <hr className="my-2.5 border-border" />

                  <ul className="flex-1 space-y-2">
                    {plan.benefits.map((b) => (
                      <li
                        key={b}
                        className="flex gap-2 text-xs leading-snug text-muted-foreground sm:text-sm"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    type="button"
                    variant={plan.featured ? "accent" : "corporate"}
                    onClick={() => handleSelectPlan(plan.name)}
                    className="mt-5 min-h-[44px] w-full text-xs sm:text-sm"
                  >
                    <span>Solicitar inscripción</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Button>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── BENEFICIOS DE ASOCIARTE ─── */}
      <section className="bg-muted/30 py-14 md:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <ScrollReveal className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-primary">
                Beneficios de asociarte
              </p>
              <h2 className="max-w-3xl text-2xl font-extrabold leading-tight text-corporate sm:text-3xl md:text-5xl">
                Impulsa tu crecimiento con una red activa
              </h2>
            </div>
            <Button
              type="button"
              variant="corporate"
              onClick={scrollToForm}
              className="min-h-[44px] w-full sm:w-auto"
            >
              <span>Quiero asociarme</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Button>
          </ScrollReveal>

          <ScrollReveal className="grid grid-cols-1 overflow-hidden rounded-2xl border border-border bg-background shadow-elevated lg:grid-cols-[1.08fr_0.92fr]">
            <div className="relative min-h-[280px] sm:min-h-[430px]">
              <img
                src={consultingBenefitsImage}
                alt="Asesoría empresarial"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-foreground/12" />
            </div>

            <div className="flex flex-col justify-center p-5 sm:p-6 md:p-10">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">
                Valor para asociados
              </p>
              <h3 className="mt-3 text-2xl font-extrabold leading-tight text-corporate sm:text-3xl md:text-4xl">
                Formación, eventos y aliados para avanzar con respaldo
              </h3>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-8">
                {valueHighlights.map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 rounded-xl border border-border bg-background p-4 shadow-sm sm:items-center"
                  >
                    <div className="icon-badge icon-badge-md icon-badge-solid shrink-0">
                      <item.icon aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-base font-extrabold text-corporate">
                        {item.title}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        {item.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                type="button"
                variant="accent"
                size="lg"
                onClick={scrollToForm}
                className="mt-8 min-h-[44px] w-full sm:w-fit"
              >
                <span>Hablar con un asesor</span>
                <ArrowRight className="h-5 w-5 shrink-0" />
              </Button>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ─── UBICACIÓN Y CANALES DE CONTACTO ─── */}
      <section className="relative w-full border-t border-gray-200/80 bg-white py-14 md:py-20">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="mb-8">
            <span className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
              Visítanos o escríbenos
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-[#1a4a38] sm:text-3xl md:text-4xl">
              Ubicación y canales oficiales
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {/* Columna izquierda: canales apilados en 1 columna */}
            <div className="flex flex-col gap-4">
              <a
                href={`https://wa.me/${contactInfo.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <div className="icon-badge icon-badge-lg">
                  <MessageCircle />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    WhatsApp
                  </p>
                  <p className="text-base font-bold text-gray-900">
                    {contactInfo.phone}
                  </p>
                </div>
                <ArrowRight className="ml-auto h-4 w-4 text-primary transition-transform group-hover:translate-x-1" />
              </a>

              <a
                href={`mailto:${contactInfo.email}`}
                className="group flex items-center gap-4 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <div className="icon-badge icon-badge-lg">
                  <Mail />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    Correo electrónico
                  </p>
                  <p className="break-all text-sm font-bold text-gray-900 sm:text-base">
                    {contactInfo.email}
                  </p>
                </div>
              </a>

              <div className="relative flex-1 overflow-hidden rounded-2xl bg-[#1a4a38] p-5 text-white shadow-lg">
                <div className="pointer-events-none absolute -bottom-10 -right-6 select-none font-sans text-[150px] font-extrabold leading-none text-white/[0.08]">
                  e
                </div>
                <div className="relative z-10 space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="icon-badge icon-badge-inverse icon-badge-lg">
                      <MapPin />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-accent">
                        Oficina y Atención Presencial
                      </p>
                      <p className="text-sm font-semibold leading-relaxed text-white/90">
                        {contactInfo.address}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="icon-badge icon-badge-inverse icon-badge-lg">
                      <Clock />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-accent">
                        Horario de Atención
                      </p>
                      <p className="text-sm font-semibold leading-relaxed text-white/90">
                        Lunes a Sábado • Previa coordinación y diagnóstico
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <a
                      href={contactInfo.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-accent-foreground transition-all hover:brightness-110"
                    >
                      <span>Cómo llegar</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={scrollToForm}
                      className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-accent-foreground transition-all hover:brightness-110"
                    >
                      <span>Formulario de contacto</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Columna derecha: mapa grande */}
            <div className="relative min-h-[360px] overflow-hidden rounded-2xl border border-gray-200/80 bg-gray-100 shadow-md sm:min-h-[420px] lg:col-span-2 lg:min-h-[480px]">
              <iframe
                title="Ubicación Centro Empresarial - Calle Castrovirreyna 323, Ica"
                src={contactInfo.mapEmbedUrl}
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
