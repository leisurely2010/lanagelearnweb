interface ProgressBarProps {
  progress: number
  color?: string
  height?: string
  showColorBar?: boolean
}

function getProgressColor(progress: number): string {
  if (progress >= 70) return 'bg-green-500'
  if (progress >= 30) return 'bg-yellow-500'
  return 'bg-red-500'
}

export default function ProgressBar({
  progress = 0,
  color,
  height = 'h-2',
  showColorBar = false,
}: ProgressBarProps) {
  const barColor = color || (showColorBar ? getProgressColor(progress) : 'bg-primary-500')

  return (
    <div className="w-full bg-gray-200 rounded-full overflow-hidden" style={{ height }}>
      <div
        className={`${barColor} rounded-full transition-all duration-500 ease-out`}
        style={{ width: `${Math.min(100, progress)}%` }}
      />
    </div>
  )
}
