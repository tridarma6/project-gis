import Card from '../ui/Card'
import { MAP_LEGEND_ITEMS } from '../../utils/constants'

export default function MapLegend() {
  return (
    <div className="absolute bottom-6 left-4 z-[1000]">
      <Card glass blur="md" padding={false} className="px-3 py-2 flex items-center gap-3">
        {MAP_LEGEND_ITEMS.map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
            <span className="text-[10px] font-medium text-slate-600 dark:text-slate-300">{item.label}</span>
          </div>
        ))}
      </Card>
    </div>
  )
}
  