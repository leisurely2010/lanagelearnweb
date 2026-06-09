import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Database URL:', process.env.DATABASE_URL ? 'Set' : 'Not set')

  const storyCount = await prisma.storyBook.count()
  console.log('Existing story books:', storyCount)

  const { courses, exams, specialTrainings, stories } = await import('./seed')

  console.log('courses:', courses.length)
  console.log('exams:', exams.length)
  console.log('specialTrainings:', specialTrainings.length)
  console.log('stories:', stories.length)

  for (const story of stories) {
    await prisma.storyBook.upsert({
      where: { id: story.id },
      update: {},
      create: {
        id: story.id,
        title: story.title,
        language: story.language,
        level: story.level,
        content: story.content,
        coverImage: story.coverImage || '',
        wordCount: story.wordCount || 0,
        questions: {
          create: (story.questions || []).map((q: any) => ({
            id: q.id,
            question: q.question,
            options: q.options,
            answer: q.answer,
            explanation: q.explanation || '',
          })),
        },
      },
    })
  }

  for (const course of courses) {
    await prisma.course.upsert({
      where: { id: course.id },
      update: {},
      create: {
        id: course.id,
        title: course.title,
        description: course.description,
        language: course.language,
        level: course.level,
        category: course.category,
        duration: course.duration || 0,
        lessons: {
          create: (course.lessons || []).map((lesson: any) => ({
            id: lesson.id,
            title: lesson.title,
            content: lesson.content || '',
            order: lesson.order || 0,
            type: lesson.type || 'reading',
            exercises: {
              create: (lesson.exercises || []).map((ex: any) => ({
                id: ex.id,
                type: ex.type || 'multiple_choice',
                question: ex.question,
                options: ex.options,
                answer: ex.answer,
                feedback: ex.feedback || '',
              })),
            },
          })),
        },
      },
    })
  }

  for (const exam of exams) {
    await prisma.exam.upsert({
      where: { id: exam.id },
      update: {},
      create: {
        id: exam.id,
        title: exam.title,
        language: exam.language,
        level: exam.level,
        passingScore: exam.passingScore || 60,
        totalQuestions: exam.totalQuestions || 10,
        questions: {
          create: (exam.questions || []).map((q: any, i: number) => ({
            id: q.id,
            order: i + 1,
            type: q.type || 'multiple_choice',
            question: q.question,
            options: q.options,
            answer: q.answer,
            explanation: q.explanation || '',
          })),
        },
      },
    })
  }

  for (const training of specialTrainings) {
    await prisma.specialTraining.upsert({
      where: { id: training.id },
      update: {},
      create: {
        id: training.id,
        title: training.title,
        description: training.description,
        type: training.type,
        language: training.language,
        level: training.level,
        totalQuestions: training.totalQuestions || 30,
        questions: {
          create: (training.questions || []).map((q: any) => ({
            id: q.id,
            order: q.order || 0,
            question: q.question,
            answer: q.answer,
            explanation: q.explanation || '',
            difficulty: q.difficulty || 1,
          })),
        },
      },
    })
  }

  console.log('Seed data created successfully')
  console.log('Final story books:', await prisma.storyBook.count())
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
