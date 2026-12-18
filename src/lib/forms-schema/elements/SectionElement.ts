import Joi from 'joi'
import {
  baseSchemas,
  fullWidthSchemas,
  label,
  hint,
  conditionallyShowSchemas,
  customCssClasses,
  hintPosition,
} from '../property-schemas.js'
import elementSchema from '../element-schema.js'

export const type = 'section'

const schema: Joi.ObjectSchema = Joi.object({
  ...baseSchemas,
  ...fullWidthSchemas,
  label,
  hint,
  hintPosition,
  ...conditionallyShowSchemas,
  isCollapsed: Joi.boolean().default(false),
  elements: Joi.array()
    .items(
      Joi.custom((value) => {
        if (!value) return
        const result = elementSchema.validate(value)
        if (result.error) {
          throw result.error
        }
        return result.value
      }),
    )
    .required()
    .min(1)
    .unique('name', { ignoreUndefined: true })
    .unique('id'),
  customCssClasses,
  canCollapseFromBottom: Joi.boolean(),
})
export default schema
