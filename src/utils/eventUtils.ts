import { EventCategory } from '../types'

export const CATEGORY_STYLES: Record<EventCategory, { bg: string; text: string; border: string; dot: string }> = {
  '外出訪問': { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-400', dot: 'bg-orange-500' },
  '社内会議': { bg: 'bg-blue-100',   text: 'text-blue-800',   border: 'border-blue-400',   dot: 'bg-blue-500'   },
  '在宅勤務': { bg: 'bg-emerald-100',text: 'text-emerald-800',border: 'border-emerald-400',dot: 'bg-emerald-500' },
  '休暇':     { bg: 'bg-rose-100',   text: 'text-rose-800',   border: 'border-rose-400',   dot: 'bg-rose-500'   },
  '研修':     { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-400', dot: 'bg-purple-500' },
  'その他':   { bg: 'bg-gray-100',   text: 'text-gray-700',   border: 'border-gray-400',   dot: 'bg-gray-500'   },
}

export const CATEGORIES: EventCategory[] = ['外出訪問', '社内会議', '在宅勤務', '休暇', '研修', 'その他']

export const VISIBILITY_LABELS = {
  public:      '全員公開',
  team:        'チームのみ',
  'title-only':'タイトルのみ公開',
  private:     '非公開',
}
