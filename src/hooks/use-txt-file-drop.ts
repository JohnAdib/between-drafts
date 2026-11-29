import { useState } from "react"
import { useDropzone } from "react-dropzone"

const TEXT_FILES = { "text/plain": [".txt"] }
const LARGEST_FILE_BYTES = 1_000_000

export function useTxtFileDrop(
  onLoadFile: (text: string, fileName: string) => void
) {
  const [fileWasRefused, setFileWasRefused] = useState(false)
  const dismissRefusal = () => setFileWasRefused(false)

  const { getRootProps, getInputProps, open, isDragActive } = useDropzone({
    accept: TEXT_FILES,
    maxSize: LARGEST_FILE_BYTES,
    multiple: false,
    noClick: true,
    noKeyboard: true,
    noPaste: true,
    onDragEnter: dismissRefusal,
    onFileDialogOpen: dismissRefusal,
    onDrop: async ([file], refusedFiles) => {
      const refused = refusedFiles.length > 0 || !file
      setFileWasRefused(refused)
      if (!refused) onLoadFile(await file.text(), file.name)
    },
  })

  return {
    getRootProps,
    getInputProps,
    openFilePicker: open,
    isDraggingFile: isDragActive,
    fileWasRefused,
    dismissRefusal,
  }
}
