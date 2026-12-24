'use client'

import { ArrowDownIcon, ArrowUpIcon, PlusIcon } from '@comwit/ui/icons'
import { adminRoutes } from '@/lib/admin-routes'
import { ForesightLink as Link } from '@/lib/components/foresight-link'
import { Button } from '@/lib/components/ui/button'
import { Chip } from '@/lib/components/ui/chip'
import { EmptyState } from '@/lib/components/ui/empty-state'
import { Pager } from '@/lib/components/ui/pager'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { formatLength, HOME_WORKS, siteCopy } from '@/lib/site'
import { cn } from '@/lib/utils'
import { adminCardRaised, AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { useAdminWork } from '@/services/admin/state/work'

export default function Works() {
  const work = useAdminWork((state) => ({
    list: state.list.load({ page: state.page, limit: 20 }),
    isSaving: state.isSaving,
    actions: state.actions,
  }))
  const { items, page, totalPages } = work.list.data
  return (
    <AdminPage>
      <AdminPageHeader
        title="작업"
        description={`위에서부터 ${HOME_WORKS}편이 홈에 나와요. 화면에서는 짧은 것부터 놓여요.`}
        action={
          <Button asChild>
            <Link href={`${adminRoutes.works}/new`}>
              <PlusIcon />
              작업 등록
            </Link>
          </Button>
        }
      />
      {work.list.isLoading ? (
        <Skeleton className="h-96 w-full rounded-card" />
      ) : work.list.isError ? (
        <EmptyState title="작업을 불러오지 못했어요" description="잠시 뒤에 새로고침해 주세요." />
      ) : items.length ? (
        <ul
          className={cn(adminCardRaised, 'divide-y divide-border overflow-hidden')}
          aria-busy={work.list.isFetching}
        >
          {items.map((item, index) => (
            <li
              key={item.id}
              className="flex items-center pr-2 transition-colors hover:bg-accent sm:pr-4"
            >
              <Link
                href={`${adminRoutes.works}/${item.id}`}
                className="flex min-w-0 flex-1 items-center gap-4 p-3 sm:p-4"
              >
                <span className="flex shrink-0 gap-0.5 overflow-hidden rounded-control">
                  {item.cuts.slice(0, 3).map(({ image }, i) => (
                    <img
                      key={image.url}
                      src={image.thumb ?? image.url}
                      alt=""
                      width={image.width}
                      height={image.height}
                      className={cn('aspect-square w-16 object-cover sm:w-20', i && 'max-sm:hidden')}
                    />
                  ))}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2">
                    <span className="truncate text-body font-semibold">{item.title}</span>
                    {item.fictional ? (
                      <Chip size="sm" variant="soft" tone="neutral">
                        {siteCopy.work.fictional}
                      </Chip>
                    ) : null}
                    {item.published ? null : (
                      <Chip size="sm" variant="soft" tone="warning">
                        숨김
                      </Chip>
                    )}
                  </span>
                  <span className="block truncate text-body-sm text-muted-foreground">
                    {formatLength(item.seconds)} · {item.kind}
                    {item.video ? ' · 영상 있음' : ''}
                  </span>
                </span>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`${item.title} 위로`}
                disabled={work.isSaving || (page === 1 && index === 0)}
                onClick={() => work.actions.move(item.id, 'up')}
              >
                <ArrowUpIcon />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`${item.title} 아래로`}
                disabled={work.isSaving || (page === totalPages && index === items.length - 1)}
                onClick={() => work.actions.move(item.id, 'down')}
              >
                <ArrowDownIcon />
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="등록한 작업이 없어요"
          description="장면 사진이 한 장 있으면 등록할 수 있어요."
        />
      )}
      <Pager page={page} totalPages={totalPages} onChange={work.actions.setPage} />
    </AdminPage>
  )
}
