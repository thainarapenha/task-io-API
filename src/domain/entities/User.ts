export interface UserProps {
  id: string
  name: string
  email: string
  passwordHash?: string
  googleId?: string
  createdAt: Date
  updatedAt: Date
}

export class User {
  private readonly props: UserProps

  constructor(props: UserProps) {
    this.props = props
  }

  get id(): string {
    return this.props.id
  }

  get name(): string {
    return this.props.name
  }

  get email(): string {
    return this.props.email
  }

  get passwordHash(): string | undefined {
    return this.props.passwordHash
  }

  get googleId(): string | undefined {
    return this.props.googleId
  }

  get createdAt(): Date {
    return this.props.createdAt
  }

  get updatedAt(): Date {
    return this.props.updatedAt
  }
}