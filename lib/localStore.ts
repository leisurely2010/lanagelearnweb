import { courses as seedCourses, exams as seedExams, specialTrainings as seedTrainings, stories as seedStories } from '../prisma/seed'

function cuid(): string {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substring(2, 10)
  return `c${timestamp}${random}`
}

function formatCourses(data: typeof seedCourses): any[] {
  return data.map((c: any) => {
    const courseId = cuid()
    const lessons = c.lessons.map((l: any) => {
      const lessonId = cuid()
      const exercises = l.exercises.map((e: any) => ({
        id: cuid(),
        lessonId,
        type: e.type,
        question: e.question,
        options: JSON.stringify(e.options),
        answer: e.answer,
        feedback: e.feedback,
        createdAt: new Date(),
      }))
      return {
        id: lessonId,
        courseId,
        title: l.title,
        content: l.content,
        order: l.order,
        type: l.type,
        createdAt: new Date(),
        exercises,
      }
    })
    return {
      id: courseId,
      title: c.title,
      description: c.description,
      language: c.language,
      level: c.level,
      category: c.category,
      duration: c.duration,
      createdAt: new Date(),
      lessons,
    }
  })
}

function formatExams(data: typeof seedExams): any[] {
  return data.map((e: any) => {
    const examId = cuid()
    const questions = (e.questions || []).map((q: any, i: number) => ({
      id: cuid(),
      examId,
      order: q.order ?? i + 1,
      question: q.question,
      options: Array.isArray(q.options) ? JSON.stringify(q.options) : (q.options || '[]'),
      answer: q.answer,
      explanation: q.explanation || '',
      createdAt: new Date(),
    }))
    return {
      id: examId,
      language: e.language,
      level: e.level,
      title: e.title,
      description: e.description,
      passingScore: e.passingScore ?? 60,
      totalQuestions: questions.length,
      createdAt: new Date(),
      questions,
    }
  })
}

function formatTrainings(data: typeof seedTrainings): any[] {
  return data.map((t: any) => {
    const trainingId = cuid()
    const questions = (t.questions || []).map((q: any, i: number) => ({
      id: cuid(),
      trainingId,
      order: q.order ?? i + 1,
      type: t.type,
      question: q.question,
      answer: q.answer,
      explanation: q.explanation || '',
      difficulty: q.difficulty ?? 3,
      createdAt: new Date(),
    }))
    return {
      id: trainingId,
      type: t.type,
      language: t.language,
      level: t.level,
      title: t.title,
      description: t.description,
      createdAt: new Date(),
      questions,
    }
  })
}

function formatStories(data: typeof seedStories): any[] {
  return data.map((s: any) => {
    const storyId = cuid()
    const questions = (s.questions || []).map((q: any, i: number) => ({
      id: cuid(),
      storyId,
      order: q.order ?? i + 1,
      type: q.type || 'CHOICE',
      question: q.question,
      options: q.options || null,
      answer: q.answer,
      explanation: q.explanation || '',
      difficulty: q.difficulty ?? 3,
      createdAt: new Date(),
    }))
    return {
      id: storyId,
      language: s.language,
      level: s.level,
      title: s.title,
      description: s.description,
      content: s.content,
      coverImage: null as string | null,
      wordCount: s.wordCount ?? 0,
      createdAt: new Date(),
      questions,
    }
  })
}

function filterByWhere(items: any[], where: Record<string, any>): any[] {
  return items.filter((item: any) =>
    Object.entries(where).every(([key, value]) => {
      if (value === undefined || value === null) return true
      return item[key] === value
    })
  )
}

export function createLocalStore() {
  const courses = formatCourses(seedCourses)
  const exams = formatExams(seedExams)
  const trainings = formatTrainings(seedTrainings)
  const stories = formatStories(seedStories)

  const memoryStore = {
    users: [] as any[],
    progress: [] as any[],
    achievements: [] as any[],
    posts: [] as any[],
    comments: [] as any[],
    friendships: [] as any[],
    wrongQuestions: [] as any[],
    examAttempts: [] as any[],
    examAnswers: [] as any[],
    specialTrainingAttempts: [] as any[],
    specialTrainingAnswers: [] as any[],
    storyAttempts: [] as any[],
    storyAnswers: [] as any[],
    unlockedLevels: [] as any[],
    learningPaths: [] as any[],
  }

  const store: any = {
    course: {
      findMany: (args?: any) => {
        let result = [...courses]
        if (args?.where) result = filterByWhere(result, args.where)
        if (args?.include?.lessons) {
          result = result.map((c: any) => ({
            ...c,
            lessons: c.lessons.map((l: any) => ({
              ...l,
              exercises: args.include.lessons.include?.exercises ? l.exercises : undefined,
            })),
          }))
        }
        return Promise.resolve(result)
      },
      findFirst: (args?: any) => {
        const result = args?.where ? filterByWhere(courses, args.where)[0] : courses[0]
        return Promise.resolve(result || null)
      },
      create: (args: any) => {
        const item = { id: cuid(), ...args.data, createdAt: new Date(), lessons: [] }
        courses.push(item)
        return Promise.resolve(item)
      },
    },

    exercise: {
      findMany: (args?: any) => {
        const result: any[] = []
        for (const c of courses) {
          for (const l of c.lessons) {
            for (const e of l.exercises) {
              if (!args?.where || Object.entries(args.where).every(([k, v]: [string, any]) => e[k] === v)) {
                result.push(e)
              }
            }
          }
        }
        return Promise.resolve(result)
      },
      create: (args: any) => {
        const item: any = { id: cuid(), ...args.data, createdAt: new Date() }
        for (const c of courses) {
          for (const l of c.lessons) {
            if (l.id === item.lessonId) l.exercises.push(item)
          }
        }
        return Promise.resolve(item)
      },
    },

    exam: {
      findMany: (args?: any) => {
        let result = [...exams]
        if (args?.where) result = filterByWhere(result, args.where)
        if (args?.include?.questions) {
          result = result.map((e: any) => {
            let qs = [...e.questions]
            if (args.include.questions?.orderBy) {
              const orderKey = Object.keys(args.include.questions.orderBy)[0]
              const dir = args.include.questions.orderBy[orderKey]
              qs.sort((a: any, b: any) => dir === 'asc' ? a[orderKey] - b[orderKey] : b[orderKey] - a[orderKey])
            }
            return { ...e, questions: qs }
          })
        }
        return Promise.resolve(result)
      },
      findUnique: (args: any) => {
        const result = exams.find((e: any) => e.id === args.where.id)
        if (result && args?.include?.questions) {
          let qs = [...result.questions]
          if (args.include.questions?.orderBy) {
            const orderKey = Object.keys(args.include.questions.orderBy)[0]
            const dir = args.include.questions.orderBy[orderKey]
            qs.sort((a: any, b: any) => dir === 'asc' ? a[orderKey] - b[orderKey] : b[orderKey] - a[orderKey])
          }
          return Promise.resolve({ ...result, questions: qs })
        }
        return Promise.resolve(result || null)
      },
      findFirst: (args?: any) => {
        const result = args?.where ? filterByWhere(exams, args.where)[0] : exams[0]
        return Promise.resolve(result || null)
      },
    },

    examQuestion: {
      findMany: (args?: any) => {
        const result: any[] = []
        for (const e of exams) {
          for (const q of e.questions) {
            if (!args?.where || Object.entries(args.where).every(([k, v]: [string, any]) => (q as any)[k] === v)) {
              result.push(q)
            }
          }
        }
        return Promise.resolve(result)
      },
    },

    specialTraining: {
      findMany: (args?: any) => {
        let result = [...trainings]
        if (args?.where) result = filterByWhere(result, args.where)
        if (args?.orderBy) {
          const orderKey = Object.keys(args.orderBy)[0]
          result.sort((a: any, b: any) => args.orderBy[orderKey] === 'asc' ? a[orderKey] - b[orderKey] : b[orderKey] - a[orderKey])
        }
        if (args?.select) {
          result = result.map((t: any) => {
            const selected: any = {}
            for (const key of Object.keys(args.select)) {
              if (key === '_count') {
                selected._count = { questions: t.questions.length }
              } else if (args.select[key] === true) {
                selected[key] = t[key]
              }
            }
            return selected
          })
        }
        return Promise.resolve(result)
      },
      findUnique: (args: any) => {
        const result = trainings.find((t: any) => t.id === args.where.id)
        if (result && args?.include) {
          const r: any = { ...result }
          if (args.include.questions) {
            r.questions = args.include.questions?.orderBy
              ? [...r.questions].sort((a: any, b: any) => a.order - b.order)
              : r.questions
          }
          if (args.include.attempts) r.attempts = args.include.attempts
          return Promise.resolve(r)
        }
        return Promise.resolve(result || null)
      },
      findFirst: (args?: any) => {
        const result = args?.where ? filterByWhere(trainings, args.where)[0] : trainings[0]
        return Promise.resolve(result || null)
      },
    },

    specialTrainingQuestion: {
      findUnique: (args: any) => {
        for (const t of trainings) {
          const q = (t.questions as any[]).find((q: any) => q.id === args.where.id)
          if (q) return Promise.resolve(q)
        }
        return Promise.resolve(null)
      },
      findMany: (args?: any) => {
        const result: any[] = []
        for (const t of trainings) {
          for (const q of t.questions) {
            if (!args?.where || Object.entries(args.where).every(([k, v]: [string, any]) => (q as any)[k] === v)) {
              result.push(q)
            }
          }
        }
        return Promise.resolve(result)
      },
    },

    storyBook: {
      findMany: (args?: any) => {
        let result = [...stories]
        if (args?.where) result = filterByWhere(result, args.where)
        if (args?.orderBy) {
          const keys = Array.isArray(args.orderBy) ? args.orderBy : [args.orderBy]
          result.sort((a: any, b: any) => {
            for (const order of keys) {
              const key = Object.keys(order)[0]
              const dir = order[key]
              const cmp = a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0
              if (cmp !== 0) return dir === 'asc' ? cmp : -cmp
            }
            return 0
          })
        }
        if (args?.include?._count) {
          result = result.map((s: any) => ({
            ...s,
            _count: { questions: (s.questions || []).length },
          }))
        }
        if (args?.include?.questions) {
          result = result.map((s: any) => ({ ...s, questions: [...s.questions] }))
        }
        if (args?.skip !== undefined) {
          result = result.slice(args.skip)
        }
        if (args?.take !== undefined) {
          result = result.slice(0, args.take)
        }
        return Promise.resolve(result)
      },
      count: (args?: any) => {
        let result = [...stories]
        if (args?.where) result = filterByWhere(result, args.where)
        return Promise.resolve(result.length)
      },
      findUnique: (args: any) => {
        const result = stories.find((s: any) => s.id === args.where.id)
        if (result && args?.include?.questions) {
          return Promise.resolve({ ...result, questions: [...result.questions] })
        }
        return Promise.resolve(result || null)
      },
      findFirst: (args?: any) => {
        const result = args?.where ? filterByWhere(stories, args.where)[0] : stories[0]
        return Promise.resolve(result || null)
      },
    },

    storyQuestion: {
      findMany: (args?: any) => {
        const result: any[] = []
        for (const s of stories) {
          for (const q of s.questions) {
            if (!args?.where || Object.entries(args.where).every(([k, v]: [string, any]) => (q as any)[k] === v)) {
              result.push(q)
            }
          }
        }
        return Promise.resolve(result)
      },
    },

    user: {
      findUnique: (args: any) => {
        const result = memoryStore.users.find((u: any) => u.id === args.where.id || u.email === args.where.email)
        return Promise.resolve(result || null)
      },
      findFirst: (args: any) => {
        const result = args?.where ? filterByWhere(memoryStore.users, args.where)[0] : null
        return Promise.resolve(result || null)
      },
      update: (args: any) => {
        const idx = memoryStore.users.findIndex((u: any) => u.id === args.where.id)
        if (idx !== -1) {
          const updates = args.data
          const user = memoryStore.users[idx]
          if (updates.totalXP?.increment !== undefined) {
            user.totalXP = (user.totalXP || 0) + updates.totalXP.increment
            delete updates.totalXP
          }
          if (updates.totalWrongQuestions?.increment !== undefined) {
            user.totalWrongQuestions = (user.totalWrongQuestions || 0) + updates.totalWrongQuestions.increment
            delete updates.totalWrongQuestions
          }
          if (updates.totalCorrectedQuestions?.increment !== undefined) {
            user.totalCorrectedQuestions = (user.totalCorrectedQuestions || 0) + updates.totalCorrectedQuestions.increment
            delete updates.totalCorrectedQuestions
          }
          Object.assign(user, updates)
          return Promise.resolve(user)
        }
        return Promise.resolve(null)
      },
      create: (args: any) => {
        const user = { id: cuid(), ...args.data, createdAt: new Date(), updatedAt: new Date() }
        memoryStore.users.push(user)
        return Promise.resolve(user)
      },
    },

    progress: {
      findMany: (args?: any) => {
        const result = args?.where ? filterByWhere(memoryStore.progress, args.where) : [...memoryStore.progress]
        return Promise.resolve(result)
      },
      findFirst: (args: any) => {
        const result = args?.where ? filterByWhere(memoryStore.progress, args.where)[0] : null
        return Promise.resolve(result || null)
      },
      create: (args: any) => {
        const item = { id: cuid(), ...args.data, createdAt: new Date() }
        memoryStore.progress.push(item)
        return Promise.resolve(item)
      },
      update: (args: any) => {
        const idx = memoryStore.progress.findIndex((p: any) => p.id === args.where.id)
        if (idx !== -1) {
          Object.assign(memoryStore.progress[idx], args.data)
          return Promise.resolve(memoryStore.progress[idx])
        }
        return Promise.resolve(null)
      },
    },

    achievement: {
      findMany: (args?: any) => {
        const result = args?.where ? filterByWhere(memoryStore.achievements, args.where) : [...memoryStore.achievements]
        return Promise.resolve(result)
      },
      create: (args: any) => {
        const item = { id: cuid(), ...args.data, createdAt: new Date() }
        memoryStore.achievements.push(item)
        return Promise.resolve(item)
      },
    },

    post: {
      findMany: (args?: any) => {
        let result = args?.where ? filterByWhere(memoryStore.posts, args.where) : [...memoryStore.posts]
        if (args?.include?.user) {
          result = result.map((p: any) => ({
            ...p,
            user: memoryStore.users.find((u: any) => u.id === p.userId) || null,
          }))
        }
        if (args?.include?.comments) {
          result = result.map((p: any) => ({
            ...p,
            comments: memoryStore.comments.filter((c: any) => c.postId === p.id),
          }))
        }
        return Promise.resolve(result)
      },
      create: (args: any) => {
        const item = { id: cuid(), ...args.data, createdAt: new Date() }
        memoryStore.posts.push(item)
        return Promise.resolve(item)
      },
    },

    comment: {
      findMany: (args?: any) => {
        const result = args?.where ? filterByWhere(memoryStore.comments, args.where) : [...memoryStore.comments]
        return Promise.resolve(result)
      },
      create: (args: any) => {
        const item = { id: cuid(), ...args.data, createdAt: new Date() }
        memoryStore.comments.push(item)
        return Promise.resolve(item)
      },
    },

    friendship: {
      findMany: (args?: any) => {
        let result = args?.where ? filterByWhere(memoryStore.friendships, args.where) : [...memoryStore.friendships]
        if (args?.include?.user) {
          result = result.map((f: any) => ({
            ...f,
            user: memoryStore.users.find((u: any) => u.id === f.userId) || null,
          }))
        }
        if (args?.include?.friend) {
          result = result.map((f: any) => ({
            ...f,
            friend: memoryStore.users.find((u: any) => u.id === f.friendId) || null,
          }))
        }
        return Promise.resolve(result)
      },
      findFirst: (args: any) => {
        const result = args?.where ? filterByWhere(memoryStore.friendships, args.where)[0] : null
        return Promise.resolve(result || null)
      },
      create: (args: any) => {
        const item = { id: cuid(), ...args.data, createdAt: new Date() }
        memoryStore.friendships.push(item)
        return Promise.resolve(item)
      },
      update: (args: any) => {
        const idx = memoryStore.friendships.findIndex((f: any) => f.id === args.where.id)
        if (idx !== -1) {
          Object.assign(memoryStore.friendships[idx], args.data)
          return Promise.resolve(memoryStore.friendships[idx])
        }
        return Promise.resolve(null)
      },
    },

    wrongQuestion: {
      findMany: (args?: any) => {
        const result = args?.where ? filterByWhere(memoryStore.wrongQuestions, args.where) : [...memoryStore.wrongQuestions]
        return Promise.resolve(result)
      },
      findFirst: (args: any) => {
        const result = args?.where ? filterByWhere(memoryStore.wrongQuestions, args.where)[0] : null
        return Promise.resolve(result || null)
      },
      create: (args: any) => {
        const item = { id: cuid(), ...args.data, createdAt: new Date(), updatedAt: new Date() }
        memoryStore.wrongQuestions.push(item)
        return Promise.resolve(item)
      },
      update: (args: any) => {
        const idx = memoryStore.wrongQuestions.findIndex((w: any) => w.id === args.where.id)
        if (idx !== -1) {
          Object.assign(memoryStore.wrongQuestions[idx], args.data, { updatedAt: new Date() })
          return Promise.resolve(memoryStore.wrongQuestions[idx])
        }
        return Promise.resolve(null)
      },
    },

    examAttempt: {
      findMany: (args?: any) => {
        const result = args?.where ? filterByWhere(memoryStore.examAttempts, args.where) : [...memoryStore.examAttempts]
        return Promise.resolve(result)
      },
      create: (args: any) => {
        const item = { id: cuid(), ...args.data, createdAt: new Date() }
        memoryStore.examAttempts.push(item)
        return Promise.resolve(item)
      },
    },

    examAnswer: {
      createMany: (args: any) => {
        const items = args.data.map((d: any) => ({ id: cuid(), ...d, createdAt: new Date() }))
        memoryStore.examAnswers.push(...items)
        return Promise.resolve({ count: items.length })
      },
    },

    specialTrainingAttempt: {
      findFirst: (args: any) => {
        const result = args?.where ? filterByWhere(memoryStore.specialTrainingAttempts, args.where)[0] : null
        return Promise.resolve(result || null)
      },
      findMany: (args?: any) => {
        const result = args?.where ? filterByWhere(memoryStore.specialTrainingAttempts, args.where) : [...memoryStore.specialTrainingAttempts]
        return Promise.resolve(result)
      },
      create: (args: any) => {
        const item = { id: cuid(), ...args.data, createdAt: new Date() }
        memoryStore.specialTrainingAttempts.push(item)
        return Promise.resolve(item)
      },
      update: (args: any) => {
        const idx = memoryStore.specialTrainingAttempts.findIndex((a: any) => a.id === args.where.id)
        if (idx !== -1) {
          Object.assign(memoryStore.specialTrainingAttempts[idx], args.data)
          return Promise.resolve(memoryStore.specialTrainingAttempts[idx])
        }
        return Promise.resolve(null)
      },
    },

    specialTrainingAnswer: {
      create: (args: any) => {
        const item = { id: cuid(), ...args.data, createdAt: new Date() }
        memoryStore.specialTrainingAnswers.push(item)
        return Promise.resolve(item)
      },
      findMany: (args?: any) => {
        const result = args?.where ? filterByWhere(memoryStore.specialTrainingAnswers, args.where) : [...memoryStore.specialTrainingAnswers]
        return Promise.resolve(result)
      },
    },

    storyAttempt: {
      findFirst: (args: any) => {
        const result = args?.where ? filterByWhere(memoryStore.storyAttempts, args.where)[0] : null
        return Promise.resolve(result || null)
      },
      findMany: (args?: any) => {
        const result = args?.where ? filterByWhere(memoryStore.storyAttempts, args.where) : [...memoryStore.storyAttempts]
        return Promise.resolve(result)
      },
      create: (args: any) => {
        const item = { id: cuid(), ...args.data, createdAt: new Date() }
        memoryStore.storyAttempts.push(item)
        return Promise.resolve(item)
      },
      update: (args: any) => {
        const idx = memoryStore.storyAttempts.findIndex((a: any) => a.id === args.where.id)
        if (idx !== -1) {
          Object.assign(memoryStore.storyAttempts[idx], args.data)
          return Promise.resolve(memoryStore.storyAttempts[idx])
        }
        return Promise.resolve(null)
      },
    },

    storyAnswer: {
      create: (args: any) => {
        const item = { id: cuid(), ...args.data, createdAt: new Date() }
        memoryStore.storyAnswers.push(item)
        return Promise.resolve(item)
      },
      findMany: (args?: any) => {
        const result = args?.where ? filterByWhere(memoryStore.storyAnswers, args.where) : [...memoryStore.storyAnswers]
        return Promise.resolve(result)
      },
    },

    unlockedLevel: {
      findMany: (args?: any) => {
        const result = args?.where ? filterByWhere(memoryStore.unlockedLevels, args.where) : [...memoryStore.unlockedLevels]
        return Promise.resolve(result)
      },
      findFirst: (args: any) => {
        const result = args?.where ? filterByWhere(memoryStore.unlockedLevels, args.where)[0] : null
        return Promise.resolve(result || null)
      },
      create: (args: any) => {
        const item = { id: cuid(), ...args.data, createdAt: new Date() }
        memoryStore.unlockedLevels.push(item)
        return Promise.resolve(item)
      },
    },

    $queryRaw: () => {
      return Promise.resolve([{ '?column?': 1 }])
    },

    $transaction: (operations: any[]) => {
      return Promise.all(operations.map((op: any) => op))
    },
  }

  return store
}
