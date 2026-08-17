/*
People list view
*/

import {html} from 'lit'
import {GrampsjsViewObjectsBase} from './GrampsjsViewObjectsBase.js'
import {prettyTimeDiffTimestamp, personFilter, filterCounts} from '../util.js'
import '../components/GrampsjsFilterYears.js'
import '../components/GrampsjsFilterProperties.js'
import '../components/GrampsjsFilterTags.js'
import '../components/GrampsjsFilterPrivate.js'

function _ageAtDeath(birthDate, deathDate) {
  if (!birthDate || !deathDate) return null
  const by = String(birthDate).match(/\b(\d{4})\b/)
  const dy = String(deathDate).match(/\b(\d{4})\b/)
  if (!by || !dy) return null
  const age = parseInt(dy[1], 10) - parseInt(by[1], 10)
  return age >= 0 ? age : null
}

function _nameType(name) {
  return name?.type?.string || name?.type || ''
}

function _surname(name, separator = '') {
  return (name?.surname_list || [])
    .map(surname =>
      [surname?.prefix, surname?.surname, surname?.connector]
        .filter(Boolean)
        .join(separator)
    )
    .filter(Boolean)
    .join(separator)
}

function _formatName(name, familyFirst) {
  const familyName = _surname(name, familyFirst ? '' : ' ')
  const givenName = name?.first_name || ''
  if (familyFirst) return `${familyName}${givenName}`
  return [givenName, familyName].filter(Boolean).join(' ')
}

export function alternateNameColumnKey(type) {
  // Preserve the key used by the original proof-of-concept column so existing
  // user settings continue to work.
  if (type === 'Traditional Chinese Name') return 'traditionalChineseName'
  return `alternateName:${type}`
}

export function alternateNamesByType(person, type) {
  const familyFirst = type === 'Traditional Chinese Name'
  return (person?.alternate_names || [])
    .filter(name => _nameType(name) === type)
    .map(name => _formatName(name, familyFirst))
    .filter(Boolean)
    .join('; ')
}

function _alternateNameColumn(type) {
  return {
    name: type,
    key: alternateNameColumnKey(type),
    alternateNameType: type,
    group: 'Alternate Names',
    defaultVisible: false,
  }
}

function _uniqueSorted(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b))
}

export class GrampsjsViewPeople extends GrampsjsViewObjectsBase {
  constructor() {
    super()
    this._columns = [
      {name: 'Gramps ID', key: 'grampsId', sortKey: 'gramps_id'},
      {name: 'Surname', key: 'surname', sortKey: 'surname'},
      {name: 'Given name', key: 'given'},
      {name: 'Birth Date', key: 'birth', sortKey: 'birth'},
      {name: 'Birth Place', key: 'birthPlace', defaultVisible: false},
      {
        name: 'Death Date',
        key: 'death',
        sortKey: 'death',
      },
      {name: 'Death Place', key: 'deathPlace', defaultVisible: false},
      {name: 'Age at death', key: 'age', defaultVisible: false},
      {name: 'Last changed', key: 'change', sortKey: 'change'},
    ]
    this._standardColumns = this._columns
    this._alternateNameTypes = []
    this._objectsName = 'people'
  }

  firstUpdated() {
    super.firstUpdated()
    this._loadAlternateNameColumns()
  }

  async _loadAlternateNameColumns() {
    const response = await this.appState.apiGet('/api/types/')
    if (!('data' in response)) return
    this._setAlternateNameTypes(response.data?.custom?.name_types || [])
  }

  _setAlternateNameTypes(types) {
    this._alternateNameTypes = _uniqueSorted(types)
    this._columns = [
      ...this._standardColumns,
      ...this._alternateNameTypes.map(_alternateNameColumn),
    ]
    this._data = this._rawData.map(row => this._formatRow(row))
  }

  get _supportsMerge() {
    return true
  }

  get _fetchUrl() {
    return `/api/people/?locale=${
      this.appState.i18n.lang || 'en'
    }&profile=self&keys=gramps_id,profile,alternate_names,change,handle`
  }

  // eslint-disable-next-line class-methods-use-this
  _getItemPath(item) {
    return `person/${item.grampsId}`
  }

  // eslint-disable-next-line class-methods-use-this
  _getAddPath() {
    return 'new_person'
  }

  _formatRow(row) {
    const birthDate = row?.profile?.birth?.date
    const deathDate = row?.profile?.death?.date
    const formatted = {
      grampsId: row.gramps_id,
      surname: row?.profile?.name_surname,
      given: row?.profile?.name_given,
      birth: birthDate,
      birthPlace: row?.profile?.birth?.place_name,
      death: deathDate,
      deathPlace: row?.profile?.death?.place_name,
      age: _ageAtDeath(birthDate, deathDate),
      change: prettyTimeDiffTimestamp(row.change, this.appState.i18n.lang),
    }
    for (const type of this._alternateNameTypes) {
      formatted[alternateNameColumnKey(type)] = alternateNamesByType(row, type)
    }
    return formatted
  }

  renderFilters() {
    return html`
      <grampsjs-filter-years
        .appState="${this.appState}"
        label="Birth year"
        rule="HasBirth"
      >
      </grampsjs-filter-years>
      <grampsjs-filter-years
        .appState="${this.appState}"
        label="Death year"
        rule="HasDeath"
      >
      </grampsjs-filter-years>

      <grampsjs-filter-properties
        .appState="${this.appState}"
        .props="${personFilter}"
      ></grampsjs-filter-properties>

      <grampsjs-filter-properties
        hasCount
        .appState="${this.appState}"
        .props="${filterCounts.people}"
        label="${this._('Associations')}"
      ></grampsjs-filter-properties>

      <grampsjs-filter-tags .appState="${this.appState}"></grampsjs-filter-tags>

      <grampsjs-filter-private
        .appState="${this.appState}"
        rule="PeoplePrivate"
        publicRule="PeoplePublic"
      ></grampsjs-filter-private>
    `
  }
}

window.customElements.define('grampsjs-view-people', GrampsjsViewPeople)
