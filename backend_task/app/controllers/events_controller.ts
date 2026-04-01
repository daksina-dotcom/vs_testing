import type { HttpContext } from '@adonisjs/core/http'
import { inject } from '@adonisjs/core'
import EventRepository from '../repositories/event_repository.js'
import { paginateEventValidator, createEventValidator, editEventValidator } from '#validators/event'

@inject()
export default class EventController {
  constructor(protected eventRepo: EventRepository) {}

  async getEvents({ request }: HttpContext) {
    const payload = await request.validateUsing(paginateEventValidator)
    const page = payload.page || 1
    const limit = payload.limit || 4
    const result = await this.eventRepo.getAll(page, limit)

    return{
      message: 'Successfully fetched events',
      success: true,
      ...result,
    }
  }

  async createEvent({ auth_user, bouncer, request }: HttpContext) {
    await bouncer.with('EventPolicy').authorize('create')
    const eventData = await request.validateUsing(createEventValidator)
    const event = await this.eventRepo.create(eventData, auth_user!.id)

    return{
      message: 'Event created successfully',
      success: true,
      data: event,
    }
  }

  async editEvent({ request, bouncer, params }: HttpContext) {
    const event = await this.eventRepo.findById(params.id)
    console.log("Event detail: ",event)
    await bouncer.with('EventPolicy').authorize('edit', event)
    const eventData = await request.validateUsing(editEventValidator,{
    data: { 
      ...request.all(),
      id: params.id 
    }
  })
    const updatedEvent = await this.eventRepo.update(event, eventData)

    return {
      message: 'Event edited successfully',
      success: true,
      editedData: updatedEvent,
    }
  }

  async deleteEvent({ bouncer, params }: HttpContext) {
    const event = await this.eventRepo.findById(params.id)
    await bouncer.with('EventPolicy').authorize('edit', event)
    await this.eventRepo.delete(params.id)

    return {
      message: 'Event deleted successfully',
      success: true,
    }
  }
}