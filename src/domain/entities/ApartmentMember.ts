export type ApartmentMemberRole = "admin" | "member";

export interface ApartmentMemberProps {
  id: string;
  userId: string;
  apartmentId: string;
  role: ApartmentMemberRole;
  createdAt: Date;
  updatedAt: Date;
}

export class ApartmentMember {
  private readonly props: ApartmentMemberProps;

  constructor(props: ApartmentMemberProps) {
    this.props = props;
  }

  get id(): string {
    return this.props.id;
  }

  get userId(): string {
    return this.props.userId;
  }

  get apartmentId(): string {
    return this.props.apartmentId;
  }

  get role(): ApartmentMemberRole {
    return this.props.role;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }
}