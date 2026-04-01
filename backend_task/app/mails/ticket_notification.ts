// app/mails/ticket_notification.ts
import { BaseMail } from '@adonisjs/mail'
import User from '#models/user'
import Event from '#models/event'

export default class TicketNotification extends BaseMail {
  constructor(
    private user: User, 
    private event: Event, 
    private ticketCode: string,
    private pdfBuffer: Buffer,
    private quantity: number
  ) {
    super()
  }

  prepare() {
    this.message
      .to(this.user.email)
      .from('no-reply@melinia2k26.com', 'Melinia 2k26')
      .subject(`Your Tickets for ${this.event.title}`)
      .htmlView('emails/ticket_notification', {
        user: this.user,
        event: this.event,
        ticketCode: this.ticketCode,
        quantity: this.quantity
      })
      .attachData(this.pdfBuffer, {
        filename: `Tickets-${this.event.title}.pdf`,
        contentType: 'application/pdf',
      })
  }
}