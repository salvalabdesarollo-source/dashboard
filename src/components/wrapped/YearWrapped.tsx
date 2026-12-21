"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiRequest } from "@/lib/api";
import type { AuthUser } from "@/lib/auth";
import {
  DentalLottie,
  type DentalLottieName,
} from "@/components/wrapped/DentalLottie";

const WRAPPED_YEAR = 2026;
const NEXT_YEAR = 2027;
const CAMPAIGN_TZ = "America/Chihuahua";
const CAMPAIGN_START = "2026-12-21";
const CAMPAIGN_END = "2026-12-31";

type WrappedRanking = {
  position: number | null;
  totalPeople: number;
  total: number;
  teamTotal: number;
  sharePercent: number;
  topPercent: number | null;
  topLabel: string | null;
};

type ScannerWrapped = {
  year: number;
  kind: "scanner";
  username: string;
  memberSince: string;
  daysWithCompany: number;
  assignedScans: number;
  completedScans: number;
  daysWorked: number;
  hoursWorked: number;
  minutesPerScan: number;
  clinicsVisited: number;
  doctorsServed: number;
  streakDays: number;
  averagePerDay: number;
  busiestMonth: { month: number; completedScans: number } | null;
  busiestWeekday: { weekday: number; completedScans: number } | null;
  topClinic: { name: string; completedScans: number } | null;
  ranking: WrappedRanking;
};

type AdminWrapped = {
  year: number;
  kind: "admin";
  username: string;
  memberSince: string;
  daysWithCompany: number;
  createdScans: number;
  completedScans: number;
  cancelledScans: number;
  daysActive: number;
  clinicsServed: number;
  doctorsServed: number;
  doctorsAdded: number;
  clinicsAdded: number;
  usersAdded: number;
  scannersAdded: number;
  adminsAdded: number;
  completionRate: number;
  assignedCompletedScans: number;
  assignedHoursWorked: number;
  streakDays: number;
  averagePerDay: number;
  busiestMonth: { month: number; createdScans: number } | null;
  busiestWeekday: { weekday: number; createdScans: number } | null;
  topClinic: { name: string; createdScans: number } | null;
  ranking: WrappedRanking;
};

type YearWrappedData = ScannerWrapped | AdminWrapped;

type SlideKind = "intro" | "number" | "hours" | "rank" | "share" | "finale";

type Slide = {
  id: string;
  kind: SlideKind;
  kicker: string;
  title: string;
  highlight?: string;
  highlightNumber?: number;
  highlightDecimals?: number;
  body: string;
  gradient: string;
  badge?: string;
  percent?: number;
};

type YearWrappedContextValue = {
  openWrapped: () => void;
  available: boolean;
};

const YearWrappedContext = createContext<YearWrappedContextValue | null>(null);

const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const WEEKDAYS = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
];

const SCANNER_GRADIENTS = [
  "from-emerald-500 via-teal-600 to-cyan-800",
  "from-cyan-500 via-sky-600 to-indigo-800",
  "from-teal-400 via-emerald-600 to-slate-900",
  "from-sky-500 via-cyan-600 to-teal-900",
  "from-lime-400 via-emerald-600 to-cyan-900",
  "from-indigo-500 via-sky-600 to-emerald-800",
  "from-fuchsia-500 via-violet-600 to-indigo-900",
  "from-amber-400 via-orange-500 to-rose-700",
];

const ADMIN_GRADIENTS = [
  "from-violet-500 via-indigo-600 to-slate-900",
  "from-sky-500 via-indigo-600 to-violet-900",
  "from-fuchsia-500 via-purple-600 to-indigo-900",
  "from-blue-500 via-indigo-700 to-slate-950",
  "from-amber-400 via-orange-500 to-rose-800",
  "from-cyan-400 via-blue-600 to-indigo-900",
  "from-rose-400 via-fuchsia-600 to-violet-900",
  "from-yellow-300 via-amber-500 to-orange-700",
];

const seenKey = (userId: number) =>
  `salvalab.wrapped.${WRAPPED_YEAR}.seen.${userId}`;

const SLIDE_LOTTIE: Record<string, DentalLottieName> = {
  intro: "fairy",
  since: "mirror",
  scans: "chair",
  created: "chair",
  hours: "dentist",
  days: "germs",
  "doctors-added": "dentist",
  "clinics-added": "chair",
  "users-added": "germs",
  completed: "crown",
  share: "dentist",
  rank: "fairy",
  weekday: "mirror",
  finale: "fairy",
  loading: "mirror",
};

const USER_LOTTIES: DentalLottieName[] = [
  "fairy",
  "mirror",
  "chair",
  "dentist",
  "germs",
  "crown",
];

function WrappedCenterAnimations({
  slideId,
  compact = false,
}: {
  slideId: string;
  compact?: boolean;
}) {
  const startIndex = Math.max(
    0,
    USER_LOTTIES.indexOf(SLIDE_LOTTIE[slideId] ?? "fairy"),
  );
  const [tick, setTick] = useState(0);

  useEffect(() => {
    setTick(0);
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion) return;
    const timer = window.setInterval(() => {
      setTick((value) => value + 1);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [slideId]);

  const featured = USER_LOTTIES[(startIndex + tick) % USER_LOTTIES.length];

  return (
    <div className="mb-1 flex w-full shrink-0 flex-col items-center">
      <DentalLottie
        key={featured}
        name={featured}
        className={
          compact
            ? "wrapped-lottie-bob h-20 w-20 sm:h-24 sm:w-24"
            : "wrapped-lottie-bob h-24 w-24 sm:h-28 sm:w-28"
        }
      />
      <div className="mt-1 flex max-w-full items-center justify-center gap-0.5 px-1 sm:gap-1">
        {USER_LOTTIES.map((name) => (
          <DentalLottie
            key={name}
            name={name}
            className={`h-8 w-8 sm:h-9 sm:w-9 ${
              name === featured ? "opacity-100" : "opacity-80"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function getWrappedCampaignDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CAMPAIGN_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value ?? "";
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  const day = parts.find((part) => part.type === "day")?.value ?? "";
  return `${year}-${month}-${day}`;
}

export function isWrappedCampaignActive(date = new Date()) {
  const ymd = getWrappedCampaignDate(date);
  return ymd >= CAMPAIGN_START && ymd <= CAMPAIGN_END;
}

const formatLongDate = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "el inicio";
  return date.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatHours = (hours: number) => {
  if (hours <= 0) return "0 horas";
  if (hours < 1) return `${Math.round(hours * 60)} minutos`;
  const whole = Math.floor(hours);
  const minutes = Math.round((hours - whole) * 60);
  if (minutes === 0) return `${whole} ${whole === 1 ? "hora" : "horas"}`;
  return `${whole} h ${minutes} min`;
};

const monthName = (month?: number) => {
  if (!month || month < 1 || month > 12) return null;
  return MONTHS[month - 1];
};

const weekdayName = (weekday?: number) => {
  if (weekday === undefined || weekday < 0 || weekday > 6) return null;
  return WEEKDAYS[weekday];
};

const fallbackTopLabel = (ranking: WrappedRanking) => {
  if (ranking.topLabel) return ranking.topLabel;
  if (!ranking.position) return null;
  if (ranking.position <= 1) return "Top 1";
  if (ranking.position <= 3) return "Top 3";
  if (ranking.position <= 5) return "Top 5";
  if (ranking.position <= 10) return "Top 10";
  const topPercent = Math.max(
    1,
    Math.ceil((ranking.position / Math.max(ranking.totalPeople, 1)) * 100),
  );
  return `Top ${topPercent}%`;
};

function useCountUp(target: number, active: boolean, duration = 1200) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) {
      setValue(0);
      return;
    }

    if (target <= 0) {
      setValue(0);
      return;
    }

    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, duration, target]);

  return value;
}

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 48 }, (_, index) => ({
        id: index,
        left: `${(index * 17) % 100}%`,
        delay: `${(index % 12) * 0.12}s`,
        duration: `${2.8 + (index % 5) * 0.35}s`,
        color: ["#fde68a", "#67e8f9", "#f9a8d4", "#c4b5fd", "#86efac", "#fdba74"][
          index % 6
        ],
        size: 6 + (index % 5) * 2,
        rotate: (index * 37) % 360,
      })),
    [],
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="wrapped-confetti-piece absolute top-0 rounded-sm"
          style={{
            left: piece.left,
            width: piece.size,
            height: piece.size * 1.6,
            background: piece.color,
            animationDelay: piece.delay,
            animationDuration: piece.duration,
            transform: `rotate(${piece.rotate}deg)`,
          }}
        />
      ))}
    </div>
  );
}

function Sparkles() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 10 }, (_, index) => (
        <span
          key={index}
          className="wrapped-sparkle absolute h-1.5 w-1.5 rounded-full bg-white"
          style={{
            left: `${8 + ((index * 19) % 84)}%`,
            top: `${12 + ((index * 13) % 70)}%`,
            animationDelay: `${index * 0.18}s`,
          }}
        />
      ))}
    </div>
  );
}

function AnimatedNumber({
  value,
  active,
  decimals = 0,
}: {
  value: number;
  active: boolean;
  decimals?: number;
}) {
  const current = useCountUp(value, active);
  const formatted =
    decimals > 0 ? current.toFixed(decimals) : Math.round(current).toString();
  return <span>{formatted}</span>;
}

function HoursRing({ hours, active }: { hours: number; active: boolean }) {
  const current = useCountUp(hours, active, 1400);
  const progress = Math.min(1, hours <= 0 ? 0 : current / Math.max(hours, 1));
  const circumference = 283;
  const offset = circumference - progress * circumference;

  return (
    <div className="relative mx-auto mt-2 h-28 w-28 sm:h-32 sm:w-32">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="8"
        />
        <circle
          className="wrapped-ring"
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="white"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="wrapped-float text-3xl font-black">
          {Number.isInteger(hours) ? Math.round(current) : current.toFixed(1)}
        </p>
        <p className="text-xs uppercase tracking-[0.2em] text-white/75">horas</p>
      </div>
    </div>
  );
}

function ShareBar({ percent }: { percent: number }) {
  const width = Math.max(4, Math.min(100, percent));
  return (
    <div className="mx-auto mt-3 w-full max-w-[14rem]">
      <div className="h-3 overflow-hidden rounded-full bg-white/20">
        <div
          className="wrapped-bar-fill h-full rounded-full bg-white"
          style={{ width: `${width}%` }}
        />
      </div>
      <p className="mt-2 text-xs uppercase tracking-[0.18em] text-white/70">
        Tu parte del equipo
      </p>
    </div>
  );
}

function buildScannerSlides(data: ScannerWrapped): Slide[] {
  const since = formatLongDate(data.memberSince);
  const weekday = weekdayName(data.busiestWeekday?.weekday);
  const topLabel = fallbackTopLabel(data.ranking);
  const sharePercent = data.ranking.sharePercent ?? 0;
  const teamTotal = data.ranking.teamTotal ?? 0;
  const slides: Slide[] = [
    {
      id: "intro",
      kind: "intro",
      kicker: `Resumen ${data.year}`,
      title: `Hola, ${data.username}`,
      highlight: "Tu año en SalvaLab",
      body: "Este año dejaste huella. Gracias por cada visita, cada sonrisa y cada escaneo.",
      gradient: SCANNER_GRADIENTS[0],
    },
    {
      id: "since",
      kind: "intro",
      kicker: "Desde el primer día",
      title: "Trabajas con nosotros desde",
      highlight: since,
      body:
        data.daysWithCompany > 0
          ? `Gracias por ${data.daysWithCompany} días de compromiso. Tu historia en SalvaLab sigue creciendo.`
          : "Bienvenido a esta historia. Lo mejor todavía está por escribirse.",
      gradient: SCANNER_GRADIENTS[1],
    },
    {
      id: "scans",
      kind: "number",
      kicker: "Tu marca personal",
      title: "Escaneos completados",
      highlightNumber: data.completedScans,
      body: dentalHelpMessage(data.completedScans),
      gradient: SCANNER_GRADIENTS[3],
    },
    {
      id: "hours",
      kind: "hours",
      kicker: "Tiempo en clínica",
      title: "Horas de trabajo",
      highlightNumber: data.hoursWorked,
      highlightDecimals: Number.isInteger(data.hoursWorked) ? 0 : 1,
      body:
        data.hoursWorked > 0
          ? "Cada hora en clínica hizo más fácil el trabajo de doctores y pacientes. Gracias por tu dedicación."
          : "Gracias por estar. El próximo año viene con más horas y más logros.",
      gradient: SCANNER_GRADIENTS[4],
    },
    {
      id: "days",
      kind: "number",
      kicker: "Constancia",
      title: "Días trabajados",
      highlightNumber: data.daysWorked,
      body:
        data.streakDays > 1
          ? `Tu racha de ${data.streakDays} días seguidos habla de constancia. Sigue así.`
          : "Cada día que estuviste sumó. Gracias por tu constancia.",
      gradient: SCANNER_GRADIENTS[2],
    },
  ];

  if (sharePercent > 0) {
    slides.push({
      id: "share",
      kind: "share",
      kicker: "Tu peso en el equipo",
      title: "Porcentaje de escaneos",
      highlightNumber: sharePercent,
      highlightDecimals: 1,
      percent: sharePercent,
      body: `Hiciste ${data.completedScans} de ${teamTotal || data.completedScans} escaneos del equipo. Cada uno ayudó a cuidar una sonrisa.`,
      gradient: SCANNER_GRADIENTS[5],
    });
  }

  if (topLabel) {
    slides.push({
      id: "rank",
      kind: "rank",
      kicker: "Entre el equipo",
      title: `Estás en el ${topLabel}`,
      highlight: topLabel,
      badge: topLabel,
      body: `Puesto #${data.ranking.position} de ${data.ranking.totalPeople}. Qué orgullo tenerte en el equipo.`,
      gradient: SCANNER_GRADIENTS[6],
    });
  }

  if (weekday && data.busiestWeekday) {
    slides.push({
      id: "weekday",
      kind: "number",
      kicker: "Tu día favorito",
      title: weekday.charAt(0).toUpperCase() + weekday.slice(1),
      highlightNumber: data.busiestWeekday.completedScans,
      body: "Ese día brillaste más. Gracias por darle ritmo a la semana.",
      gradient: SCANNER_GRADIENTS[5],
    });
  }

  slides.push({
    id: "finale",
    kind: "finale",
    kicker: `Cierre ${data.year}`,
    title: `Feliz ${NEXT_YEAR}`,
    highlight: "Gracias por este año",
    body: `${dentalHelpMessage(data.completedScans)} El ${NEXT_YEAR} empieza contigo.`,
    gradient: SCANNER_GRADIENTS[7],
  });

  return slides;
}

function buildAdminSlides(data: AdminWrapped): Slide[] {
  const since = formatLongDate(data.memberSince);
  const weekday = weekdayName(data.busiestWeekday?.weekday);
  const topLabel = fallbackTopLabel(data.ranking);
  const sharePercent = data.ranking.sharePercent ?? 0;
  const teamTotal = data.ranking.teamTotal ?? 0;
  const slides: Slide[] = [
    {
      id: "intro",
      kind: "intro",
      kicker: `Resumen ${data.year}`,
      title: `Hola, ${data.username}`,
      highlight: "Tu año coordinando SalvaLab",
      body: "Gracias por coordinar, acompañar y hacer que todo el laboratorio avance.",
      gradient: ADMIN_GRADIENTS[0],
    },
    {
      id: "since",
      kind: "intro",
      kicker: "Desde el primer día",
      title: "Formas parte del equipo desde",
      highlight: since,
      body:
        data.daysWithCompany > 0
          ? `Gracias por ${data.daysWithCompany} días impulsando la agenda. Tu liderazgo se nota.`
          : "Este es el comienzo de tu historia en SalvaLab. Qué gusto tenerte aquí.",
      gradient: ADMIN_GRADIENTS[1],
    },
    {
      id: "created",
      kind: "number",
      kicker: "Agenda en movimiento",
      title: "Escaneos que creaste",
      highlightNumber: data.createdScans,
      body: dentalHelpMessage(data.createdScans),
      gradient: ADMIN_GRADIENTS[2],
    },
    {
      id: "doctors-added",
      kind: "number",
      kicker: "Catálogo del laboratorio",
      title: "Doctores que agregaste",
      highlightNumber: data.doctorsAdded ?? 0,
      body:
        (data.doctorsAdded ?? 0) > 0
          ? "Cada doctor nuevo amplió la red. Gracias por hacer crecer el laboratorio."
          : "Gracias por estar. El próximo año traerá nuevas altas y más equipo.",
      gradient: ADMIN_GRADIENTS[6],
    },
    {
      id: "clinics-added",
      kind: "number",
      kicker: "Nuevas sedes",
      title: "Clínicas que agregaste",
      highlightNumber: data.clinicsAdded ?? 0,
      body:
        (data.clinicsAdded ?? 0) > 0
          ? "Esas clínicas ya forman parte de SalvaLab. Gracias por abrir más puertas."
          : "Gracias por cuidar la agenda. El próximo año puede sumar nuevas sedes.",
      gradient: ADMIN_GRADIENTS[1],
    },
    {
      id: "users-added",
      kind: "number",
      kicker: "Equipo que armaste",
      title: "Usuarios que agregaste",
      highlightNumber: data.usersAdded ?? 0,
      body: buildUsersAddedBody(data),
      gradient: ADMIN_GRADIENTS[5],
    },
    data.assignedCompletedScans > 0
      ? {
          id: "hours",
          kind: "hours",
          kicker: "También en campo",
          title: "Horas escaneando",
          highlightNumber: data.assignedHoursWorked,
          highlightDecimals: Number.isInteger(data.assignedHoursWorked) ? 0 : 1,
          body:
            data.assignedHoursWorked > 0
              ? "También estuviste en campo. Gracias por esas horas de apoyo y dedicación."
              : "Gracias por estar. Cada hora en clínica suma al equipo.",
          gradient: ADMIN_GRADIENTS[4],
        }
      : {
          id: "days",
          kind: "number",
          kicker: "Ritmo del año",
          title: "Días activos",
          highlightNumber: data.daysActive,
          body:
            data.streakDays > 1
              ? `Tu racha de ${data.streakDays} días seguidos habla de constancia. Gracias por ese ritmo.`
              : "Cada día activo movió la agenda. Gracias por tu constancia.",
          gradient: ADMIN_GRADIENTS[4],
        },
    {
      id: "completed",
      kind: "number",
      kicker: "Resultado del equipo",
      title: "Citas completadas",
      highlightNumber: data.completedScans,
      body: dentalHelpMessage(data.completedScans),
      gradient: ADMIN_GRADIENTS[3],
    },
  ];

  if (sharePercent > 0) {
    slides.push({
      id: "share",
      kind: "share",
      kicker: "Tu peso en la agenda",
      title: "Porcentaje de citas",
      highlightNumber: sharePercent,
      highlightDecimals: 1,
      percent: sharePercent,
      body: `Creaste ${data.createdScans} de ${teamTotal || data.createdScans} citas del equipo. Cada una ayudó a cuidar una sonrisa.`,
      gradient: ADMIN_GRADIENTS[5],
    });
  }

  if (topLabel) {
    slides.push({
      id: "rank",
      kind: "rank",
      kicker: "Entre administradores",
      title: `Estás en el ${topLabel}`,
      highlight: topLabel,
      badge: topLabel,
      body: `Puesto #${data.ranking.position} de ${data.ranking.totalPeople}. Qué orgullo tenerte coordinando el equipo.`,
      gradient: ADMIN_GRADIENTS[6],
    });
  }

  if (weekday && data.busiestWeekday) {
    slides.push({
      id: "weekday",
      kind: "number",
      kicker: "Tu día más activo",
      title: weekday.charAt(0).toUpperCase() + weekday.slice(1),
      highlightNumber: data.busiestWeekday.createdScans,
      body: "Ese día la agenda brilló más. Gracias por darle ritmo a la semana.",
      gradient: ADMIN_GRADIENTS[5],
    });
  }

  slides.push({
    id: "finale",
    kind: "finale",
    kicker: `Cierre ${data.year}`,
    title: `Feliz ${NEXT_YEAR}`,
    highlight: "Gracias por este año",
    body: `${dentalHelpMessage(data.completedScans || data.createdScans)} El ${NEXT_YEAR} empieza con tu agenda.`,
    gradient: ADMIN_GRADIENTS[7],
  });

  return slides;
}

function dentalHelpMessage(count: number) {
  if (count <= 0) {
    return "Cada cita puede cuidar una sonrisa. Gracias por estar para la salud dental de más personas.";
  }
  if (count === 1) {
    return "Has ayudado a 1 persona con su salud dental. Gracias por cuidar esa sonrisa.";
  }
  return `Has ayudado a ${count} personas con su salud dental. Gracias por cuidar tantas sonrisas.`;
}

function buildUsersAddedBody(data: AdminWrapped) {
  const scannersAdded = data.scannersAdded ?? 0;
  const adminsAdded = data.adminsAdded ?? 0;
  if ((data.usersAdded ?? 0) <= 0) {
    return "Gracias por cuidar al equipo. El próximo año puede sumar más personas.";
  }

  const parts: string[] = [];
  if (scannersAdded > 0) {
    parts.push(
      `${scannersAdded} ${scannersAdded === 1 ? "escaneador" : "escaneadores"}`,
    );
  }
  if (adminsAdded > 0) {
    parts.push(`${adminsAdded} ${adminsAdded === 1 ? "admin" : "admins"}`);
  }

  if (parts.length === 0) {
    return "Personas nuevas se sumaron gracias a ti. Gracias por hacer crecer el equipo.";
  }

  return `Entre ellos: ${parts.join(" y ")}. Gracias por darles la bienvenida.`;
}

export function YearWrappedButton({
  compact = false,
}: {
  compact?: boolean;
}) {
  const context = useContext(YearWrappedContext);
  if (!context?.available) return null;

  return (
    <button
      type="button"
      onClick={() => context.openWrapped()}
      className={`wrapped-shimmer w-full rounded-lg bg-gradient-to-r from-amber-400 via-fuchsia-500 to-sky-500 font-semibold text-white shadow-md shadow-fuchsia-200/60 transition hover:brightness-110 ${
        compact ? "px-3 py-2 text-xs" : "py-2 text-sm"
      }`}
    >
      Resumen {WRAPPED_YEAR}
    </button>
  );
}

export function YearWrappedProvider({
  user,
  children,
}: {
  user: AuthUser | null;
  children: React.ReactNode;
}) {
  const [available, setAvailable] = useState(false);
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<YearWrappedData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [index, setIndex] = useState(0);

  const slides = useMemo(() => {
    if (!data) return [];
    return data.kind === "scanner"
      ? buildScannerSlides(data)
      : buildAdminSlides(data);
  }, [data]);

  const current = slides[index];
  const isLast = slides.length > 0 && index === slides.length - 1;

  const markSeen = useCallback(() => {
    if (!user) return;
    window.localStorage.setItem(seenKey(user.id), "1");
  }, [user]);

  const close = useCallback(() => {
    markSeen();
    setOpen(false);
    setIndex(0);
  }, [markSeen]);

  const loadWrapped = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = await apiRequest<YearWrappedData>(
        `/scans/wrapped?year=${WRAPPED_YEAR}`,
      );
      setData(payload);
      return payload;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo cargar el resumen",
      );
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const openWrapped = useCallback(async () => {
    if (!isWrappedCampaignActive()) return;
    setIndex(0);
    setOpen(true);
    markSeen();
    if (!data) {
      await loadWrapped();
    }
  }, [data, loadWrapped, markSeen]);

  useEffect(() => {
    setAvailable(isWrappedCampaignActive());
    const timer = window.setInterval(() => {
      setAvailable(isWrappedCampaignActive());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setData(null);
    setError(null);
    setIndex(0);
    setOpen(false);
  }, [user?.id]);

  useEffect(() => {
    if (!user || !available) return;
    const alreadySeen = window.localStorage.getItem(seenKey(user.id));
    if (alreadySeen) return;

    let cancelled = false;
    void (async () => {
      const payload = await loadWrapped();
      if (!cancelled && payload) {
        setOpen(true);
        markSeen();
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [available, loadWrapped, markSeen, user]);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight" || event.key === " ") {
        event.preventDefault();
        setIndex((currentIndex) =>
          Math.min(currentIndex + 1, Math.max(slides.length - 1, 0)),
        );
      }
      if (event.key === "ArrowLeft") {
        setIndex((currentIndex) => Math.max(currentIndex - 1, 0));
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, open, slides.length]);

  const goNext = () => {
    if (isLast) {
      close();
      return;
    }
    setIndex((currentIndex) => currentIndex + 1);
  };

  const goPrev = () => {
    setIndex((currentIndex) => Math.max(currentIndex - 1, 0));
  };

  const contextValue = useMemo(
    () => ({ openWrapped, available }),
    [available, openWrapped],
  );

  return (
    <YearWrappedContext.Provider value={contextValue}>
      {children}
      {open && available && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md sm:p-6">
          <div
            className={`wrapped-slide-in relative flex h-[min(92dvh,720px)] w-full max-w-md flex-col overflow-hidden rounded-[2rem] bg-gradient-to-br text-white shadow-2xl ${
              current?.gradient ?? "from-slate-800 to-slate-950"
            }`}
          >
            <div className="wrapped-orb-a pointer-events-none absolute -left-10 top-16 h-40 w-40 rounded-full bg-white/20 blur-2xl" />
            <div className="wrapped-orb-b pointer-events-none absolute -right-8 bottom-24 h-48 w-48 rounded-full bg-black/20 blur-3xl" />
            <Sparkles />
            <DentalLottie
              name="brush"
              className="wrapped-float absolute left-2 top-[4.6rem] z-10 h-11 w-11 opacity-90 sm:h-12 sm:w-12"
            />
            <DentalLottie
              name="line"
              className="wrapped-float absolute right-2 top-[4.6rem] z-10 h-11 w-11 opacity-90 sm:h-12 sm:w-12"
            />
            <DentalLottie
              name="happy"
              className="wrapped-float absolute bottom-[5.6rem] left-3 z-10 h-10 w-10 opacity-90"
            />
            <DentalLottie
              name="shine"
              className="wrapped-float absolute bottom-[5.6rem] right-3 z-10 h-10 w-10 opacity-80"
            />

            {isLast && data && <Confetti />}

            <div className="relative z-30 flex items-center gap-1 px-4 pt-4">
              {(slides.length ? slides : [{ id: "loading" }]).map(
                (slide, slideIndex) => (
                  <span
                    key={slide.id}
                    className="h-1 flex-1 overflow-hidden rounded-full bg-white/25"
                  >
                    <span
                      className={`block h-full rounded-full bg-white transition-all duration-300 ${
                        slideIndex <= index ? "w-full" : "w-0"
                      }`}
                    />
                  </span>
                ),
              )}
            </div>

            <div className="relative z-30 flex items-center justify-between px-4 pt-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
                SalvaLab · {WRAPPED_YEAR}
              </p>
              <button
                type="button"
                onClick={close}
                className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white hover:bg-white/25"
              >
                Cerrar
              </button>
            </div>

            <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden px-8 pb-2 pt-3 sm:px-10">
              <button
                type="button"
                aria-label="Anterior"
                onClick={goPrev}
                className="absolute inset-y-0 left-0 z-20 w-1/3"
              />
              <button
                type="button"
                aria-label="Siguiente"
                onClick={goNext}
                className="absolute inset-y-0 right-0 z-20 w-2/3"
              />

              {loading && (
                <div className="wrapped-fade-up relative z-10 flex h-full flex-col items-center justify-center text-center">
                  <WrappedCenterAnimations slideId="loading" />
                  <p className="text-base font-semibold">Estamos armando tu año. Gracias por esperar.</p>
                </div>
              )}

              {!loading && error && (
                <div className="wrapped-fade-up relative z-30 flex h-full flex-col items-center justify-center px-2 text-center">
                  <p className="text-xl font-semibold leading-snug">
                    No pudimos armar tu resumen
                  </p>
                  <p className="mt-3 max-w-[16rem] break-words text-sm text-white/80">{error}</p>
                  <button
                    type="button"
                    onClick={() => void loadWrapped()}
                    className="mt-6 rounded-full bg-white px-5 py-2 text-sm font-semibold text-slate-900"
                  >
                    Reintentar
                  </button>
                </div>
              )}

              {!loading && !error && current && (
                <div
                  key={current.id}
                  className="wrapped-slide-in relative z-10 flex h-full min-h-0 flex-col items-center justify-center overflow-hidden text-center"
                >
                  <WrappedCenterAnimations
                    slideId={current.id}
                    compact={current.kind === "hours" || current.kind === "rank"}
                  />
                  <p className="wrapped-fade-up max-w-full px-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/75 sm:text-[11px]">
                    {current.kicker}
                  </p>
                  <h3 className="wrapped-fade-up mt-2 max-w-full break-words px-1 text-[1.35rem] font-semibold leading-snug sm:text-2xl">
                    {current.title}
                  </h3>

                  {current.kind === "hours" && current.highlightNumber !== undefined && (
                    <HoursRing hours={current.highlightNumber} active />
                  )}

                  {current.kind === "rank" && current.badge && (
                    <div className="wrapped-medal mx-auto mt-3 inline-flex min-w-28 max-w-full items-center justify-center rounded-full border border-white/40 bg-white/15 px-5 py-2.5 text-3xl font-black shadow-lg">
                      {current.badge}
                    </div>
                  )}

                  {current.kind !== "hours" &&
                    current.kind !== "rank" &&
                    (current.highlight || current.highlightNumber !== undefined) && (
                      <div className="relative mx-auto mt-3 flex max-w-full items-center justify-center px-1">
                        <p
                          className={`wrapped-pop max-w-full break-words font-black tracking-tight ${
                            current.highlightNumber !== undefined
                              ? "text-4xl sm:text-5xl"
                              : current.highlight && current.highlight.length > 16
                                ? "text-xl leading-snug sm:text-2xl"
                                : "text-2xl leading-snug sm:text-3xl"
                          }`}
                        >
                          {current.highlightNumber !== undefined ? (
                            <>
                              <AnimatedNumber
                                value={current.highlightNumber}
                                decimals={current.highlightDecimals ?? 0}
                                active
                              />
                              {current.kind === "share" ? "%" : ""}
                            </>
                          ) : (
                            current.highlight
                          )}
                        </p>
                      </div>
                    )}

                  {current.kind === "share" && current.percent !== undefined && (
                    <ShareBar percent={current.percent} />
                  )}

                  <p className="wrapped-fade-up mx-auto mt-3 max-w-[17.5rem] break-words px-1 text-[13px] leading-5 text-white/85 sm:text-sm sm:leading-6">
                    {current.body}
                  </p>
                </div>
              )}
            </div>

            <div className="relative z-30 px-6 pb-5">
              <button
                type="button"
                onClick={goNext}
                className="w-full rounded-full bg-white/95 py-3 text-sm font-semibold text-slate-900 shadow-lg transition hover:bg-white"
              >
                {isLast ? `Feliz ${NEXT_YEAR}` : "Continuar"}
              </button>
              <p className="mt-2 text-center text-[11px] text-white/70">
                Toca a la derecha para avanzar
              </p>
            </div>
          </div>
        </div>
      )}
    </YearWrappedContext.Provider>
  );
}
