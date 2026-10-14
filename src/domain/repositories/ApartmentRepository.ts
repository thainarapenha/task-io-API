import { Apartment } from "@/domain/entities/Apartment";

export interface ApartmentRepository {
  createWithAdmin(
    apartment: Apartment,
    userId: string,
  ): Promise<void>;
}