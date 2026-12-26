import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { sampleData } from '../../../src/lib/sample-site'
import Page from '../../../src/services/app/page/work-detail'
import { work } from '../../mocks/api/app-work'

const [first] = sampleData.works
const at = (id: string) => ({ nextjs: { navigation: { pathname: `/works/${id}`, segments: [['id', id]] } } })
const meta = {
  id: 'app-work-detail',
  title: '사용자/작품 상세',
  component: Page,
  parameters: at(first.id),
} satisfies Meta<typeof Page>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Video: Story = {
  name: '영상 주소가 있을 때',
  parameters: at('with-video'),
  beforeEach: () => {
    work.find.mockResolvedValueOnce({ ...first, id: 'with-video', video: 'https://example.com/film.mp4' })
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole('button', { name: '영상 보기' }))
    await expect(canvasElement.querySelector('video')?.src).toBe('https://example.com/film.mp4#t=0')
  },
}
