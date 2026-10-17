import { Apartment } from "@/domain/entities/Apartment";

export interface ApartmentRepository {
  createWithAdmin(apartment: Apartment, userId: string): Promise<void>;

  findInviteCodeByApartmentId(apartmentId: string): Promise<string | null>;

  setInviteCode(apartmentId: string, inviteCode: string): Promise<void>;

  findByInviteCode(inviteCode: string): Promise<Apartment | null>;

  findById(id: string): Promise<Apartment | null>;
}