import type { HttpContext } from '@adonisjs/core/http'
import { inject } from '@adonisjs/core'
import TicketRepository from '../repositories/ticket_repository.js'
import { validateTicketValidator, bookTicketValidator } from '#validators/ticket'

@inject()
export default class TicketController {
  constructor(protected ticketRepo: TicketRepository) {}

  async bookTicket({ request, auth_user, params, response }: HttpContext) {
    const { quantity } = await request.validateUsing(bookTicketValidator)
    
    const result = await this.ticketRepo.bookTicket(params.id, auth_user!, quantity!)

    return response.ok({
      message: `${result.qtyToBook} Ticket(s) booked successfully! Check your email.`,
      ticketCode: result.ticketCode,
      success: true
    })
  }

  async index({ auth_user }: HttpContext) {
    return await this.ticketRepo.getUserTickets(auth_user!.id)
  }

  async download({ auth_user, params, response }: HttpContext) {
    const { buffer, ticketCode } = await this.ticketRepo.getTicketPdfData(params.id, auth_user!.id)
    
    return response
      .header('Content-Type', 'application/pdf')
      .header('Content-Disposition', `attachment; filename="Ticket-${ticketCode}.pdf"`)
      .send(buffer)
  }

  async validateTicket({ request, bouncer, response }: HttpContext) {
    const { ticketCode, eventName } = await request.validateUsing(validateTicketValidator)

    await bouncer.with('EventPolicy').authorize('validateTicket')
    
    const count = await this.ticketRepo.validateAndCheckIn(ticketCode, eventName)

    return response.ok({
      message: `Check-in successful! Valid for ${count} person(s).`,
      count,
      success: true
    })
  }
}