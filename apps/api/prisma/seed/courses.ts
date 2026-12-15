import { Prisma, PrismaClient } from "../../src/generated/prisma/client";

type LessonSeed = Prisma.LessonCreateWithoutCourseInput;
type CourseSeed = Omit<Prisma.CourseCreateInput, "lessons"> & { lessons: LessonSeed[] };

const videoUrl = "https://www.youtube.com/watch?v=aqz-KE-bpKQ";

function lesson(order: number, slug: string, title: string, description: string, durationSeconds: number): LessonSeed {
  return {
    order,
    slug,
    title,
    durationSeconds,
    videoUrl,
    contentMd: `## ${title}\n\n${description}`,
    requiredPlan: order <= 2 ? "FREE" : "PRO",
  };
}

export const courses: CourseSeed[] = [
  {
    slug: "typescript-fundamentos",
    title: "Fundamentos de TypeScript",
    description: "Do JavaScript ao TypeScript, com foco no dia a dia.",
    coverUrl: "https://placehold.co/1280x720?text=TypeScript",
    published: true,
    order: 1,
    lessons: [
      lesson(1, "introducao", "Introdução ao TypeScript", "O que é e por que usar.", 420),
      lesson(2, "tipos-basicos", "Tipos básicos", "Primitivos, arrays e objetos.", 680),
      lesson(3, "interfaces-e-types", "Interfaces e types", "Quando usar cada um.", 810),
      lesson(4, "generics", "Generics", "Funções e tipos reutilizáveis.", 960),
    ],
  },
  {
    slug: "nestjs-na-pratica",
    title: "NestJS na prática",
    description: "Construa uma API REST organizada com NestJS.",
    coverUrl: "https://placehold.co/1280x720?text=NestJS",
    published: true,
    order: 2,
    lessons: [
      lesson(1, "primeiros-passos", "Primeiros passos", "CLI e estrutura do projeto.", 540),
      lesson(2, "modules-e-controllers", "Modules e controllers", "Organizando rotas por domínio.", 750),
      lesson(3, "injecao-de-dependencia", "Injeção de dependência", "Providers e o container do Nest.", 890),
      lesson(4, "guards-e-pipes", "Guards e pipes", "Autorização e validação.", 1020),
    ],
  },
  {
    slug: "postgres-com-prisma",
    title: "PostgreSQL com Prisma",
    description: "Modelagem, migrations e queries com Prisma.",
    coverUrl: "https://placehold.co/1280x720?text=Prisma",
    published: true,
    order: 3,
    lessons: [
      lesson(1, "modelagem", "Modelando o schema", "Models, campos e enums.", 600),
      lesson(2, "migrations", "Migrations", "Versionando o banco.", 720),
      lesson(3, "relacoes", "Relações", "1:1, 1:N e N:N.", 870),
      lesson(4, "transacoes", "Transações", "Atomicidade com $transaction.", 930),
    ],
  },
];

export async function seedCourses(prisma: PrismaClient) {
  for (const { lessons, ...data } of courses) {
    const course = await prisma.course.upsert({
      where: { slug: data.slug },
      create: data,
      update: data,
    });

    for (const lesson of lessons) {
      await prisma.lesson.upsert({
        where: { courseId_slug: { courseId: course.id, slug: lesson.slug } },
        create: { ...lesson, courseId: course.id },
        update: lesson,
      });
    }
  }
}
