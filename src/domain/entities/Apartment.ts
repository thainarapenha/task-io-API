export interface ApartmentProps {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export class Apartment {
  private readonly props: ApartmentProps;

  constructor(props: ApartmentProps) {
    this.props = props;
  }

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }
}