import Joi from 'joi'
import {
  baseSchemas,
  fullWidthSchemas,
  name,
  conditionallyShowSchemas,
  customCssClasses,
  readOnlySchemas,
} from '../property-schemas.js'

export const type = 'form'

export default Joi.object({
  ...baseSchemas,
  ...fullWidthSchemas,
  name,
  ...readOnlySchemas,
  formId: Joi.number().required(),
  ...conditionallyShowSchemas,
  customCssClasses,
})
