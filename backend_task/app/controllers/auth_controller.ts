import type { HttpContext } from '@adonisjs/core/http'
import { signupValidator, loginValidator } from '#validators/auth'
import AuthRepository from '../repositories/auth_repository.js'
import UserEntity from '../domains/user_entity.js'
import { inject } from '@adonisjs/core'

@inject()
export default class AuthController {
  constructor(protected authRepo: AuthRepository) {}

  async login({ request, response }: HttpContext) {
      const { email, password } = await request.validateUsing(loginValidator)
      const { user, accessToken, refreshToken } = await this.authRepo.login(email, password)

      response.plainCookie('auth_token', accessToken, {
        httpOnly: true,
        maxAge: '2h',
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      })

      response.cookie('refresh_token', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: '7d',
        path: '/',
      })

      return {
        message: 'Logged In Successfully',
        success: true,
        data: UserEntity.withAuth(user,accessToken,refreshToken)
      }
  }

  async signup({ request }: HttpContext) {
      const payload = await request.validateUsing(signupValidator)
      const user = await this.authRepo.signup(payload)
      return{
        success: true,
        message: 'User created Successfully',
        data: new UserEntity(user).toJSON()
      }
  }

  async refresh({ request }: HttpContext) {
    const refreshToken = request.cookie('refresh_token')
    if (!refreshToken) return{success: false, message: 'Refresh token is missing',code: 'E_MISSING_TOKEN' }

      const data = await this.authRepo.refresh(refreshToken)
      return { message: 'Token refreshed', ...data }
  }

  async logout({ response }: HttpContext) {
    response.clearCookie('auth_token')
    response.clearCookie('refresh_token')
    return { success: true, message: 'Logged out successfully' }
  }

  async profile({ auth_user }: HttpContext) {
    return {
      success: true,
      user: new UserEntity(auth_user).toJSON()
    }
  }

}