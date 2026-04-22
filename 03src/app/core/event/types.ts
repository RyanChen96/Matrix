export type EventType =
  | 'document:changed'
  | 'elements:added'
  | 'elements:updated'
  | 'elements:deleted'
  | 'selection:changed'
  | 'viewport:changed'

export interface EventCallback<T = any> {
  (data: T): void
}