import { ApartmentMember } from "@/domain/entities/ApartmentMember"

export interface ApartmentMemberRepository {
  findById(id: string): Promise<ApartmentMember | null>

  findByUserId(userId: string): Promise<ApartmentMember | null>

  findByApartmentId(apartmentId: string): Promise<ApartmentMember[]>

  createMember(userId: string, apartmentId: string): Promise<ApartmentMember>

  deleteById(id: string): Promise<void>

  transferAdmin(currentAdminId: string, newAdminId: string): Promise<void>
}