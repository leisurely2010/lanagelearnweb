interface LessonProgressBarProps {
  totalLessons: number
  completedLessons: number
  maxSegments?: number
}

export default function LessonProgressBar({
  totalLessons,
  completedLessons,
  maxSegments = 20,
}: LessonProgressBarProps) {
  const segmentCount = Math.min(totalLessons, maxSegments)
  const completedSegments = Math.round((completedLessons / totalLessons) * segmentCount)

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: segmentCount }).map((_, index) => {
        const isCompleted = index < completedSegments
        return (
          <div
            key={index}
            className={`h-8 rounded-sm transition-all duration-300 flex-1 border-b border-b-black/10 ${
              isCompleted 
                ? 'bg-green-500 shadow-inner shadow-green-700/30' 
                : 'bg-gray-400 shadow-inner shadow-gray-600/30'
            }`}
          />
        )
      })}
    </div>
  )
}
