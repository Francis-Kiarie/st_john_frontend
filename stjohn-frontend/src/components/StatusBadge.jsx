const colours = {
  active:      'bg-green-100 text-green-800',
  suspended:   'bg-yellow-100 text-yellow-800',
  discharged:  'bg-red-100 text-red-800',
  transferred: 'bg-blue-100 text-blue-800',
  deceased:    'bg-gray-100 text-gray-600',
}

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${colours[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {status?.replace(/_/g, ' ')}
    </span>
  )
}