import User from '#models/user'
import hash from '@adonisjs/core/services/hash'
import JwtUtils from '../utils/jwt_utils.js'
import { Exception } from '@adonisjs/core/exceptions'

export default class AuthRepository {
  async login(email: string, password: string) {
    const user = await User.findBy('email', email)

    if (!user) {
      const error = new Exception("User doesn't exist!", {
        status: 401,
        code: 'E_USER_NOT_FOUND',
      })
      ;(error as any).meta = { success: false }
      throw error
    }

    const isPasswordValid = await hash.verify(user.password, password)
    if (!isPasswordValid) {
      const error = new Exception('Enter the correct password!', {
        status: 401,
        code: 'E_INVALID_CREDENTIALS',
      })
      ;(error as any).meta = { success: false }
      throw error
    }

    const jwtPayload = { userId: user.id, email: user.email, role: user.role }
    const accessToken = JwtUtils.generateAccessToken(jwtPayload)
    const refreshToken = JwtUtils.generateRefreshToken(jwtPayload)

    return {
      user,
      accessToken,
      refreshToken,
    }
  }

  async signup(payload: any) {
    return await User.create(payload)
  }

  async refresh(refreshToken: string) {
    try {
      const payload = JwtUtils.verifyRefreshToken(refreshToken)
      const user = await User.find(payload.userId)

      if (!user) {
        const error = new Exception('User no longer exists!', {
          status: 404,
          code: 'E_USER_NOT_FOUND',
        })
        ;(error as any).meta = { success: false }
        throw error
      }

      const newAccessToken = JwtUtils.generateAccessToken({
        userId: user.id,
        email: user.email,
      })

      return { token: newAccessToken }
    } catch (e) {
      const error = new Exception('Invalid or expired refresh token!', {
        status: 401,
        code: 'E_INVALID_REFRESH_TOKEN',
      })
      ;(error as any).meta = { success: false }
      throw error
    }
  }
}
