import EventRepository from '../app/repositories/event_repository.js'
import AuthRepository from '../app/repositories/auth_repository.js'
import TicketRepository from '../app/repositories/ticket_repository.js'
import PaymentRepository from '../app/repositories/payment_repository.js'
import { ApplicationService } from '@adonisjs/core/types'

export default class AppProvider {
  constructor(protected app: ApplicationService) {}

  public async register() {
    this.app.container.singleton(EventRepository,
       () =>{
        return new EventRepository()
       }
    )
    this.app.container.singleton(TicketRepository,
       () =>{
        return new TicketRepository()
       }
    )
    this.app.container.singleton(PaymentRepository,
       () =>{
        return new PaymentRepository()
       }
    )
    this.app.container.singleton(AuthRepository,
       () =>{
        return new AuthRepository()
       }
    )
  }
}