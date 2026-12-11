import { existsSync, openSync, readSync, closeSync } from 'node:fs'
import { homedir } from 'node:os'
import { delimiter, dirname, extname, isAbsolute, join } from 'node:path'

export type CodexCommand = { file: string; prefix: string[]; key: string }

type Discovery = {
  binary?: string
  searchPath?: string
  platform?: NodeJS.Platform
  home?: string
  appData?: string
  localAppData?: string
  runtimeRoot?: string
}

function nodeShebang(file: string) {
  try {
    const handle = openSync(file, 'r')
    const buffer = Buffer.alloc(256)
    try { return /^#!.*\bnode(?:\.exe)?(?:\s|$)/i.test(buffer.toString('utf8', 0, readSync(handle, buffer, 0, buffer.length, 0)).split('\n')[0]) }
    finally { closeSync(handle) }
  } catch { return false }
}

function fromFile(file: string, windows: boolean): CodexCommand | null {
  if (!existsSync(file)) return null
  const extension = extname(file).toLowerCase()
  if (windows && ['.cmd', '.bat', '.ps1'].includes(extension)) {
    // npm's Windows shims are scripts; execFile cannot run them without a shell.
    const npmEntry = join(dirname(file), 'node_modules', '@openai', 'codex', 'bin', 'codex.js')
    return existsSync(npmEntry) ? { file: process.execPath, prefix: [npmEntry], key: npmEntry } : null
  }
  if (['.js', '.mjs', '.cjs'].includes(extension) || (windows && !extension && nodeShebang(file))) {
    return { file: process.execPath, prefix: [file], key: file }
  }
  return { file, prefix: [], key: file }
}

export function resolveCodexCommand(options: Discovery = {}): CodexCommand {
  const binary = options.binary?.trim() || 'codex'
  const platform = options.platform ?? process.platform
  const windows = platform === 'win32'
  const home = options.home ?? homedir()
  const candidates = windows ? ['.exe', '.cmd', '.bat', '.ps1', ''] : ['']
  const explicit = isAbsolute(binary) || /[/\\]/.test(binary)
  const appData = options.appData ?? process.env.APPDATA
  const localAppData = options.localAppData ?? process.env.LOCALAPPDATA
  const runtimeRoot = options.runtimeRoot ?? process.env.PARLE_RUNTIME_DIR ??
    (process.env.PARLE_DATA_DIR ? join(process.env.PARLE_DATA_DIR, 'runtime') :
      localAppData ? join(localAppData, 'Parlé', 'runtime') : '')
  if (windows && !explicit && binary.toLowerCase() === 'codex' && runtimeRoot) {
    const localEntry = join(runtimeRoot, 'codex', 'node_modules', '@openai', 'codex', 'bin', 'codex.js')
    const localCommand = fromFile(localEntry, true)
    if (localCommand) return localCommand
  }
  const directories = explicit ? [''] : [
    ...(options.searchPath ?? process.env.PATH ?? '').split(delimiter).filter(Boolean),
    ...(windows
      ? [appData ? join(appData, 'npm') : '', localAppData ? join(localAppData, 'pnpm') : '',
        localAppData ? join(localAppData, 'Programs', 'OpenAI', 'Codex', 'bin') : '',
        localAppData ? join(localAppData, 'Microsoft', 'WindowsApps') : ''].filter(Boolean)
      : [join(home, '.local', 'bin'), '/usr/local/bin', '/usr/bin', ...(platform === 'darwin' ? ['/opt/homebrew/bin'] : [])]),
  ]
  for (const directory of directories) {
    const base = directory ? join(directory, binary) : binary
    for (const suffix of extname(base) ? [''] : candidates) {
      const command = fromFile(base + suffix, windows)
      if (command) return command
    }
  }
  return { file: binary, prefix: [], key: binary }
}
