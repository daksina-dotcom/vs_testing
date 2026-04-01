import { HttpContext } from '@adonisjs/core/http'
import { NextFn } from '@adonisjs/core/types/http'
import JwtService from '#services/jwt_service'
import { inject } from '@adonisjs/core'

@inject()
export default class JwtAuthMiddleware {
  constructor(protected jwtService: JwtService) {}

  async handle(ctx: HttpContext, next: NextFn) {
    let token = ctx.request.cookie('authorization')

    console.log('Cookie Token Found:', token ? 'Yes' : 'No')

    if (!token) {
      token = ctx.request.plainCookie('auth_token')
      if (token) {
        console.log('Found as PLAIN cookie, but expected SIGNED. Check your AuthController.')
      }
    }
    if (!token) {
      console.log('No auth_token cookie found in request headers at all.')
      return ctx.response.unauthorized({
        success: false,
        message: 'Authentication required',
      })
    }

    try {
      const user = await this.jwtService.authenticateRequest(token)
      ctx.auth_user = user
      await next()
    } catch (error) {
      return ctx.response.unauthorized({ message: error.message })
    }
  }
}
