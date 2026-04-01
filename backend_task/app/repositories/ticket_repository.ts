import Event from '#models/event'
import Ticket from '#models/ticket'
import Payment from '#models/payment'
import { v4 as uuidv4 } from 'uuid'
import Mail from '@adonisjs/mail/services/main'
import PdfService from '#services/pdf_service'
import TicketNotification from '#mails/ticket_notification'
import User from '#models/user'
import { Exception } from '@adonisjs/core/exceptions'

export default class TicketRepository {
  async bookTicket(eventId: number, user: User, quantity: number) {
    const qtyToBook = quantity || 1
    const event = await Event.query().where('id', eventId).withCount('tickets').firstOrFail()
    const remaining = event.capacity - Number(event.$extras.tickets_count)

    if (qtyToBook > remaining) {
      const error = new Exception(`Only ${remaining} seats left!`, {
        status: 400,
        code: 'E_INSUFFICIENT_CAPACITY'
      })
      ;(error as any).meta = { success: false, remaining }
      throw error
    }

    try {
      const payment = await Payment.create({
        transactionId: `PAY-${uuidv4().split('-')[0].toUpperCase()}`,
        amount: event.price * qtyToBook,
        status: 'completed',
      })

      const ticketData = Array.from({ length: qtyToBook }).map(() => ({
        ticketCode: uuidv4(),
        userId: user.id,
        eventId: event.id,
        paymentId: payment.id,
        status: 'valid' as const,
      }))

      const createdTickets = await Ticket.createMany(ticketData)
      const primaryTicket = createdTickets[0]
      const pdfBuffer = await PdfService.generateTicketBuffer(primaryTicket, event, qtyToBook)

      await Mail.send(new TicketNotification(user, event, primaryTicket.ticketCode, pdfBuffer, qtyToBook))

      return {
        ticketCode: primaryTicket.ticketCode,
        qtyToBook,
      }
    } catch (e) {
      if (e instanceof Exception) throw e
      
      const error = new Exception('Failed to process booking and payment.', {
        status: 500,
        code: 'E_BOOKING_PROCESS_FAILED'
      })
      ;(error as any).meta = { success: false, originalError: e.message }
      throw error
    }
  }

  async getUserTickets(userId: number) {
    try {
      return await Ticket.query()
        .where('userId', userId)
        .preload('event')
        .orderBy('createdAt', 'desc')
    } catch (e) {
      const error = new Exception('Unable to fetch your tickets at this time.', {
        status: 500,
        code: 'E_FETCH_USER_TICKETS_FAILED'
      })
      ;(error as any).meta = { success: false }
      throw error
    }
  }

  async getTicketPdfData(ticketId: number, userId: number) {
    try {
      const ticket = await Ticket.query()
        .where('id', ticketId)
        .where('userId', userId)
        .preload('event')
        .first()

      if (!ticket) {
        const error = new Exception('Ticket not found or access denied.', {
          status: 404,
          code: 'E_TICKET_NOT_FOUND'
        })
        ;(error as any).meta = { success: false }
        throw error
      }

      const groupCount = await Ticket.query()
        .where('paymentId', ticket.paymentId)
        .count('* as total')

      const quantity = Number(groupCount[0].$extras.total || 1)
      const buffer = await PdfService.generateTicketBuffer(ticket, ticket.event, quantity)

      return { buffer, ticketCode: ticket.ticketCode }
    } catch (e) {
      if (e instanceof Exception) throw e
      
      const error = new Exception('Error generating ticket PDF.', {
        status: 500,
        code: 'E_PDF_GENERATION_FAILED'
      })
      ;(error as any).meta = { success: false }
      throw error
    }
  }

  async validateAndCheckIn(ticketCode: string, eventName: string) {
    const ticket = await Ticket.query().where('ticket_code', ticketCode).preload('event').first()

    if (!ticket) {
      const error = new Exception('Ticket not found!', { status: 404, code: 'E_TICKET_NOT_FOUND' })
      ;(error as any).meta = { success: false }
      throw error
    }

    if (ticket.event.title.toLowerCase() !== eventName.toLowerCase()) {
      const error = new Exception(`Access Denied! This ticket is for "${ticket.event.title}".`, {
        status: 403,
        code: 'E_INVALID_EVENT_ACCESS'
      })
      ;(error as any).meta = { success: false }
      throw error
    }

    if (ticket.status === 'used') {
      const error = new Exception('Ticket has already been used!', {
        status: 410,
        code: 'E_TICKET_ALREADY_USED'
      })
      ;(error as any).meta = { success: false }
      throw error
    }

    const affectedRows = await Ticket.query()
      .where('paymentId', ticket.paymentId)
      .where('status', 'valid')
      .update({ status: 'used' })

    return affectedRows
  }
}