import { ApartmentMember } from "../entities/ApartmentMember";

export interface ApartmentMemberRepository {
  findById(id: string): Promise<ApartmentMember | null>

  findByUserId(userId: string): Promise<ApartmentMember | null>

  createMember(userId: string, apartmentId: string): Promise<ApartmentMember>;
}