interface TooLargeNoticeProps {
  message: string
}

export function TooLargeNotice({ message }: TooLargeNoticeProps) {
  return (
    <div className="mt-6 rounded-lg border border-dashed px-6 py-12 text-center select-none motion-safe:animate-rise">
      <p className="font-medium">{message}</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Go back and compare a shorter part of each draft.
      </p>
    </div>
  )
}
