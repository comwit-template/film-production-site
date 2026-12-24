import { cva } from 'class-variance-authority'

/** 링크와 버튼이 함께 쓰는 네모난 단추. */
export const frameButton = cva(
  'inline-flex h-13 items-center justify-center gap-2 rounded-none border px-6 text-[16px] font-semibold tracking-[-0.02em] transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-3',
  {
    variants: {
      tone: {
        ink: 'border-ink bg-ink text-white hover:bg-transparent hover:text-ink',
        line: 'border-ink text-ink hover:bg-ink hover:text-white',
        white: 'border-white bg-white text-ink hover:bg-transparent hover:text-white',
      },
    },
    defaultVariants: { tone: 'ink' },
  },
)
