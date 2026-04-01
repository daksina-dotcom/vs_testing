import User from '#models/user'
import Event from '#models/event'
import Ticket from '#models/ticket'
import { BasePolicy } from '@adonisjs/bouncer'
import { AuthorizerResponse } from '@adonisjs/bouncer/types'

export default class EventPolicy extends BasePolicy {
  async create(user: User): Promise<AuthorizerResponse> {
    console.log(`Checking create perms for: ${user.email} (Role: ${user.role})`)
    return ['admin', 'organiser'].includes(user.role)
  }

  edit(user: User, event: Event) {
    return user.id === event.userId || user.role === 'admin'
  }

  viewAnalytics(user: User) {
    return user.role === 'admin'
  }

  validateTicket(user: User) {
    return ['admin', 'organiser'].includes(user.role)
  }
}
