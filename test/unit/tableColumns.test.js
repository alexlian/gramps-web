import {describe, expect, it} from 'vitest'

import '../../src/components/GrampsjsTable.js'

describe('table column widths', () => {
  it('clamps manual widths to two thirds of the table', () => {
    const table = document.createElement('grampsjs-table')
    table._containerWidth = 900
    table.columnWidths = {}
    table._columnResize = {key: 'name', startX: 0, startWidth: 100}

    table._handleColumnResizeMove({clientX: 1000})

    expect(table.columnWidths.name).toBe(600)
  })

  it('enforces a practical minimum width', () => {
    const table = document.createElement('grampsjs-table')
    table._containerWidth = 900
    table.columnWidths = {}
    table._columnResize = {key: 'name', startX: 100, startWidth: 100}

    table._handleColumnResizeMove({clientX: 0})

    expect(table.columnWidths.name).toBe(80)
  })
})
