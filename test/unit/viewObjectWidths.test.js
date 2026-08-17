import {describe, expect, it, vi} from 'vitest'

import {GrampsjsViewObjectsBase} from '../../src/views/GrampsjsViewObjectsBase.js'

if (!customElements.get('test-view-object-widths')) {
  customElements.define('test-view-object-widths', GrampsjsViewObjectsBase)
}

describe('object list column widths', () => {
  it('persists widths by list and column', () => {
    const view = document.createElement('test-view-object-widths')
    view._objectsName = 'people'
    view.appState = {
      settings: {columnWidths: {events: {date: 120}}},
      updateSettings: vi.fn(settings => {
        view.appState.settings = {...view.appState.settings, ...settings}
      }),
    }

    view._handleColumnWidthChanged({
      detail: {key: 'surname', width: 240},
    })

    expect(view.appState.settings.columnWidths).toEqual({
      events: {date: 120},
      people: {surname: 240},
    })
  })
})
