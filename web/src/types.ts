export type Category = 'app' | 'world'
export type Info = {
  id: string
  title: string
  kind: Category
  current: number
  updated: string
  cover: string
  archived: boolean
}
export type Status = {
  model: string | null
  database: string
  retrieval: string
  usage?: null | { tasks: number; requests: number; task_limit: number; request_limit: number }
}
export type Reference = { name: string; place: string }
export type Step = { key: string; title: string; detail: string; done: boolean; refs?: Reference[] }
export type Version = {
  n: number
  message: string
  summary: string
  origin: string
  created: string
  steps: Step[]
}
export type Doc = { id: string; name: string; size: number }
export type RecordData = Record<string, unknown>
export type Constraint = {
  field: string
  kind: string
  minimum?: number | null
  maximum?: number | null
  required?: boolean
  unique?: boolean
}
export type Interaction = {
  action: 'click' | 'fill' | 'select' | 'see' | 'absent'
  label: string
  value?: string
}
export type Artifact = {
  images?: Record<string, string>
  constraints?: Constraint[]
  name: string
  summary: string
  jsx: string
  css: string
  js: string
  initial: RecordData
  pricing: { minimum: number; reduction: number }
  checks: { title: string; click: string; expect: string; actions?: Interaction[]; mobile?: boolean }[]
}
export type Pending = {
  id: string
  base: number
  status: 'running' | 'plan' | 'failed' | 'cancelled'
  task: Task
  outcome?: { plan: string[]; refs: Reference[] }
  error?: string
  steps?: Step[]
}
export type Full<T = Artifact> = Info & {
  pending?: Pending
  versions: Version[]
  files: Record<string, string>
  payload: T
  memory: string
  documents: Doc[]
}
export type Task = {
  prompt: string
  cloud: boolean
  only_plan: boolean
  template?: string
  approved?: string[]
  include_docs?: boolean
  team?: boolean
  research?: boolean
}
export type Signal =
  | { type: 'start'; id: string }
  | ({ type: 'step' } & Step)
  | { type: 'plan'; plan: string[]; refs: Reference[] }
  | { type: 'error'; message: string }
  | { type: 'done'; n: number }
export type AppData = { data: RecordData; revision: number }
