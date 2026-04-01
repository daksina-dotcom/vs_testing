import type { HttpContext } from '@adonisjs/core/http'
import { inject } from '@adonisjs/core'
import PaymentRepository from '../repositories/payment_repository.js'

@inject()
export default class PaymentController {
  constructor(protected paymentRepo: PaymentRepository) {}

  async getAnalytics({ bouncer }: HttpContext) {
    await bouncer.with('EventPolicy').authorize('viewAnalytics')
    const analytics = await this.paymentRepo.getDashboardAnalytics()

    return{
      success: true,
      ...analytics,
    }
  }
}