import type { ReactNode } from 'react'
import { Workspace } from '../../components/workspace'

export default function ParleLayout({ children }: { children: ReactNode }) {
  return <Workspace>{children}</Workspace>
}
