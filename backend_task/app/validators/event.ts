import vine from '@vinejs/vine'
import { DateTime } from 'luxon'

export const paginateEventValidator = vine.compile(
  vine.object({
    page: vine.number().positive().optional(),
    limit: vine.number().positive().range([1,4]).optional()
  })
)

export const createEventValidator = vine.compile(
  vine.object({
    title: vine.string().trim().minLength(3).maxLength(100),
    description: vine.string().trim().minLength(10).maxLength(255),
    capacity: vine.number().positive().min(1),
    price: vine.number().min(0),
    date: vine.date().transform((value) => DateTime.fromJSDate(value))
  })
)
export const editEventValidator = vine.compile(
  vine.object({
    id: vine.number(),
    title: vine.string().trim().minLength(3).maxLength(100).optional(),
    description: vine.string().trim().optional(),
    capacity: vine.number().positive().min(1).optional(),
    price: vine.number().min(0).optional(),
    date: vine.date().transform((value) => DateTime.fromJSDate(value)).optional()
  })
)