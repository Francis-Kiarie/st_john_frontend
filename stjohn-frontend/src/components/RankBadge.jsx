const labels = {
  member:              'Member',
  corporal:            'Corporal',
  sergeant:            'Sergeant',
  acting_div_officer:  'Acting Div. Officer',
  div_officer:         'Div. Officer',
  div_superintendent:  'Div. Superintendent',
}

export default function RankBadge({ rank }) {
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-800 border border-green-200">
      {labels[rank] ?? rank}
    </span>
  )
}