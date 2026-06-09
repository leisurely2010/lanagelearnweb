import type { NextApiRequest, NextApiResponse } from 'next'
import { getDb } from '@/lib/db'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'

// Fisher-Yates 洗牌算法
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

// 根据level获取题目数量
function getQuestionCount(level: number): number {
  switch (level) {
    case 1: return 10; // 入门10题
    case 2: return 20; // 进阶20题
    case 3: return 30; // 挑战30题
    default: return 10; // 默认10题
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const prisma = getDb(req)
  const session = await getServerSession(req, res, authOptions)
  
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' })
  }

  const { id } = req.query

  if (req.method === 'GET') {
    const training = await prisma.specialTraining.findUnique({
      where: { id: id as string },
      include: {
        questions: {
          orderBy: { order: 'asc' },
        },
      },
    })
    
    if (!training) {
      return res.status(404).json({ message: 'Training not found' })
    }
    
    // 打乱题目顺序
    const shuffledQuestions = shuffleArray(training.questions)
    
    // 根据level选取对应数量的题目
    const questionCount = getQuestionCount(training.level)
    const selectedQuestions = shuffledQuestions.slice(0, questionCount)
    
    // 对于有选项的题目，打乱选项顺序并去重
    const randomizedQuestions = selectedQuestions.map(question => {
      try {
        const parsedQuestion = JSON.parse(question.question)
        if (parsedQuestion.options && Array.isArray(parsedQuestion.options)) {
          const correctAnswer = question.answer
          // 先去重，再打乱
          const uniqueOptions = [...new Set(parsedQuestion.options)]
          const options = shuffleArray(uniqueOptions)
          // 验证正确答案仍然在选项中
          if (!options.includes(correctAnswer)) {
            options.push(correctAnswer)
          }
          return {
            ...question,
            question: JSON.stringify({ ...parsedQuestion, options })
          }
        }
      } catch {
        // 如果解析失败，保持原样
      }
      return question
    })
    
    res.status(200).json({
      ...training,
      questions: randomizedQuestions
    })
  } else {
    res.status(405).json({ message: 'Method not allowed' })
  }
}
