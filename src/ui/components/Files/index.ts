import { createElement, type ReactNode } from 'react'
import { Dropzone, FilePicker, UploadQueue } from './files'
import type { FileQueue } from './queue'

export type FileInputMode = 'button' | 'dropzone'
export type FileInputProps = {
  mode?: FileInputMode
  onFiles: (files: File[]) => void
  accept?: string
  multiple?: boolean
  label?: string
  children?: ReactNode
}

function FileInputRoot({ mode = 'button', children, ...props }: FileInputProps) {
  return mode === 'dropzone'
    ? createElement(Dropzone, props, children)
    : createElement(FilePicker, props)
}

const FileInput = Object.assign(FileInputRoot, { Button: FilePicker, Dropzone })

export { FileInput, UploadQueue, type FileQueue }
export { MediaCapture, type CaptureKind } from './capture'
export { Attachments, type AttachmentsProps, type Attachment, type SavedAttachment, type AttachmentLink } from './Attachments'
export { useFileQueue, useUploadItems, type Limits, type UploadItem } from './queue'
export type { Asset, UploadAdapter, UploadContext } from '../shared/contracts'
