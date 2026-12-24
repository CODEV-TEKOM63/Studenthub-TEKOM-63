'use client'

import * as React from 'react'
import { TaskCard } from './TaskCard'
import type { TaskCardProps } from './TaskCard'
import type { TaskActionFeedback, TaskGroupData, TaskGroupKey } from './presentation'

export type TaskGroupProps = {
  group: TaskGroupData
  actionFeedbackByTaskId?: Readonly<Partial<Record<string, TaskActionFeedback>>>
  onToggleComplete: TaskCardProps['onToggleComplete']
}

const GROUP_LABELS: Record<TaskGroupKey, string> = {
  overdue: 'Terlambat',
  today: 'Hari ini',
  tomorrow: 'Besok',
  thisWeek: 'Minggu ini',
}

export function TaskGroup({ group, actionFeedbackByTaskId, onToggleComplete }: TaskGroupProps) {
  const headingId = React.useId()

  return (
    <section aria-labelledby={headingId} style={{ minWidth: 0 }}>
      <h2 id={headingId}>{GROUP_LABELS[group.key]}</h2>
      {group.tasks.length === 0 ? (
        <p>Tidak ada tugas di kelompok ini.</p>
      ) : (
        <ul role="list" style={{ display: 'grid', gap: '0.75rem', listStyle: 'none', padding: 0 }}>
          {group.tasks.map((task) => (
            <li key={task.id} style={{ minWidth: 0 }}>
              <TaskCard
                task={task}
                actionFeedback={actionFeedbackByTaskId?.[task.id]}
                onToggleComplete={onToggleComplete}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
