import {describe, expect, it} from 'vitest'
import {
  alternateNameColumnKey,
  alternateNamesByType,
  GrampsjsViewPeople,
} from '../../src/views/GrampsjsViewPeople.js'

describe('people list alternate-name columns', () => {
  it('formats a Traditional Chinese name family-name first', () => {
    const person = {
      alternate_names: [
        {
          type: 'Traditional Chinese Name',
          first_name: '聿昆',
          surname_list: [{surname: '貝'}],
        },
      ],
    }

    expect(alternateNamesByType(person, 'Traditional Chinese Name')).toBe(
      '貝聿昆'
    )
  })

  it('returns an empty value when the requested name type is unavailable', () => {
    expect(alternateNamesByType({}, 'Traditional Chinese Name')).toBe('')
  })

  it('uses neutral given-name-first formatting for other custom types', () => {
    const person = {
      alternate_names: [
        {
          type: 'School Name',
          first_name: 'Ming',
          surname_list: [{surname: 'Chen'}],
        },
      ],
    }

    expect(alternateNamesByType(person, 'School Name')).toBe('Ming Chen')
  })

  it('preserves every matching name and all surname components', () => {
    const person = {
      alternate_names: [
        {
          type: {string: 'Traditional Chinese Name'},
          first_name: '小明',
          surname_list: [{surname: '歐陽'}, {surname: '陳'}],
        },
        {
          type: 'Traditional Chinese Name',
          first_name: '小华',
          surname_list: [{surname: '王'}],
        },
        {
          type: 'Birth Name',
          first_name: 'Xiaoming',
          surname_list: [{surname: 'Chen'}],
        },
      ],
    }

    expect(alternateNamesByType(person, 'Traditional Chinese Name')).toBe(
      '歐陽陳小明; 王小华'
    )
  })

  it('builds stable optional columns from unique custom name types', () => {
    const view = new GrampsjsViewPeople()
    view.appState = {i18n: {lang: 'en'}}
    view._rawData = [
      {
        gramps_id: 'I0001',
        profile: {},
        alternate_names: [
          {
            type: 'School Name',
            first_name: 'Ming',
            surname_list: [{surname: 'Chen'}],
          },
        ],
      },
    ]

    view._setAlternateNameTypes([
      'Traditional Chinese Name',
      'School Name',
      'School Name',
    ])

    expect(view._columns.slice(-2)).toEqual([
      expect.objectContaining({
        name: 'School Name',
        key: 'alternateName:School Name',
        group: 'Alternate Names',
        defaultVisible: false,
      }),
      expect.objectContaining({
        name: 'Traditional Chinese Name',
        key: 'traditionalChineseName',
      }),
    ])
    expect(view._data[0]['alternateName:School Name']).toBe('Ming Chen')
    expect(alternateNameColumnKey('Traditional Chinese Name')).toBe(
      'traditionalChineseName'
    )
  })
})
