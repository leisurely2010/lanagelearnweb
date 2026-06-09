import { Wifi, WifiOff, RefreshCw, Server, Loader2 } from 'lucide-react'
import { useDatabase } from '@/context/DatabaseContext'

export default function DatabaseToggle() {
  const { dbMode, isOnlineAvailable, checking, switching, switchDbMode, checkOnlineStatus } = useDatabase()

  const isLocal = dbMode === 'local'

  const handleSwitchToOnline = () => {
    if (!isLocal) return
    switchDbMode('online')
  }

  const handleSwitchToLocal = () => {
    if (isLocal) return
    switchDbMode('local')
  }

  return (
    <div className="flex items-center space-x-2">
      {switching && (
        <span className="flex items-center space-x-1 text-xs text-primary-600">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span className="hidden sm:inline">切换中...</span>
        </span>
      )}

      <div className="flex items-center space-x-1.5 px-2.5 py-1.5 bg-gray-100 rounded-full">
        <button
          onClick={handleSwitchToOnline}
          disabled={!isOnlineAvailable || switching}
          className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
            !isLocal
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          } ${!isOnlineAvailable || switching ? 'opacity-50 cursor-not-allowed' : ''}`}
          title={isLocal ? '切换到线上数据库（需重新登录）' : '线上数据库'}
        >
          <Wifi className="h-3.5 w-3.5" />
          <span>线上</span>
        </button>

        <button
          onClick={handleSwitchToLocal}
          disabled={switching}
          className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
            isLocal
              ? 'bg-white text-secondary-600 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          } ${switching ? 'opacity-50 cursor-not-allowed' : ''}`}
          title="切换到本地题库（使用 seed 数据）"
        >
          <Server className="h-3.5 w-3.5" />
          <span>本地</span>
        </button>
      </div>

      <button
        onClick={checkOnlineStatus}
        disabled={checking}
        className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors rounded-full hover:bg-gray-100"
        title="检测线上连接状态"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
      </button>

      {!isOnlineAvailable && (
        <span className="flex items-center space-x-1 text-xs text-amber-600">
          <WifiOff className="h-3 w-3" />
          <span className="hidden sm:inline">离线</span>
        </span>
      )}
    </div>
  )
}
