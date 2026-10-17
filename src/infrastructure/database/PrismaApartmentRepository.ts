import { PrismaClient } from "@prisma/client";

import { Apartment } from "@/domain/entities/Apartment";
import { ApartmentRepository } from "@/domain/repositories/ApartmentRepository";

export class PrismaApartmentRepository implements ApartmentRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async createWithAdmin(apartment: Apartment, userId: string): Promise<void> {
    await this.prisma.$transaction(async (transaction) => {
      await transaction.apartment.create({
        data: {
          id: apartment.id,
          name: apartment.name,
          createdAt: apartment.createdAt,
          updatedAt: apartment.updatedAt,
          members: {
            create: {
              id: crypto.randomUUID(),
              userId,
              role: "admin",
            },
          },
        },
      });
    });
  }

  async findInviteCodeByApartmentId(apartmentId: string): Promise<string | null> {
    const apartment = await this.prisma.apartment.findUnique({
      where: { id: apartmentId },
      select: { inviteCode: true },
    });

    return apartment?.inviteCode ?? null;
  }

  async setInviteCode(apartmentId: string, inviteCode: string): Promise<void> {
    await this.prisma.apartment.update({
      where: { id: apartmentId },
      data: { inviteCode },
    });
  }

  async findByInviteCode(inviteCode: string): Promise<Apartment | null> {
    const apartment = await this.prisma.apartment.findUnique({
      where: { inviteCode },
    });

    if (!apartment) {
      return null;
    }

    return new Apartment({
      id: apartment.id,
      name: apartment.name,
      createdAt: apartment.createdAt,
      updatedAt: apartment.updatedAt,
    });
  }

  async findById(id: string): Promise<Apartment | null> {
    const apartment = await this.prisma.apartment.findUnique({
      where: { id },
    });

    if (!apartment) {
      return null;
    }

    return new Apartment({
      id: apartment.id,
      name: apartment.name,
      createdAt: apartment.createdAt,
      updatedAt: apartment.updatedAt,
    });
  }
}