import Joi from 'joi'
import {
  htmlString,
  CUSTOM_OPTION_TYPE,
  SEARCH_OPTION_TYPE,
  optionTypes,
  DYNAMIC_OPTION_TYPE,
  FRESHDESK_FIELD_OPTION_TYPE,
} from './common.js'

export const id = Joi.string().required()
export const name = Joi.string().required().trim()
export const label = Joi.string().required()
export const meta = Joi.string().custom((value) => {
  JSON.parse(value)
  return value
})

/**
 * This property is spread onto every element schema. Any new properties that
 * will be on ALL elements can be safely added here.
 */
export const baseSchemas = {
  id,
  meta,
  isHidden: Joi.boolean(),
  hiddenFrom: Joi.when('isHidden', {
    is: true,
    then: Joi.array()
      .items(Joi.string().valid('SUBMITTER', 'APPROVER'))
      .unique()
      .min(1),
    otherwise: Joi.any().strip(),
  }),
  columnSpan: Joi.number().valid(4, 6, 8),
}

/**
 * Spread after `baseSchemas` on elements that are always full width and cannot
 * be resized.
 */
export const fullWidthSchemas = {
  columnSpan: Joi.any().strip(),
}

export const hint = htmlString

export const hintPosition = Joi.string()
  .custom((value, helpers) => {
    if (!value) {
      return 'TOOLTIP'
    }

    if (value === 'BELOW_LABEL' || value === 'TOOLTIP') {
      return value
    }

    return helpers.error('string.hintPosition')
  })
  .messages({
    'string.hintPosition': '{{#label}} must be one of [BELOW_LABEL, TOOLTIP]',
  })

const required = Joi.bool().default(false)
const requiredMessage = Joi.string().trim()

export const requiredSchemas = {
  required,
  requiredMessage,
}

const readOnly = Joi.bool().default(false)

export const readOnlySchemas = {
  readOnly,
}

export const placeholderValue = Joi.string()

export const buttons = Joi.boolean().default(false)

const optionsType = Joi.string()
  .default(CUSTOM_OPTION_TYPE)
  .when('type', {
    is: 'autocomplete',
    then: Joi.valid(...optionTypes, SEARCH_OPTION_TYPE),
    otherwise: Joi.valid(...optionTypes),
  })

const dynamicOptionSetId = Joi.when('optionsType', {
  is: DYNAMIC_OPTION_TYPE,
  then: Joi.number().required(),
  otherwise: Joi.any().strip(),
})
const options = Joi.when('optionsType', {
  is: CUSTOM_OPTION_TYPE,
  then: Joi.array()
    .unique('id')
    .items(
      Joi.object().keys({
        id: Joi.string().required(),
        value: Joi.string().required().trim(),
        label: Joi.string().required(),
        colour: Joi.string()
          .allow(null, '')
          .regex(/^#(?:[A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$/),
        attributes: Joi.array().items(
          Joi.object().keys({
            optionIds: Joi.array().required().items(Joi.string()),
            elementId: Joi.string().required(),
          }),
        ),
        displayAlways: Joi.boolean().default(false),
        imageUrl: Joi.string().uri(),
      }),
    )
    .required(),
  otherwise: Joi.any().strip(),
})
const attributesMapping = Joi.when('optionsType', {
  is: DYNAMIC_OPTION_TYPE,
  then: Joi.array().items(
    Joi.object().keys({
      elementId: Joi.string().required(),
      attribute: Joi.string().required(),
    }),
  ),
  otherwise: Joi.any().strip(),
})
const conditionallyShowOptions = Joi.when('type', {
  is: Joi.valid('checkboxes', 'radio', 'select', 'autocomplete', 'compliance'),
  then: Joi.boolean().default(false),
  otherwise: Joi.any().strip(),
})
const conditionallyShowOptionsElementIds = Joi.when('optionsType', {
  is: CUSTOM_OPTION_TYPE,
  then: Joi.array().items(Joi.string().required()),
  otherwise: Joi.any().strip(),
})
const requiresAllConditionallyShowOptionsPredicates = Joi.when(
  'conditionallyShowOptions',
  {
    is: true,
    then: Joi.boolean().default(false),
    otherwise: Joi.any().strip(),
  },
)
const freshdeskFieldName = Joi.when('optionsType', {
  is: FRESHDESK_FIELD_OPTION_TYPE,
  then: Joi.string().required(),
  otherwise: Joi.any().strip(),
})
export const defaultValueOptionsSingle = Joi.when('optionsType', {
  is: Joi.invalid(DYNAMIC_OPTION_TYPE, FRESHDESK_FIELD_OPTION_TYPE),
  then: Joi.string(),
  otherwise: Joi.string(),
})
export const defaultValueOptionsMultiple = Joi.when('optionsType', {
  is: Joi.invalid(DYNAMIC_OPTION_TYPE, FRESHDESK_FIELD_OPTION_TYPE),
  then: Joi.array().items(Joi.string()),
  otherwise: Joi.array().items(Joi.string()),
})

export const optionsSchemas = {
  optionsType,
  dynamicOptionSetId,
  options,
  attributesMapping,
  conditionallyShowOptions,
  conditionallyShowOptionsElementIds,
  requiresAllConditionallyShowOptionsPredicates,
  freshdeskFieldName,
}

const conditionallyShow = Joi.bool().default(false)

const requiresAllConditionallyShowPredicates = Joi.when('conditionallyShow', {
  is: true,
  then: Joi.bool().default(false),
  otherwise: Joi.any().strip(),
})

const ConditionalPredicateFormElementBaseSchema = Joi.object().keys({
  elementId: Joi.string().required(),
  type: Joi.string()
    .default('OPTIONS')
    .valid(
      'OPTIONS',
      'NUMERIC',
      'VALUE',
      'BETWEEN',
      'FORM',
      'ADDRESS_PROPERTY',
    ),
  optionIds: Joi.when('type', {
    is: Joi.valid('OPTIONS'),
    then: Joi.array().min(1).items(Joi.string()).required(),
    otherwise: Joi.any().strip(),
  }),
  operator: Joi.when('type', {
    is: Joi.valid('NUMERIC'),
    then: Joi.string().valid('>', '>=', '===', '!==', '<=', '<').required(),
    otherwise: Joi.any().strip(),
  }),
  compareWith: Joi.when('type', {
    is: Joi.valid('NUMERIC'),
    then: Joi.valid('ELEMENT', 'VALUE'),
    otherwise: Joi.any().strip(),
  }),
  value: Joi.when('type', {
    is: Joi.valid('NUMERIC'),
    then: Joi.when('compareWith', {
      is: Joi.valid('ELEMENT').required(),
      then: Joi.string().required(),
      otherwise: Joi.number().required(),
    }),
    otherwise: Joi.any().strip(),
  }),
  hasValue: Joi.when('type', {
    is: Joi.valid('VALUE'),
    then: Joi.boolean().required(),
    otherwise: Joi.any().strip(),
  }),
  min: Joi.when('type', {
    is: Joi.valid('BETWEEN'),
    then: Joi.number().required(),
    otherwise: Joi.any().strip(),
  }),
  max: Joi.when('type', {
    is: Joi.valid('BETWEEN'),
    then: Joi.number()
      .min(Joi.ref('min', { render: true }))
      .required(),
    otherwise: Joi.any().strip(),
  }),
  predicate: Joi.when('type', {
    is: Joi.valid('FORM'),
    then: Joi.link('#ConditionalPredicateFormElementSchema'),
    otherwise: Joi.any().strip(),
  }),
  definition: Joi.when('type', {
    is: Joi.valid('ADDRESS_PROPERTY'),
    then: Joi.object()
      .keys({
        property: Joi.string().valid('IS_PO_BOX_ADDRESS', 'STATE_EQUALITY'),
        value: Joi.when('property', {
          switch: [
            {
              is: Joi.valid('IS_PO_BOX_ADDRESS'),
              then: Joi.boolean().required(),
            },
            {
              is: Joi.valid('STATE_EQUALITY'),
              then: Joi.string()
                .valid(
                  'NSW',
                  'VIC',
                  'QLD',
                  'SA',
                  'WA',
                  'TAS',
                  'ACT',
                  'NT',
                  'OT',
                )
                .required(),
            },
          ],
        }),
      })
      .required(),
  }),
})

/**
 * Form element / page / enableSubmission predicates. Does not allow
 * `SUBMISSION_TIMESTAMP` (see `@oneblink/types`
 * `FormElementConditionalPredicate`).
 */
export const ConditionalPredicateFormElementSchema = Joi.object()
  .keys({
    type: Joi.string().valid('REPEATABLESET'),
    repeatableSetPredicate: Joi.when('type', {
      is: Joi.valid('REPEATABLESET'),
      then: ConditionalPredicateFormElementBaseSchema,
      otherwise: Joi.any().strip(),
    }),
  })
  .concat(ConditionalPredicateFormElementBaseSchema)
  .id('ConditionalPredicateFormElementSchema')

const ConditionalPredicateDateValueSchema = Joi.object({
  compareWith: Joi.string().valid('VALUE', 'ELEMENT').required(),
  value: Joi.when('compareWith', {
    is: 'VALUE',
    then: Joi.string().isoDate().required(),
    otherwise: Joi.any().strip(),
  }),
  elementId: Joi.when('compareWith', {
    is: 'ELEMENT',
    then: Joi.string().required(),
    otherwise: Joi.any().strip(),
  }),
  daysOffset: Joi.number().integer(),
})

/**
 * Evaluate against the form submission timestamp. Allowed on workflow events
 * and approval steps only (`ConditionalPredicate` in `@oneblink/types`).
 */
export const ConditionalPredicateSubmissionTimestampSchema = Joi.alternatives([
  ConditionalPredicateDateValueSchema.keys({
    type: Joi.string().valid('SUBMISSION_TIMESTAMP').required(),
    operator: Joi.string().valid('AFTER', 'BEFORE').required(),
  }),
  Joi.object({
    type: Joi.string().valid('SUBMISSION_TIMESTAMP').required(),
    operator: Joi.string().valid('BETWEEN').required(),
    min: ConditionalPredicateDateValueSchema.required(),
    max: ConditionalPredicateDateValueSchema.required(),
  }),
])

/**
 * Full conditional predicate schema including `SUBMISSION_TIMESTAMP`. Matches
 * `ConditionalPredicate` in `@oneblink/types`.
 */
export const ConditionalPredicateSchema = Joi.alternatives([
  ConditionalPredicateSubmissionTimestampSchema,
  ConditionalPredicateFormElementSchema,
])

export const conditionallyShowPredicates = Joi.when('conditionallyShow', {
  is: true,
  then: Joi.array()
    .min(1)
    .items(ConditionalPredicateFormElementSchema)
    .required(),
  otherwise: Joi.any().strip(),
})

// Data lookup configuration
const isDataLookup = Joi.boolean().default(false)
const dataLookupId = Joi.when('isDataLookup', {
  is: true,
  then: Joi.number().required(),
  otherwise: Joi.any().strip(),
})

// Element lookup configuration
const isElementLookup = Joi.boolean().default(false)

const elementLookupId = Joi.when('isElementLookup', {
  is: true,
  then: Joi.number().required(),
  otherwise: Joi.any().strip(),
})

const lookupButton = Joi.object({
  icon: Joi.string(),
  label: Joi.string(),
})

export const lookupSchemas = {
  isDataLookup,
  dataLookupId,
  isElementLookup,
  elementLookupId,
  lookupButton,
}

export const conditionallyShowSchemas = {
  conditionallyShow,
  requiresAllConditionallyShowPredicates,
  conditionallyShowPredicates,
}

export const storageType = Joi.string()
  .custom((value, helpers) => {
    // Need to keep this here so that we still allow old forms to
    // be saved without throwing validation errors
    if (value === 'legacy') {
      return 'private'
    }

    if (value === 'private' || value === 'public') {
      return value
    }

    return helpers.error('string.storageType')
  })
  .messages({
    'string.storageType': '{{#label}} must be one of [public, private]',
  })

const regexPattern = Joi.string().custom((value) => {
  if (!value) return
  try {
    // eslint-disable-next-line security/detect-non-literal-regexp -- compiling the user's pattern is how it is validated
    new RegExp(value)
    return value
  } catch {
    throw new Error('it was an invalid regex pattern')
  }
})
const regexFlags = Joi.when('regexPattern', {
  is: Joi.string().required(),
  then: Joi.string().regex(/^[dgimsuy]+$/),
  otherwise: Joi.any().strip(),
})
const regexMessage = Joi.string().when('regexPattern', {
  is: Joi.string().required(),
  then: Joi.required(),
  otherwise: Joi.any().strip(),
})

export const regexSchemas = {
  regexPattern,
  regexFlags,
  regexMessage,
}

export const canToggleAll = Joi.boolean().default(false)

export const customCssClasses = Joi.array().items(
  //regex from here https://stackoverflow.com/a/449000
  Joi.string().regex(/^-?[_a-z]+[_a-z0-9-]*$/i),
)

export const autocompleteAttributes = Joi.array().items(Joi.string())
