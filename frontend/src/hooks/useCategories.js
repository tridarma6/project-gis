import { useAsyncData } from './useAsync'
import { categoryAPI } from '../services/category.service'

export function useCategories() {
  const { data, loading, error, refetch } = useAsyncData(
    () => categoryAPI.getAll().then((res) => res.data.data || []),
    []
  )

  const flattened = []
  if (data) {
    data.forEach((cat) => {
      if (cat.children?.length) {
        cat.children.forEach((sub) => flattened.push({ ...sub, parentName: cat.name }))
      } else {
        flattened.push(cat)
      }
    })
  }

  return { categories: data || [], flattenedCategories: flattened, loading, error, refetch }
}
