'use client'

import * as React from 'react'
import { parseTimestamp } from '../../../lib/utils/task-timestamp'
import type { TaskActionFeedback, TaskCardData } from './presentation'

export type TaskCardProps = {
  task: TaskCardData
  actionFeedback?: TaskActionFeedback
  onToggleComplete: (taskId: string, nextIsCompleted: boolean) => void
}

const deadlineFormatter = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  dateStyle: 'long',
  timeStyle: 'short',
})

function getHttpUrl(value: string): string | null {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

export function TaskCard({ task, actionFeedback, onToggleComplete }: TaskCardProps) {
  const titleId = React.useId()
  let deadline: number | null = null
  try {
    deadline = parseTimestamp(task.dueAt, 'dueAt')
  } catch (error) {
    if (!(error instanceof RangeError)) throw error
  }
  const links = [...new Set(task.links.map(getHttpUrl))].filter(
    (url): url is string => url !== null,
  )
  const actionLabel = task.isCompleted ? 'Batalkan Selesai' : 'Tandai Selesai'
  const isPending = actionFeedback?.status === 'pending'
  let statusMessage = ''
  if (isPending) {
    statusMessage = 'Memproses perubahan status…'
  } else if (actionFeedback?.status === 'success') {
    statusMessage = actionFeedback.isCompleted
      ? 'Tugas berhasil ditandai selesai.'
      : 'Status selesai berhasil dibatalkan.'
  }

  return (
    <article
      aria-labelledby={titleId}
      style={{
        border: '1px solid currentColor',
        borderRadius: '0.5rem',
        minWidth: 0,
        overflowWrap: 'anywhere',
        padding: '1rem',
      }}
    >
      <h3 id={titleId}>{task.title}</h3>
      <p>{task.course.code} — {task.course.name}</p>
      <p>
        Tenggat:{' '}
        {deadline !== null ? (
          <time dateTime={task.dueAt}>{deadlineFormatter.format(deadline)} WIB</time>
        ) : 'Tidak tersedia'}
      </p>
      <p>Status: <strong>{task.isCompleted ? 'Selesai' : 'Belum selesai'}</strong></p>

      {links.length > 0 && (
        <ul aria-label="Tautan tugas">
          {links.map((url) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noopener noreferrer">
                {url} (buka di tab baru)
              </a>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        disabled={isPending}
        aria-label={`${actionLabel}: ${task.title}`}
        onClick={() => {
          if (!isPending) onToggleComplete(task.id, !task.isCompleted)
        }}
        style={{ minWidth: 44, minHeight: 44, maxWidth: '100%', whiteSpace: 'normal' }}
      >
        {actionLabel}
      </button>
      <div role="status">{statusMessage}</div>
      <div role="alert">
        {actionFeedback?.status === 'error' ? 'Gagal mengubah status tugas. Silakan coba lagi.' : ''}
      </div>
    </article>
  )
}
