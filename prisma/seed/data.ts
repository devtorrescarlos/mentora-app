import type {
  EnrollmentStatus,
  Role,
} from "../../src/generated/prisma/enums";

/**
 * Datos del seed de Mentora.
 *
 * Los usuarios se referencian por email (clave única de negocio) y los cursos
 * por su id determinista. Todos los ids de registros del seed empiezan con
 * `seed_` para poder limpiarlos de forma selectiva con `--fresh`.
 */

export type SeedUser = {
  name: string;
  email: string;
  role: Role;
  /** Fecha de alta, en formato YYYY-MM-DD. */
  joinedAt: string;
};

export type SeedLesson = {
  title: string;
  videoUrl: string | null;
  /** Duración en minutos. */
  duration: number;
};

export type SeedCourse = {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  /** Precio con dos decimales, como string para no perder precisión. */
  price: string;
  isPublished: boolean;
  teacherEmail: string;
  createdAt: string;
  lessons: SeedLesson[];
};

export type SeedEnrollment = {
  studentEmail: string;
  courseId: string;
  status: EnrollmentStatus;
  enrolledAt: string;
};

export type SeedVoiceSession = {
  id: string;
  userEmail: string;
  topic: string;
  summary: string;
  createdAt: string;
};

const video = (slug: string) => `https://example.com/videos/${slug}.mp4`;

const thumbnail = (label: string) =>
  `https://placehold.co/800x450/1e293b/e2e8f0?text=${label}`;

export const users: SeedUser[] = [
  {
    name: "Ana Sofía Martínez",
    email: "ana.martinez@mentora.com",
    role: "ADMIN",
    joinedAt: "2024-02-12",
  },
  {
    name: "Mariana López",
    email: "mariana.lopez@mentora.com",
    role: "ADMIN",
    joinedAt: "2024-09-27",
  },
  {
    name: "Carlos Torres",
    email: "carlos.torres@mentora.com",
    role: "TEACHER",
    joinedAt: "2024-03-08",
  },
  {
    name: "Miguel Ángel Herrera",
    email: "miguel.herrera@mentora.com",
    role: "TEACHER",
    joinedAt: "2024-07-02",
  },
  {
    name: "Isabella Vargas",
    email: "isabella.vargas@mentora.com",
    role: "TEACHER",
    joinedAt: "2024-08-30",
  },
  {
    name: "Valentina Ríos",
    email: "valentina.rios@mentora.com",
    role: "STUDENT",
    joinedAt: "2024-04-21",
  },
  {
    name: "Camila Fernández",
    email: "camila.fernandez@mentora.com",
    role: "STUDENT",
    joinedAt: "2024-05-19",
  },
  {
    name: "Laura Jiménez",
    email: "laura.jimenez@mentora.com",
    role: "STUDENT",
    joinedAt: "2024-06-14",
  },
  {
    name: "Juan Pablo Morales",
    email: "juan.morales@mentora.com",
    role: "STUDENT",
    joinedAt: "2024-08-09",
  },
  {
    name: "Sebastián Ortiz",
    email: "sebastian.ortiz@mentora.com",
    role: "STUDENT",
    joinedAt: "2024-09-11",
  },
  {
    name: "Daniela Suárez",
    email: "daniela.suarez@mentora.com",
    role: "STUDENT",
    joinedAt: "2024-10-18",
  },
  {
    name: "Santiago Mejía",
    email: "santiago.mejia@mentora.com",
    role: "STUDENT",
    joinedAt: "2024-11-02",
  },
  {
    name: "Sofía Castro",
    email: "sofia.castro@mentora.com",
    role: "STUDENT",
    joinedAt: "2024-07-25",
  },
];

export const courses: SeedCourse[] = [
  {
    id: "seed_course_01",
    title: "Fundamentos de Product Design",
    description:
      "Aprende el proceso completo de diseño de producto: investigación, prototipado y validación con usuarios reales.",
    thumbnailUrl: thumbnail("Product+Design"),
    price: "49.99",
    isPublished: true,
    teacherEmail: "carlos.torres@mentora.com",
    createdAt: "2025-01-15",
    lessons: [
      {
        title: "¿Qué es el diseño de producto?",
        videoUrl: video("producto-01"),
        duration: 18,
      },
      {
        title: "Investigación con usuarios",
        videoUrl: video("producto-02"),
        duration: 24,
      },
      {
        title: "Definición del problema",
        videoUrl: video("producto-03"),
        duration: 15,
      },
      {
        title: "Ideación y wireframes",
        videoUrl: video("producto-04"),
        duration: 32,
      },
      {
        title: "Prototipos interactivos",
        videoUrl: video("producto-05"),
        duration: 28,
      },
      {
        title: "Validación y métricas",
        videoUrl: video("producto-06"),
        duration: 21,
      },
    ],
  },
  {
    id: "seed_course_02",
    title: "Next.js 16: Aplicaciones Fullstack",
    description:
      "Construye aplicaciones fullstack modernas con App Router, Server Actions, Prisma y despliegue en producción.",
    thumbnailUrl: thumbnail("Next.js+Fullstack"),
    price: "79.99",
    isPublished: true,
    teacherEmail: "miguel.herrera@mentora.com",
    createdAt: "2025-02-10",
    lessons: [
      {
        title: "Configuración del proyecto",
        videoUrl: video("nextjs-01"),
        duration: 12,
      },
      {
        title: "App Router y layouts",
        videoUrl: video("nextjs-02"),
        duration: 26,
      },
      {
        title: "Server Actions y formularios",
        videoUrl: video("nextjs-03"),
        duration: 34,
      },
      {
        title: "Autenticación con sesiones",
        videoUrl: video("nextjs-04"),
        duration: 29,
      },
      {
        title: "Prisma y PostgreSQL",
        videoUrl: video("nextjs-05"),
        duration: 38,
      },
      {
        title: "Despliegue en producción",
        videoUrl: video("nextjs-06"),
        duration: 22,
      },
    ],
  },
  {
    id: "seed_course_03",
    title: "Finanzas Personales para Profesionales",
    description:
      "Toma el control de tu dinero con un sistema práctico de presupuesto, ahorro, deudas e inversión.",
    thumbnailUrl: thumbnail("Finanzas+Personales"),
    price: "29.99",
    isPublished: true,
    teacherEmail: "isabella.vargas@mentora.com",
    createdAt: "2025-03-05",
    lessons: [
      {
        title: "Presupuesto personal en 5 pasos",
        videoUrl: video("finanzas-01"),
        duration: 20,
      },
      {
        title: "Fondo de emergencia",
        videoUrl: video("finanzas-02"),
        duration: 16,
      },
      {
        title: "Deudas: estrategias de pago",
        videoUrl: video("finanzas-03"),
        duration: 25,
      },
      {
        title: "Inversión desde cero",
        videoUrl: video("finanzas-04"),
        duration: 31,
      },
      {
        title: "Metas financieras a largo plazo",
        videoUrl: video("finanzas-05"),
        duration: 19,
      },
    ],
  },
  {
    id: "seed_course_04",
    title: "Comunicación y Oratoria",
    description:
      "Habla con seguridad y claridad en presentaciones, reuniones y entrevistas. Incluye ejercicios prácticos.",
    thumbnailUrl: thumbnail("Comunicacion+y+Oratoria"),
    price: "0.00",
    isPublished: true,
    teacherEmail: "carlos.torres@mentora.com",
    createdAt: "2025-04-12",
    lessons: [
      {
        title: "Cómo perder el miedo a hablar en público",
        videoUrl: video("oratoria-01"),
        duration: 17,
      },
      {
        title: "Estructura de un discurso memorable",
        videoUrl: video("oratoria-02"),
        duration: 23,
      },
      {
        title: "Lenguaje corporal y presencia",
        videoUrl: video("oratoria-03"),
        duration: 21,
      },
      {
        title: "Manejo de preguntas difíciles",
        videoUrl: null,
        duration: 27,
      },
      {
        title: "Práctica final con feedback",
        videoUrl: null,
        duration: 35,
      },
    ],
  },
  {
    id: "seed_course_05",
    title: "Introducción a la Inteligencia Artificial",
    description:
      "Entiende cómo funcionan los modelos de lenguaje y aplícalos con criterio en tu trabajo y tus estudios.",
    thumbnailUrl: thumbnail("Introduccion+a+la+IA"),
    price: "59.99",
    isPublished: false,
    teacherEmail: "miguel.herrera@mentora.com",
    createdAt: "2025-06-20",
    lessons: [
      {
        title: "¿Qué es la inteligencia artificial?",
        videoUrl: video("ia-01"),
        duration: 14,
      },
      {
        title: "Modelos de lenguaje",
        videoUrl: video("ia-02"),
        duration: 22,
      },
      {
        title: "Prompt engineering básico",
        videoUrl: video("ia-03"),
        duration: 27,
      },
      {
        title: "Aplicaciones en educación",
        videoUrl: video("ia-04"),
        duration: 24,
      },
      {
        title: "Ética y sesgos",
        videoUrl: video("ia-05"),
        duration: 30,
      },
      {
        title: "Casos de uso en empresa",
        videoUrl: null,
        duration: 26,
      },
    ],
  },
];

export const enrollments: SeedEnrollment[] = [
  {
    studentEmail: "valentina.rios@mentora.com",
    courseId: "seed_course_01",
    status: "COMPLETED",
    enrolledAt: "2025-01-20",
  },
  {
    studentEmail: "valentina.rios@mentora.com",
    courseId: "seed_course_02",
    status: "ACTIVE",
    enrolledAt: "2025-02-15",
  },
  {
    studentEmail: "valentina.rios@mentora.com",
    courseId: "seed_course_03",
    status: "ACTIVE",
    enrolledAt: "2025-03-08",
  },
  {
    studentEmail: "camila.fernandez@mentora.com",
    courseId: "seed_course_01",
    status: "ACTIVE",
    enrolledAt: "2025-01-22",
  },
  {
    studentEmail: "camila.fernandez@mentora.com",
    courseId: "seed_course_03",
    status: "COMPLETED",
    enrolledAt: "2025-03-10",
  },
  {
    studentEmail: "camila.fernandez@mentora.com",
    courseId: "seed_course_04",
    status: "COMPLETED",
    enrolledAt: "2025-04-22",
  },
  {
    studentEmail: "laura.jimenez@mentora.com",
    courseId: "seed_course_02",
    status: "ACTIVE",
    enrolledAt: "2025-02-18",
  },
  {
    studentEmail: "laura.jimenez@mentora.com",
    courseId: "seed_course_04",
    status: "ACTIVE",
    enrolledAt: "2025-04-15",
  },
  {
    studentEmail: "laura.jimenez@mentora.com",
    courseId: "seed_course_01",
    status: "COMPLETED",
    enrolledAt: "2025-01-30",
  },
  {
    studentEmail: "juan.morales@mentora.com",
    courseId: "seed_course_02",
    status: "ACTIVE",
    enrolledAt: "2025-02-20",
  },
  {
    studentEmail: "juan.morales@mentora.com",
    courseId: "seed_course_03",
    status: "ACTIVE",
    enrolledAt: "2025-03-12",
  },
  {
    studentEmail: "juan.morales@mentora.com",
    courseId: "seed_course_04",
    status: "ACTIVE",
    enrolledAt: "2025-04-25",
  },
  {
    studentEmail: "sebastian.ortiz@mentora.com",
    courseId: "seed_course_01",
    status: "ACTIVE",
    enrolledAt: "2025-01-25",
  },
  {
    studentEmail: "sebastian.ortiz@mentora.com",
    courseId: "seed_course_05",
    status: "ACTIVE",
    enrolledAt: "2025-06-25",
  },
  {
    studentEmail: "daniela.suarez@mentora.com",
    courseId: "seed_course_04",
    status: "ACTIVE",
    enrolledAt: "2025-04-18",
  },
  {
    studentEmail: "daniela.suarez@mentora.com",
    courseId: "seed_course_02",
    status: "ACTIVE",
    enrolledAt: "2025-02-22",
  },
  {
    studentEmail: "santiago.mejia@mentora.com",
    courseId: "seed_course_03",
    status: "ACTIVE",
    enrolledAt: "2025-03-15",
  },
  {
    studentEmail: "santiago.mejia@mentora.com",
    courseId: "seed_course_05",
    status: "CANCELLED",
    enrolledAt: "2025-06-28",
  },
  {
    studentEmail: "sofia.castro@mentora.com",
    courseId: "seed_course_01",
    status: "CANCELLED",
    enrolledAt: "2025-01-28",
  },
  {
    studentEmail: "sofia.castro@mentora.com",
    courseId: "seed_course_04",
    status: "ACTIVE",
    enrolledAt: "2025-04-20",
  },
];

export const voiceSessions: SeedVoiceSession[] = [
  {
    id: "seed_voice_01",
    userEmail: "valentina.rios@mentora.com",
    topic: "Cómo organizar mi semana de estudio",
    summary:
      "Definimos bloques de estudio de 90 minutos, pausas activas y un repaso semanal los domingos.",
    createdAt: "2025-09-03",
  },
  {
    id: "seed_voice_02",
    userEmail: "camila.fernandez@mentora.com",
    topic: "Preparación para entrevistas técnicas",
    summary:
      "Practicamos respuestas con el método STAR y acordamos un plan de tres semanas para repasar fundamentos.",
    createdAt: "2025-09-10",
  },
  {
    id: "seed_voice_03",
    userEmail: "laura.jimenez@mentora.com",
    topic: "Manejo del síndrome del impostor",
    summary:
      "Identificamos disparadores y creamos un registro de logros para revisar antes de presentaciones.",
    createdAt: "2025-09-17",
  },
  {
    id: "seed_voice_04",
    userEmail: "juan.morales@mentora.com",
    topic: "Rutina de aprendizaje de Next.js",
    summary:
      "Organizamos el estudio por proyectos y definimos entregables semanales con revisión de código.",
    createdAt: "2025-09-24",
  },
  {
    id: "seed_voice_05",
    userEmail: "sebastian.ortiz@mentora.com",
    topic: "Elección de especialización profesional",
    summary:
      "Comparamos backend, datos y producto; acordamos explorar backend con un proyecto pequeño.",
    createdAt: "2025-10-01",
  },
  {
    id: "seed_voice_06",
    userEmail: "daniela.suarez@mentora.com",
    topic: "Cómo mejorar mi comunicación en equipo",
    summary:
      "Trabajamos la escucha activa y la estructura de actualizaciones breves en reuniones.",
    createdAt: "2025-10-08",
  },
  {
    id: "seed_voice_07",
    userEmail: "santiago.mejia@mentora.com",
    topic: "Plan de ahorro para un curso internacional",
    summary:
      "Calculamos la meta, el plazo y el ahorro mensual necesario, con un seguimiento quincenal.",
    createdAt: "2025-10-15",
  },
  {
    id: "seed_voice_08",
    userEmail: "sofia.castro@mentora.com",
    topic: "Organización de proyectos universitarios",
    summary:
      "Priorizamos entregas por impacto y urgencia, y reservamos tiempo fijo para el trabajo profundo.",
    createdAt: "2025-10-22",
  },
  {
    id: "seed_voice_09",
    userEmail: "valentina.rios@mentora.com",
    topic: "Feedback sobre mi portafolio",
    summary:
      "Revisamos tres casos de estudio y definimos mejoras en narrativa, métricas y presentación visual.",
    createdAt: "2025-11-05",
  },
  {
    id: "seed_voice_10",
    userEmail: "camila.fernandez@mentora.com",
    topic: "Estrategia para mi primer trabajo freelance",
    summary:
      "Definimos nicho, tarifas iniciales y un guion de propuesta para clientes pequeños.",
    createdAt: "2025-11-12",
  },
];
