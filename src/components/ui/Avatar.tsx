import { User } from '../../types'

interface AvatarProps {
  user: User
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  showName?: boolean
  className?: string
}

const sizeClasses = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-xs',
  md: 'w-9 h-9 text-sm',
  lg: 'w-11 h-11 text-base',
  xl: 'w-14 h-14 text-lg',
}

export default function Avatar({ user, size = 'md', showName = false, className = '' }: AvatarProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`${sizeClasses[size]} ${user.color} rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0`}>
        {user.initials}
      </div>
      {showName && <span className="text-sm font-medium text-gray-700 truncate">{user.name}</span>}
    </div>
  )
}
