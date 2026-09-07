const API_URL = import.meta.env.VITE_API_URL

export default function MemberAvatar({ member, size = 'md' }) {
  const photo = member?.photo_url

  // Handle both GCS URLs (production) and local paths (development)
  const hasPhoto = photo &&
    (photo.startsWith('https://storage.googleapis.com') ||
     photo.startsWith('/uploads'))

  // GCS URLs are absolute, local paths need the API base URL prepended
  const photoSrc = photo?.startsWith('https://')
    ? photo
    : `${API_URL}${photo}`

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-9 h-9 text-sm',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-24 h-24 text-3xl',
  }

  return (
    <div className={`${sizeClasses[size]} rounded-full bg-green-100 flex items-center
                     justify-center flex-shrink-0 overflow-hidden`}>
      {hasPhoto ? (
        <img
          src={photoSrc}
          alt={member?.full_name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.style.display = 'none'
            e.target.parentNode.querySelector('span').style.display = 'flex'
          }}
        />
      ) : null}
      <span
        className="text-green-800 font-semibold items-center justify-center"
        style={{ display: hasPhoto ? 'none' : 'flex' }}
      >
        {member?.full_name?.charAt(0)?.toUpperCase() ?? '?'}
      </span>
    </div>
  )
}