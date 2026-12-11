import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { resolveCodexCommand } from '../lib/codex-command.ts'
import { codexReady } from '../lib/codex.ts'

test('Windows npm shim uses its Codex JavaScript entry and detects ChatGPT login', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'parle-codex-command-'))
  const shim = join(directory, 'codex.cmd')
  const entry = join(directory, 'node_modules', '@openai', 'codex', 'bin', 'codex.js')
  const previous = process.env.PARLE_CODEX_BIN
  try {
    await mkdir(join(directory, 'node_modules', '@openai', 'codex', 'bin'), { recursive: true })
    await writeFile(shim, '@echo off\r\n')
    await writeFile(entry, `if (process.argv[2] === 'login' && process.argv[3] === 'status') console.log('Logged in using ChatGPT')\n`)
    const command = resolveCodexCommand({ binary: 'codex', searchPath: directory, platform: 'win32', appData: '', localAppData: '' })
    assert.equal(command.file, process.execPath)
    assert.deepEqual(command.prefix, [entry])
    process.env.PARLE_CODEX_BIN = shim
    assert.equal(await codexReady(new Request('http://127.0.0.1:3210/api/status')), true)
  } finally {
    if (previous === undefined) delete process.env.PARLE_CODEX_BIN
    else process.env.PARLE_CODEX_BIN = previous
    await rm(directory, { recursive: true, force: true })
  }
})

test('CLI discovery honors PATH order and standard Unix command names', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'parle-codex-path-'))
  try {
    const executable = join(directory, 'codex')
    await writeFile(executable, '#!/bin/sh\nexit 0\n', { mode: 0o700 })
    const command = resolveCodexCommand({ binary: 'codex', searchPath: directory, platform: 'linux', home: directory })
    assert.equal(command.file, executable)
    assert.deepEqual(command.prefix, [])
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

test('Windows App execution alias is found outside PATH', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'parle-codex-alias-'))
  try {
    const aliasDirectory = join(directory, 'Microsoft', 'WindowsApps')
    await mkdir(aliasDirectory, { recursive: true })
    const alias = join(aliasDirectory, 'codex.exe')
    await writeFile(alias, '')
    const command = resolveCodexCommand({ binary: 'codex', searchPath: '', platform: 'win32', appData: '', localAppData: directory })
    assert.equal(command.file, alias)
    assert.deepEqual(command.prefix, [])
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

test('Windows standalone installer is found outside PATH', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'parle-codex-installer-'))
  try {
    const binDirectory = join(directory, 'Programs', 'OpenAI', 'Codex', 'bin')
    await mkdir(binDirectory, { recursive: true })
    const binary = join(binDirectory, 'codex.exe')
    await writeFile(binary, '')
    const command = resolveCodexCommand({ binary: 'codex', searchPath: '', platform: 'win32', appData: '', localAppData: directory })
    assert.equal(command.file, binary)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

test('Windows launcher Codex installation takes precedence over a stale PATH entry', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'parle-codex-local-'))
  const runtimeRoot = join(directory, 'runtime')
  const entry = join(runtimeRoot, 'codex', 'node_modules', '@openai', 'codex', 'bin', 'codex.js')
  try {
    await mkdir(join(directory, 'runtime', 'codex', 'node_modules', '@openai', 'codex', 'bin'), { recursive: true })
    await writeFile(entry, '')
    await writeFile(join(directory, 'codex.exe'), '')
    const command = resolveCodexCommand({ binary: 'codex', searchPath: directory, platform: 'win32',
      appData: '', localAppData: '', runtimeRoot })
    assert.equal(command.file, process.execPath)
    assert.deepEqual(command.prefix, [entry])
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})
