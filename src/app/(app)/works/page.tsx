import { buildMetadata } from '@/lib/seo'
import { siteCopy } from '@/lib/site'
import WorksPage from '@/services/app/page/works'

export const metadata = buildMetadata({ title: siteCopy.label.works, path: '/works' })

export default function Page() {
  return <WorksPage />
}
