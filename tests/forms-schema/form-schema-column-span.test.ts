import { describe, test, expect } from 'vitest'
import { elementSchema } from '../../src/lib/forms-schema'
import { validateWithFormSchema } from '../../src/lib/forms-validation'

const textElement = {
  id: 'a5289278-5cb4-4103-90b6-f67ffe84dee7',
  type: 'text',
  name: 'text',
  label: 'Text',
}

const sectionElement = {
  id: 'b5289278-5cb4-4103-90b6-f67ffe84dee7',
  type: 'section',
  label: 'Section',
  elements: [{ ...textElement, columnSpan: 6 }],
}

const repeatableSetElement = {
  id: 'c5289278-5cb4-4103-90b6-f67ffe84dee7',
  type: 'repeatableSet',
  name: 'repeatableSet',
  label: 'Repeatable Set',
  elements: [{ ...textElement, columnSpan: 6 }],
}

describe('columnSpan form element property', () => {
  test.each([4, 6, 8])('should keep a columnSpan of %s', (columnSpan) => {
    const { error, value } = elementSchema.validate({
      ...textElement,
      columnSpan,
    })
    expect(error).toBeFalsy()
    expect(value.columnSpan).toBe(columnSpan)
  })

  test.each([0, 3, 5, 6.5, 12, 'half', null])(
    'should reject a columnSpan of %s',
    (columnSpan) => {
      const { error } = elementSchema.validate({ ...textElement, columnSpan })
      expect(error?.message).toContain('"columnSpan" must be one of [4, 6, 8]')
    },
  )

  test('should not default columnSpan', () => {
    const { error, value } = elementSchema.validate(textElement)
    expect(error).toBeFalsy()
    expect(value).not.toHaveProperty('columnSpan')
  })

  test.each([
    sectionElement,
    repeatableSetElement,
    {
      id: 'd5289278-5cb4-4103-90b6-f67ffe84dee7',
      type: 'form',
      name: 'form',
      formId: 1,
    },
    {
      id: 'e5289278-5cb4-4103-90b6-f67ffe84dee7',
      type: 'infoPage',
      name: 'infoPage',
      formId: 1,
    },
  ])('should strip columnSpan from $type elements', (element) => {
    const { error, value } = elementSchema.validate({
      ...element,
      columnSpan: 6,
    })
    expect(error).toBeFalsy()
    expect(value.type).toBe(element.type)
    expect(value).not.toHaveProperty('columnSpan')
  })

  test.each([sectionElement, repeatableSetElement])(
    'should keep columnSpan on elements nested in $type elements',
    (element) => {
      const { error, value } = elementSchema.validate(element)
      expect(error).toBeFalsy()
      expect(value.elements[0].columnSpan).toBe(6)
    },
  )

  test('should strip columnSpan from pages and keep it on their elements', () => {
    const result = validateWithFormSchema({
      name: 'Columns',
      formsAppEnvironmentId: 1,
      formsAppIds: [1],
      organisationId: '59cc888b8969af000fb50ddb',
      postSubmissionAction: 'FORMS_LIBRARY',
      isMultiPage: true,
      elements: [
        {
          id: 'f5289278-5cb4-4103-90b6-f67ffe84dee7',
          type: 'page',
          label: 'Page',
          columnSpan: 6,
          elements: [{ ...textElement, columnSpan: 6 }],
        },
      ],
    })
    if (!result.success) throw result.error
    expect(result.data.elements[0]).not.toHaveProperty('columnSpan')
    expect(result.data.elements[0]).toHaveProperty('elements.0.columnSpan', 6)
  })
})
