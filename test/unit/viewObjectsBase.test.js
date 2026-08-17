import {describe, expect, it, vi} from 'vitest'

import {GrampsjsViewObjectsBase} from '../../src/views/GrampsjsViewObjectsBase.js'

if (!customElements.get('test-view-objects-base')) {
  customElements.define('test-view-objects-base', GrampsjsViewObjectsBase)
}

function makeView(saved) {
  const view = document.createElement('test-view-objects-base')
  view._objectsName = 'people'
  view._columns = [
    {name: 'Surname', key: 'surname'},
    {name: 'Given name', key: 'given'},
    {name: 'Alternate name', key: 'alternate', defaultVisible: false},
  ]
  view.appState = {
    settings: {columns: {people: saved, events: ['date']}},
    updateSettings: vi.fn(settings => {
      view.appState.settings = {...view.appState.settings, ...settings}
    }),
  }
  return view
}

describe('object list column order', () => {
  it('uses the saved order for visible columns', () => {
    const view = makeView(['alternate', 'surname'])

    expect(view._visibleColumns.map(col => col.key)).toEqual([
      'alternate',
      'surname',
    ])
  })

  it('moves a visible column and preserves settings for other lists', () => {
    const view = makeView(['surname', 'given', 'alternate'])

    view._moveColumn('alternate', -1)
    view._moveColumn('alternate', -1)

    expect(view.appState.settings.columns).toEqual({
      people: ['alternate', 'surname', 'given'],
      events: ['date'],
    })
    expect(view.appState.updateSettings).toHaveBeenLastCalledWith(
      {
        columns: {
          people: ['alternate', 'surname', 'given'],
          events: ['date'],
        },
      },
      true
    )
  })

  it('appends a newly enabled column to the visible order', () => {
    const view = makeView(['given', 'surname'])

    view._toggleColumn('alternate', true)

    expect(view.appState.settings.columns.people).toEqual([
      'given',
      'surname',
      'alternate',
    ])
  })

  it('does not move a column past either end', () => {
    const view = makeView(['surname', 'given'])

    view._moveColumn('surname', -1)
    view._moveColumn('given', 1)

    expect(view.appState.updateSettings).not.toHaveBeenCalled()
  })

  it('moves a dragged column to the drop target', () => {
    const view = makeView(['surname', 'given', 'alternate'])
    view._draggedColumnKey = 'alternate'
    const event = {preventDefault: vi.fn()}

    view._handleColumnDrop(event, 'surname')

    expect(event.preventDefault).toHaveBeenCalled()
    expect(view.appState.settings.columns.people).toEqual([
      'alternate',
      'surname',
      'given',
    ])
    expect(view._draggedColumnKey).toBe('')
  })

  it('supports keyboard reordering from the drag handle', () => {
    const view = makeView(['surname', 'given'])
    const event = {key: 'ArrowUp', preventDefault: vi.fn()}

    view._handleColumnReorderKeydown(event, 'given')

    expect(event.preventDefault).toHaveBeenCalled()
    expect(view.appState.settings.columns.people).toEqual(['given', 'surname'])
  })
})
