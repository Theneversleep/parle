export async function* readNdjson<T>(stream: ReadableStream<Uint8Array>): AsyncGenerator<T> {
  const reader = stream.getReader()
  const decoder = new TextDecoder()
  let remainder = ''
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) return
      remainder += decoder.decode(value, { stream: true })
      const lines = remainder.split('\n')
      remainder = lines.pop() ?? ''
      for (const line of lines) if (line) yield JSON.parse(line) as T
    }
  } finally {
    await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}
