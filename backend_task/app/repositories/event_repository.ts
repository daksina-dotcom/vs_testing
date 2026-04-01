import Event from '#models/event'
import Ticket from '#models/ticket'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'

export default class EventRepository {
  async getAll(page: number, limit: number) {
    const eventData = await Event.query()
      .withCount('tickets')
      .orderBy('title')
      .paginate(page, limit)

    const serialized = eventData.toJSON()
    const data = serialized.data.map((event: any) => {
      return {
        ...event.serialize(),
        tickets_count: Number(event.$extras.tickets_count || 0),
      }
    })

    return {
      data,
      meta: serialized.meta,
    }
  }

  async create(data: any, userId: number) {
    const existing = await Event.findBy('title', data.title)
    if (existing) {
      const error = new Exception('This event title is already in use', {
        status: 409,
        code: 'E_TITLE_DUPLICATION',
      })
      ;(error as any).meta = { success: false }
      throw error
    }
    return await Event.create({
      ...data,
      userId: userId,
    })
  }

async update(event: Event, data: any) {
  if (data.title && data.title !== event.title) {
    const existing = await Event.query()
      .where('title', data.title)
      .whereNot('id', event.id)
      .first()
      
    if (existing) {
      const error = new Exception('This title is already taken by another event', {
        status: 422,
        code: 'E_TITLE_DUPLICATION',
      })
      ;(error as any).meta = { success: false }
      throw error
    }
  }

  if (data.capacity) {
    await event.loadCount('tickets')
    const sold = Number(event.$extras.tickets_count || 0)

    if (data.capacity < sold) {
      const error = new Exception(`Cannot reduce capacity to ${data.capacity}. ${sold} tickets are already sold.`, {
        status: 422,
        code: 'E_INSUFFICIENT_CAPACITY',
      })
      ;(error as any).meta = { success: false }
      throw error
    }
  }

  try {
    event.merge(data)
    await event.save()
    return event
  } catch (e) {
    const error = new Exception(`Database Save Error: ${e.message}`, {
      status: 500,
      code: 'E_UPDATE_FAILED',
    })
    ;(error as any).meta = { success: false }
    throw error
  }
}

async delete(id: number) {
    const event = await Event.find(id)
    if (!event) {
      const error = new Exception(`Cannot delete: Event ${id} does not exist`, {
        status: 404,
        code: 'E_EVENT_NOT_FOUND',
      })
      ;(error as any).meta = { success: false }
      throw error
    }

    const trx = await db.transaction()
    try {
      event.useTransaction(trx)
      await Ticket.query().useTransaction(trx).where('event_id', event.id).delete()
      await event.delete()
      
      await trx.commit()
      return true
    } catch (e) {
      await trx.rollback()
      const error = new Exception('Failed to delete event due to a database error', {
        status: 500,
        code: 'E_DELETE_FAILED',
      })
      ;(error as any).meta = { success: false }
      throw error
    }
  }

  async findById(id: number) {
    try{
      return await Event.findOrFail(id)
    }catch(e){
      const error = new Exception(`Event with Id: ${id} not found`,{
        status:404,
        code:'E_RESOURCE_NOT_FOUND'
      })
      ;(error as any).meta = { success: false }
      throw error
    }
  }
}
