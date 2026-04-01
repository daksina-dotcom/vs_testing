import Payment from '#models/payment'
import db from '@adonisjs/lucid/services/db'
import { Exception } from '@adonisjs/core/exceptions'

export default class PaymentRepository {
  async getDashboardAnalytics() {
    try{
      const totalRevenue = await Payment.query().where('status', 'completed').sum('amount as total')
      const totalTickets = await Payment.query().where('status', 'completed').count('* as total')
      const eventRevenue = await db
        .from('payments')
        .join('tickets', 'payments.id', 'tickets.payment_id')
        .join('events', 'tickets.event_id', 'events.id')
        .select('events.title')
        .sum('payments.amount as total')
        .where('payments.status', 'completed')
        .groupBy('events.title')
  
      const salesTrend = await db
        .from('payments')
        .select(db.raw('DATE(created_at) as date'))
        .count('* as sales_count')
        .where('status', 'completed')
        .groupBy('date')
        .orderBy('date', 'desc')
        .limit(7)
  
      return {
        totalRevenue: Number(totalRevenue[0].$extras.total || 0),
        totalTickets: Number(totalTickets[0].$extras.total || 0),
        eventRevenue,
        trends: salesTrend,
      }
    }catch(e){
      console.log("Analytics Error Response: ",e)
      const error = new Exception('Unable to load dashboard analytics at this time.',{
      status:  500,
      code:  'E_ANALYTICS_FETCH_FAILED'
      })
      ;(error as any).meta = { success: false }
      throw error
    }
  }
}
