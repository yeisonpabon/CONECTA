import { useEffect, useId, useRef } from 'react'

type Props = {
  title: string
  children: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ title, children, confirmLabel, onConfirm, onCancel }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const headingId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog
      className="confirm-dialog"
      ref={dialog}
      aria-labelledby={headingId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
    >
      <h2 id={headingId}>{title}</h2>
      <p id={descriptionId}>{children}</p>
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" className="button button-outline" onClick={onCancel} autoFocus>Cancelar</button>
        <button type="button" className="button button-primary" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </dialog>
  )
}
