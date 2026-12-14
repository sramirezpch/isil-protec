import type { IClientRepository } from '../port/client.repository';

export interface UpdateClientInput {
  id: string;
  phone?: string;
  name?: string;
  lastName?: string;
  aliasTiktok?: string;
  active?: boolean;
}

export interface CreateClientInput {
  phone: string;
  name?: string;
  lastName?: string;
  aliasTiktok?: string;
  active?: boolean;
}

export class ClientService {
  constructor(private readonly clientRepository: IClientRepository) {}

  async getAllClients(query?: string) {
    return await this.clientRepository.findAll(query);
  }

  async searchClients(query: string | undefined, limit: number) {
    return await this.clientRepository.findByPrefix(query, limit);
  }

  async updateClient(input: UpdateClientInput) {
    const { id, ...data } = input;
    return await this.clientRepository.update(id, data);
  }

  async create(input: CreateClientInput) {
    if (typeof input.phone !== 'string') {
      throw new Error('El teléfono es obligatorio');
    }
    const phone = input.phone.trim();
    if (!phone) throw new Error('El teléfono es obligatorio');
    if (phone.length > 20)
      throw new Error('El teléfono no puede superar 20 caracteres');

    if (
      input.aliasTiktok !== undefined &&
      typeof input.aliasTiktok !== 'string'
    ) {
      throw new Error('El alias debe ser texto');
    }
    const aliasTiktok = input.aliasTiktok?.trim().replace(/^@+/, '');
    if (aliasTiktok && (await this.clientRepository.findByAlias(aliasTiktok))) {
      throw new Error('El alias ya está registrado');
    }

    return await this.clientRepository.create({
      ...input,
      phone,
      ...(aliasTiktok !== undefined && { aliasTiktok }),
    });
  }

  async delete(id: string) {
    return await this.clientRepository.delete(id);
  }
}
