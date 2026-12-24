import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { sampleData } from '../../../src/lib/sample-site'
import { anyWork } from '../../../src/lib/site'
import WorksPage from '../../../src/services/app/page/works'
import { work } from '../../mocks/api/app-work'

const byLength = sampleData.works.toSorted((a, b) => a.seconds - b.seconds)
const [shortest] = byLength
const longest = byLength.at(-1)!
const meta = {
  id: 'app-works',
  title: '사용자/작업',
  component: WorksPage,
  parameters: { nextjs: { navigation: { pathname: '/works' } } },
} satisfies Meta<typeof WorksPage>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Short: Story = {
  name: '짧은 것만',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const handle = await canvas.findByRole('slider', { name: '이보다 짧은 작업' })
    handle.focus()
    await userEvent.keyboard('{PageDown}'.repeat(Math.ceil(longest.seconds / 30) - 1))
    await waitFor(() => expect(canvas.queryByRole('link', { name: longest.title })).toBeNull())
    await expect(canvas.getByRole('link', { name: shortest.title })).toBeVisible()
  },
}
export const Picked: Story = {
  name: '작업을 담았을 때',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const button = await canvas.findByRole('button', { name: `${shortest.title} 문의에 담기` })
    if (button.getAttribute('aria-pressed') === 'false') await userEvent.click(button)
    await expect(await canvas.findByText('담음')).toBeVisible()
  },
}
export const Loading: Story = {
  name: '불러오는 중',
  beforeEach: () => {
    work.findAll.mockImplementationOnce(() => new Promise(() => {}))
  },
}
export const Empty: Story = {
  name: '작업 없음',
  beforeEach: () => {
    work.findAll.mockImplementation(async (query) => ({
      ...query, ...anyWork, items: [], total: 0, totalPages: 0, longest: 0, kinds: [],
    }))
    return () => work.findAll.mockReset()
  },
}
