'use client'

import { useState } from 'react'
import { TASK_FIXTURES, TASK_FIXTURE_NOW } from '@/components/features/tasks/fixtures'
import type { TaskActionFeedback } from '@/components/features/tasks/presentation'
import { TaskGroup } from '@/components/features/tasks/TaskGroup'
import { TaskListState } from '@/components/features/tasks/TaskListState'
import { groupTasks } from '@/lib/utils/group-tasks'

const listModes = {
  normal: 'Normal',
  loading: 'Loading',
  error: 'Error',
  empty: 'Empty',
} as const

const actionModes = {
  success: 'Sukses',
  pending: 'Tahan pending',
  error: 'Gagal',
} as const

const control = 'min-h-11 min-w-11 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium cursor-pointer hover:bg-slate-100 aria-pressed:border-indigo-700 aria-pressed:bg-indigo-700 aria-pressed:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-600 dark:hover:bg-slate-800 dark:aria-pressed:bg-indigo-700'

export default function RasyaPreview() {
  const [listMode, setListMode] = useState<keyof typeof listModes>('normal')
  const [actionMode, setActionMode] = useState<keyof typeof actionModes>('success')
  const [tasks, setTasks] = useState(TASK_FIXTURES)
  const [feedback, setFeedback] = useState<Record<string, TaskActionFeedback>>({})
  const groups = groupTasks(listMode === 'empty' ? [] : tasks, TASK_FIXTURE_NOW)
  const pendingTasks = tasks.filter((task) => feedback[task.id]?.status === 'pending')
  const completed = tasks.filter((task) => task.isCompleted).length

  function reset() {
    setTasks(TASK_FIXTURES)
    setFeedback({})
    setListMode('normal')
    setActionMode('success')
  }

  function applyAction(id: string, isCompleted: boolean, result: keyof typeof actionModes) {
    if (result === 'success') {
      setTasks((current) => current.map((task) =>
        task.id === id ? { ...task, isCompleted } : task
      ))
    }
    const outcome: TaskActionFeedback = result === 'success'
      ? { status: 'success', isCompleted }
      : { status: result }
    setFeedback((current) => ({ ...current, [id]: outcome }))
  }

  return (
    <main lang="id" className="min-h-screen bg-slate-50 font-sans text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <p className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-9 rounded-xl bg-indigo-700 p-1.5" fill="none" stroke="white" strokeWidth="1.7" strokeLinejoin="round">
              <path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14" />
            </svg>
            StudentHub
          </p>
          <button type="button" className={control} onClick={reset}>Reset fixture</button>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-9">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Tugas kuliah</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Kamis, 24 Desember 2026 · 10.00 WIB</p>
          </div>
          {listMode === 'normal' && (
            <div className="grid w-full gap-2 text-sm font-medium sm:w-56">
              <span>{completed} dari {tasks.length} tugas selesai</span>
              <progress aria-label="Tugas selesai" value={completed} max={tasks.length} className="h-2 w-full overflow-hidden rounded-full accent-indigo-700" />
            </div>
          )}
        </div>
        <div className="grid items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
          <aside aria-label="Kontrol preview" className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <p className="text-xs font-bold tracking-widest text-indigo-700 uppercase dark:text-indigo-300">Preview lokal</p>
            <fieldset className="min-w-0">
              <legend className="mb-2 text-sm font-semibold">Kondisi daftar</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
                {Object.entries(listModes).map(([mode, label]) => (
                  <button key={mode} type="button" className={control}
                    aria-pressed={listMode === mode}
                    onClick={() => setListMode(mode as keyof typeof listModes)}>
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>

            {listMode === 'normal' && (
              <fieldset className="min-w-0">
                <legend className="mb-2 text-sm font-semibold">Hasil klik tombol pada kartu</legend>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(actionModes).map(([mode, label]) => (
                    <button key={mode} type="button" className={control}
                      aria-pressed={actionMode === mode}
                      onClick={() => setActionMode(mode as keyof typeof actionModes)}>
                      {label}
                    </button>
                  ))}
                </div>
                {pendingTasks.map((task) => (
                  <div key={task.id} className="mt-3 flex flex-wrap items-center gap-2">
                    <span>{task.title}</span>
                    <button type="button" className={control} aria-label={`Sukses untuk ${task.title}`}
                      onClick={() => applyAction(task.id, !task.isCompleted, 'success')}>
                      Sukses
                    </button>
                    <button type="button" className={control} aria-label={`Gagal untuk ${task.title}`}
                      onClick={() => applyAction(task.id, !task.isCompleted, 'error')}>
                      Gagal
                    </button>
                  </div>
                ))}
              </fieldset>
            )}
          </aside>
          <div className="min-w-0">
            {listMode === 'loading' ? (
              <TaskListState state="loading" />
            ) : listMode === 'error' ? (
              <TaskListState state="error" onRetry={() => setListMode('normal')} />
            ) : groups.every((group) => group.tasks.length === 0) ? (
              <TaskListState state="empty" />
            ) : (
              <>
                <div role="status" className="mb-4 rounded-lg bg-emerald-100 p-3 text-sm text-emerald-900 empty:sr-only">
                  {tasks.filter((task) => task.isCompleted && feedback[task.id]?.status === 'success'
                    && !groups.some((group) => group.tasks.includes(task))
                  ).map((task) => (
                    <p key={task.id}>{task.title} selesai dan keluar dari daftar terlambat.</p>
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-8">
                  {groups.map((group) => (
                    <TaskGroup
                      key={group.key}
                      group={group}
                      actionFeedbackByTaskId={feedback}
                      onToggleComplete={(id, next) => applyAction(id, next, actionMode)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
