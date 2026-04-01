export default class UserEntity {
  public readonly id: number
  public readonly email: string
  public readonly fullName: string | null
  public readonly role: string

  constructor(data: any) {
    if (!data.id) throw new Error('Domain Error: User ID is required')
    if (!data.email) throw new Error('Domain Error: User email is required')

    this.id = data.id
    this.email = data.email
    this.fullName = data.fullName || null
    this.role = data.role || 'user'
  }

  public toJSON() {
    return {
      id: this.id,
      email: this.email,
      fullName: this.fullName,
      role: this.role,
    }
  }

  public static withAuth(user: any, accessToken: string, refreshToken?: string) {
    return {
      user: new UserEntity(user).toJSON(),
      token: accessToken,
      refreshToken: refreshToken
    }
  }

  public static fromProfile(user: any) {
    return new UserEntity(user).toJSON()
  }
}