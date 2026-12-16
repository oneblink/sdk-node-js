import Joi from 'joi'
import {
  baseSchemas,
  fullWidthSchemas,
  name,
  conditionallyShowSchemas,
  customCssClasses,
} from '../property-schemas.js'

export const type = 'infoPage'

export default Joi.object({
  ...baseSchemas,
  ...fullWidthSchemas,
  name,
  ...conditionallyShowSchemas,
  formId: Joi.number().required(),
  customCssClasses,
})
