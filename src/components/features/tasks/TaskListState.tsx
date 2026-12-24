'use client'

import * as React from 'react'

export type TaskListStateProps =
  | { state: 'loading' | 'empty' }
  | { state: 'error'; onRetry: () => void }

const panelStyle: React.CSSProperties = {
  border: '1px solid currentColor',
  borderRadius: '0.5rem',
  minWidth: 0,
  overflowWrap: 'anywhere',
  padding: '1rem',
}

export function TaskListState(props: TaskListStateProps) {
  if (props.state === 'error') {
    return (
      <div style={panelStyle}>
        <p role="alert">Gagal memuat tugas.</p>
        <button
          type="button"
          onClick={() => props.onRetry()}
          style={{ minWidth: 44, minHeight: 44, maxWidth: '100%', whiteSpace: 'normal' }}
        >
          Coba Lagi
        </button>
      </div>
    )
  }

  return (
    <div role="status" style={panelStyle}>
      {props.state === 'loading' ? (
        <>
          <p>Memuat tugas...</p>
          <div
            aria-hidden="true"
            style={{
              backgroundColor: 'currentColor',
              borderRadius: '0.25rem',
              height: '2rem',
              opacity: 0.15,
              width: '100%',
            }}
          />
        </>
      ) : (
        <p>Tidak ada tugas dalam 7 hari ke depan</p>
      )}
    </div>
  )
}
