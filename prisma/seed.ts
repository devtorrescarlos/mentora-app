import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";

import { Prisma, PrismaClient } from "../src/generated/prisma/client";
import {
  courses,
  enrollments,
  users,
  voiceSessions,
  type SeedCourse,
} from "./seed/data";

/**
 * Shared password along all demo users.
 * It can be rewrote in SEED_DEMO_PASSWORD.
 */
const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD ?? "Mentora123!";

/** "--fresh" deletes all logs. */
const FRESH = process.argv.includes("--fresh");

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(`[seed] ${message}`);
  }
}

function toDate(value: string): Date {
  const date = new Date(`${value}T12:00:00.000Z`);
  assert(!Number.isNaN(date.getTime()), `Fecha inválida: "${value}"`);
  return date;
}

function seedLessonId(course: SeedCourse, order: number): string {
  const suffix = course.id.replace("seed_course_", "");
  return `seed_lesson_${suffix}_${String(order + 1).padStart(2, "0")}`;
}

function validateSeedData(): void {
  const userByEmail = new Map(users.map((user) => [user.email, user]));
  assert(
    userByEmail.size === users.length,
    "Hay emails de usuario duplicados en prisma/seed/data.ts",
  );

  const courseIds = new Set<string>();
  const lessonIds = new Set<string>();

  for (const course of courses) {
    assert(
      course.id.startsWith("seed_course_"),
      `El curso "${course.title}" debe tener un id con prefijo "seed_course_"`,
    );
    assert(!courseIds.has(course.id), `Id de curso duplicado: ${course.id}`);
    courseIds.add(course.id);

    const teacher = userByEmail.get(course.teacherEmail);
    assert(teacher, `El docente "${course.teacherEmail}" no existe en el seed`);
    assert(
      teacher.role === "TEACHER",
      `"${teacher.email}" debe tener rol TEACHER para dictar "${course.title}"`,
    );

    assert(
      course.lessons.length > 0,
      `El curso "${course.title}" no tiene lecciones`,
    );

    course.lessons.forEach((lesson, order) => {
      const id = seedLessonId(course, order);
      assert(!lessonIds.has(id), `Id de lección duplicado: ${id}`);
      lessonIds.add(id);
      assert(
        lesson.duration > 0,
        `La lección "${lesson.title}" debe tener una duración mayor que cero`,
      );
      assert(
        lesson.title.trim().length > 0,
        `El curso "${course.title}" tiene una lección sin título`,
      );
    });
  }

  const enrollmentPairs = new Set<string>();
  for (const enrollment of enrollments) {
    const student = userByEmail.get(enrollment.studentEmail);
    assert(
      student,
      `El estudiante "${enrollment.studentEmail}" no existe en el seed`,
    );
    assert(
      student.role === "STUDENT",
      `"${student.email}" debe tener rol STUDENT para inscribirse`,
    );
    assert(
      courseIds.has(enrollment.courseId),
      `La inscripción referencia un curso inexistente: ${enrollment.courseId}`,
    );

    const pair = `${enrollment.studentEmail}|${enrollment.courseId}`;
    assert(
      !enrollmentPairs.has(pair),
      `Inscripción duplicada: ${student.email} en ${enrollment.courseId}`,
    );
    enrollmentPairs.add(pair);
  }

  for (const session of voiceSessions) {
    const user = userByEmail.get(session.userEmail);
    assert(
      user,
      `La sesión de voz referencia un usuario inexistente: ${session.userEmail}`,
    );
    assert(
      user.role === "STUDENT",
      `"${user.email}" debe tener rol STUDENT para tener sesiones de voz`,
    );
    assert(
      session.id.startsWith("seed_voice_"),
      `La sesión de voz "${session.topic}" debe tener un id con prefijo "seed_voice_"`,
    );
  }
}

async function deleteSeedData(tx: Prisma.TransactionClient): Promise<void> {
  const seedEmails = users.map((user) => user.email);
  const seedCourseIds = courses.map((course) => course.id);

  await tx.voiceSession.deleteMany({
    where: { id: { startsWith: "seed_voice_" } },
  });
  await tx.enrollment.deleteMany({
    where: { id: { startsWith: "seed_enrollment_" } },
  });
  await tx.lesson.deleteMany({ where: { courseId: { in: seedCourseIds } } });
  await tx.course.deleteMany({ where: { id: { in: seedCourseIds } } });
  await tx.user.deleteMany({ where: { email: { in: seedEmails } } });
}

async function upsertUsers(
  tx: Prisma.TransactionClient,
  passwordHash: string,
): Promise<Map<string, string>> {
  const userIdByEmail = new Map<string, string>();

  for (const user of users) {
    const record = await tx.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        role: user.role,
        passwordHash,
      },
      create: {
        id: `seed_user_${user.email.split("@")[0].replace(/[^a-z0-9]+/gi, "_")}`,
        name: user.name,
        email: user.email,
        role: user.role,
        passwordHash,
        createdAt: toDate(user.joinedAt),
      },
      select: { id: true, email: true },
    });

    userIdByEmail.set(record.email, record.id);
  }

  return userIdByEmail;
}

async function upsertCourses(
  tx: Prisma.TransactionClient,
  userIdByEmail: Map<string, string>,
): Promise<Map<string, string>> {
  const courseIdBySeedId = new Map<string, string>();
  const lessonIds: string[] = [];

  for (const course of courses) {
    const teacherId = userIdByEmail.get(course.teacherEmail);
    assert(
      teacherId,
      `No se pudo resolver el docente "${course.teacherEmail}"`,
    );

    const record = await tx.course.upsert({
      where: { id: course.id },
      update: {
        title: course.title,
        description: course.description,
        thumbnailUrl: course.thumbnailUrl,
        price: new Prisma.Decimal(course.price),
        isPublished: course.isPublished,
        teacherId,
      },
      create: {
        id: course.id,
        title: course.title,
        description: course.description,
        thumbnailUrl: course.thumbnailUrl,
        price: new Prisma.Decimal(course.price),
        isPublished: course.isPublished,
        teacherId,
        createdAt: toDate(course.createdAt),
      },
      select: { id: true },
    });

    courseIdBySeedId.set(course.id, record.id);

    for (const [order, lesson] of course.lessons.entries()) {
      const id = seedLessonId(course, order);
      lessonIds.push(id);

      await tx.lesson.upsert({
        where: { id },
        update: {
          title: lesson.title,
          videoUrl: lesson.videoUrl,
          duration: lesson.duration,
          order,
          courseId: record.id,
        },
        create: {
          id,
          title: lesson.title,
          videoUrl: lesson.videoUrl,
          duration: lesson.duration,
          order,
          courseId: record.id,
          createdAt: toDate(course.createdAt),
        },
      });
    }
  }

  await tx.lesson.deleteMany({
    where: {
      courseId: { in: [...courseIdBySeedId.values()] },
      id: { startsWith: "seed_lesson_" },
      NOT: { id: { in: lessonIds } },
    },
  });

  return courseIdBySeedId;
}

async function upsertEnrollments(
  tx: Prisma.TransactionClient,
  userIdByEmail: Map<string, string>,
  courseIdBySeedId: Map<string, string>,
): Promise<void> {
  const enrollmentIds: string[] = [];

  for (const [index, enrollment] of enrollments.entries()) {
    const studentId = userIdByEmail.get(enrollment.studentEmail);
    const courseId = courseIdBySeedId.get(enrollment.courseId);

    assert(
      studentId,
      `No se pudo resolver el estudiante "${enrollment.studentEmail}"`,
    );
    assert(courseId, `No se pudo resolver el curso "${enrollment.courseId}"`);

    const record = await tx.enrollment.upsert({
      where: { studentId_courseId: { studentId, courseId } },
      update: {
        status: enrollment.status,
        enrolledAt: toDate(enrollment.enrolledAt),
      },
      create: {
        id: `seed_enrollment_${String(index + 1).padStart(2, "0")}`,
        studentId,
        courseId,
        status: enrollment.status,
        enrolledAt: toDate(enrollment.enrolledAt),
      },
      select: { id: true },
    });

    enrollmentIds.push(record.id);
  }

  await tx.enrollment.deleteMany({
    where: {
      id: { startsWith: "seed_enrollment_" },
      NOT: { id: { in: enrollmentIds } },
    },
  });
}

async function upsertVoiceSessions(
  tx: Prisma.TransactionClient,
  userIdByEmail: Map<string, string>,
): Promise<void> {
  for (const session of voiceSessions) {
    const userId = userIdByEmail.get(session.userEmail);
    assert(userId, `No se pudo resolver el usuario "${session.userEmail}"`);

    await tx.voiceSession.upsert({
      where: { id: session.id },
      update: {
        userId,
        topic: session.topic,
        summary: session.summary,
        createdAt: toDate(session.createdAt),
      },
      create: {
        id: session.id,
        userId,
        topic: session.topic,
        summary: session.summary,
        createdAt: toDate(session.createdAt),
      },
    });
  }

  const sessionIds = voiceSessions.map((session) => session.id);
  await tx.voiceSession.deleteMany({
    where: {
      id: { startsWith: "seed_voice_" },
      NOT: { id: { in: sessionIds } },
    },
  });
}

async function logSummary(prisma: PrismaClient): Promise<void> {
  const [userCount, courseCount, lessonCount, enrollmentCount, voiceCount] =
    await Promise.all([
      prisma.user.count(),
      prisma.course.count(),
      prisma.lesson.count(),
      prisma.enrollment.count(),
      prisma.voiceSession.count(),
    ]);

  console.log("[seed] Resumen de la base de datos:");
  console.log(`[seed]   Usuarios:        ${userCount}`);
  console.log(`[seed]   Cursos:          ${courseCount}`);
  console.log(`[seed]   Lecciones:       ${lessonCount}`);
  console.log(`[seed]   Inscripciones:   ${enrollmentCount}`);
  console.log(`[seed]   Sesiones de voz: ${voiceCount}`);
  console.log(`[seed] Contraseña demo:  ${DEMO_PASSWORD}`);
}

async function main(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  assert(databaseUrl, "DATABASE_URL no está definida. Revisa tu archivo .env");

  validateSeedData();

  console.log(`[seed] Iniciando seed${FRESH ? " (--fresh)" : ""}...`);

  const passwordHash = await hash(DEMO_PASSWORD, 10);
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl }),
  });

  try {
    await prisma.$transaction(
      async (tx) => {
        if (FRESH) {
          await deleteSeedData(tx);
        }

        const userIdByEmail = await upsertUsers(tx, passwordHash);
        const courseIdBySeedId = await upsertCourses(tx, userIdByEmail);
        await upsertEnrollments(tx, userIdByEmail, courseIdBySeedId);
        await upsertVoiceSessions(tx, userIdByEmail);
      },
      { timeout: 60_000, maxWait: 10_000 },
    );

    await logSummary(prisma);
    console.log("[seed] ✔ Seed completado correctamente.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("[seed] ✖ Error al ejecutar el seed:", error);
  process.exitCode = 1;
});
