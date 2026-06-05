/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DiveContext, StoredSession } from '@/types'

const storageMocks = vi.hoisted(() => {
  const state: {
    storageErrorListener?: (op: string, error: unknown) => void
  } = {}

  return {
    state,
    clearStoredSession: vi.fn(),
    getContentBundleOverride: vi.fn(),
    getPreferences: vi.fn(),
    getStoredSession: vi.fn(),
    onStorageError: vi.fn((listener: (op: string, error: unknown) => void) => {
      state.storageErrorListener = listener
      return vi.fn()
    }),
    saveContentBundleOverride: vi.fn(),
    savePreferences: vi.fn(),
    saveStoredSession: vi.fn(),
    clearContentBundleOverride: vi.fn(),
  }
})

vi.mock('@/lib/storage/db', () => storageMocks)

async function loadStore() {
  vi.resetModules()
  const module = await import('@/app/store')
  return module.useAppStore
}

function defaultContext(partial: Partial<DiveContext> = {}): DiveContext {
  return {
    diveType: null,
    coldWater: false,
    nightDive: false,
    photography: false,
    travel: false,
    training: false,
    rentalGear: false,
    ...partial,
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-06-05T05:00:00.000Z'))

  storageMocks.clearStoredSession.mockReset().mockResolvedValue(undefined)
  storageMocks.clearContentBundleOverride.mockReset().mockResolvedValue(undefined)
  storageMocks.getContentBundleOverride.mockReset().mockResolvedValue(undefined)
  storageMocks.getPreferences.mockReset().mockResolvedValue({ id: 'default' })
  storageMocks.getStoredSession.mockReset().mockResolvedValue(undefined)
  storageMocks.onStorageError.mockClear()
  storageMocks.saveContentBundleOverride.mockReset().mockResolvedValue(undefined)
  storageMocks.savePreferences.mockReset().mockResolvedValue(undefined)
  storageMocks.saveStoredSession.mockReset().mockResolvedValue(undefined)
  storageMocks.state.storageErrorListener = undefined

  document.documentElement.removeAttribute('lang')
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.style.colorScheme = ''
})

afterEach(() => {
  vi.useRealTimers()
})

describe('useAppStore orchestration', () => {
  it('does not generate a checklist without a dive type', async () => {
    const useAppStore = await loadStore()

    useAppStore.getState().generateChecklist()

    expect(useAppStore.getState().view).toBe('context')
    expect(useAppStore.getState().checklist).toBeNull()
    expect(storageMocks.savePreferences).not.toHaveBeenCalled()
    expect(storageMocks.saveStoredSession).not.toHaveBeenCalled()
  })

  it('generates and persists a context-specific checklist', async () => {
    const useAppStore = await loadStore()

    useAppStore.getState().setContext({ diveType: 'boat', rentalGear: true })
    useAppStore.getState().generateChecklist()

    const state = useAppStore.getState()
    const ids = state.checklist?.items.map((item) => item.id) ?? []

    expect(state.view).toBe('checklist')
    expect(ids).toContain('rental-mask-condition')
    expect(state.buddyCheck.stepsCompleted).toEqual([])
    expect(storageMocks.savePreferences).toHaveBeenCalledWith({
      lastContext: expect.objectContaining({ diveType: 'boat', rentalGear: true }),
      locale: 'en',
    })
    expect(storageMocks.saveStoredSession).toHaveBeenCalledWith({
      checklist: expect.objectContaining({
        generatedAt: '2026-06-05T05:00:00.000Z',
      }),
      buddyCheck: { stepsCompleted: [] },
    })
  })

  it('persists item toggles and resets checklist completion with buddy state', async () => {
    const useAppStore = await loadStore()

    useAppStore.getState().setContext({ diveType: 'boat' })
    useAppStore.getState().generateChecklist()
    const itemId = useAppStore.getState().checklist?.items[0]?.id
    expect(itemId).toBeTruthy()

    useAppStore.getState().toggleItem(itemId!)
    expect(
      useAppStore.getState().checklist?.items.find((item) => item.id === itemId)
        ?.completed,
    ).toBe(true)

    useAppStore.getState().completeBuddyStep('bcd')
    useAppStore.getState().resetChecklist()

    expect(useAppStore.getState().buddyCheck.stepsCompleted).toEqual([])
    expect(useAppStore.getState().checklist?.items.every((item) => !item.completed)).toBe(
      true,
    )
    expect(storageMocks.saveStoredSession).toHaveBeenLastCalledWith({
      checklist: expect.objectContaining({
        items: expect.arrayContaining([
          expect.objectContaining({ id: itemId, completed: false }),
        ]),
      }),
      buddyCheck: { stepsCompleted: [] },
    })
  })

  it('records buddy-check progress once and finishes into summary', async () => {
    const useAppStore = await loadStore()

    useAppStore.getState().setContext({ diveType: 'boat' })
    useAppStore.getState().generateChecklist()
    useAppStore.getState().completeBuddyStep('bcd')
    useAppStore.getState().completeBuddyStep('bcd')
    useAppStore.getState().finishBuddyCheck()

    expect(useAppStore.getState().buddyCheck).toEqual({
      stepsCompleted: ['bcd'],
      completedAt: '2026-06-05T05:00:00.000Z',
    })
    expect(useAppStore.getState().view).toBe('summary')
    expect(storageMocks.saveStoredSession).toHaveBeenLastCalledWith({
      checklist: expect.any(Object),
      buddyCheck: {
        stepsCompleted: ['bcd'],
        completedAt: '2026-06-05T05:00:00.000Z',
      },
    })
  })

  it('hydrates preferences, old contexts, and partial buddy sessions', async () => {
    const storedSession: Omit<StoredSession, 'updatedAt'> = {
      id: 'current',
      checklist: {
        context: defaultContext({ diveType: 'boat' }),
        generatedAt: '2026-06-04T10:00:00.000Z',
        items: [
          {
            id: 'mask',
            label: 'Mask',
            category: 'core-gear',
            completed: true,
          },
        ],
      },
      buddyCheck: { stepsCompleted: ['bcd'] },
    }

    storageMocks.getPreferences.mockResolvedValue({
      id: 'default',
      locale: 'ru',
      sunlightMode: true,
      lastContext: {
        diveType: 'shore',
        coldWater: false,
        nightDive: false,
        photography: false,
        travel: false,
        training: false,
      },
    })
    storageMocks.getStoredSession.mockResolvedValue(storedSession)

    const useAppStore = await loadStore()
    await useAppStore.getState().hydrate()

    const state = useAppStore.getState()

    expect(state.hydrated).toBe(true)
    expect(state.locale).toBe('ru')
    expect(state.context).toEqual(defaultContext({ diveType: 'shore' }))
    expect(state.view).toBe('buddy-check')
    expect(state.checklist?.items.find((item) => item.id === 'mask')?.completed).toBe(
      true,
    )
    expect(document.documentElement.lang).toBe('ru')
    expect(document.documentElement.dataset.theme).toBe('sunlight')
    expect(storageMocks.saveStoredSession).toHaveBeenCalledWith({
      checklist: expect.any(Object),
      buddyCheck: { stepsCompleted: ['bcd'] },
    })
  })

  it('marks storage as degraded when the storage layer reports a failure', async () => {
    const useAppStore = await loadStore()

    storageMocks.state.storageErrorListener?.('saveStoredSession', new Error('quota'))

    expect(useAppStore.getState().storageDegraded).toBe(true)
  })
})
