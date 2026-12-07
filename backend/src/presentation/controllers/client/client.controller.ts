import type { Request, Response } from 'express';
import type { ClientService } from '../../../application/services/client.service';
import { type DtoResponse, toResponseDto } from '../../../utils';
import {
  sanitizeClientSearchQuery,
  type CreateClientBody,
  type DeleteClientParams,
  type UpdateClientBody,
  type UpdateClientParams,
} from './/utils';

export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  getAll = async (req: Request, res: Response): Promise<Response> => {
    try {
      const query = req.query.q as string | undefined;
      const clients = await this.clientService.getAllClients(query);

      return res.status(200).json(toResponseDto(true, { clients }));
    } catch (error) {
      console.error('Error getting clients:', error);
      return res
        .status(500)
        .json(
          toResponseDto(false, { message: 'Error al obtener los clientes' }),
        );
    }
  };

  search = async (req: Request, res: Response): Promise<Response> => {
    try {
      if (req.query.q !== undefined && typeof req.query.q !== 'string') {
        return res
          .status(400)
          .json(
            toResponseDto(false, { message: 'La búsqueda debe ser texto' }),
          );
      }

      const query = sanitizeClientSearchQuery(req.query.q);
      if (query && query.length < 2) {
        return res.status(400).json(
          toResponseDto(false, {
            message: 'La búsqueda debe contener al menos 2 caracteres',
          }),
        );
      }

      const clients = await this.clientService.searchClients(
        query,
        query ? 10 : 5,
      );
      return res.status(200).json(
        toResponseDto(true, {
          clients: clients.map(
            ({ id, phone, name, lastName, aliasTiktok, active }) => ({
              id,
              phone,
              name,
              lastName,
              aliasTiktok,
              active,
            }),
          ),
        }),
      );
    } catch (error) {
      console.error('Error searching clients:', error);
      return res
        .status(500)
        .json(toResponseDto(false, { message: 'Error al buscar clientes' }));
    }
  };

  updateById = async (
    req: Request<UpdateClientParams, DtoResponse, UpdateClientBody>,
    res: Response,
  ): Promise<Response> => {
    try {
      const id = req.params.id;
      const { phone, name, lastName, aliasTiktok, active } = req.body;

      await this.clientService.updateClient({
        id,
        phone,
        name,
        lastName,
        aliasTiktok,
        active,
      });

      return res
        .status(200)
        .json(
          toResponseDto(true, { message: 'Cliente actualizado con éxito' }),
        );
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === 'El teléfono ya está registrado'
      ) {
        return res
          .status(409)
          .json(toResponseDto(false, { message: error.message }));
      }
      console.error('Error updating client:', error);
      return res.status(500).json(
        toResponseDto(false, {
          message: 'Ocurrió un error al actualizar cliente',
        }),
      );
    }
  };

  create = async (
    req: Request<null, DtoResponse, CreateClientBody>,
    res: Response,
  ) => {
    try {
      const { phone, name, lastName, aliasTiktok, active } = req.body;

      if (!phone) {
        return res
          .status(400)
          .json(
            toResponseDto(false, { message: 'El teléfono es obligatorio' }),
          );
      }

      const client = await this.clientService.create({
        phone,
        name,
        lastName,
        aliasTiktok,
        active,
      });

      return res.status(200).json(
        toResponseDto(true, {
          message: 'Cliente registrado con exito',
          client: {
            id: client.id,
            phone: client.phone,
            name: client.name ?? null,
            lastName: client.lastName ?? null,
            aliasTiktok: client.aliasTiktok ?? null,
            active: client.active,
          },
        }),
      );
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === 'El teléfono ya está registrado' ||
          error.message === 'El alias ya está registrado')
      ) {
        return res
          .status(409)
          .json(toResponseDto(false, { message: error.message }));
      }
      if (
        error instanceof Error &&
        error.message === 'El teléfono es obligatorio'
      ) {
        return res
          .status(400)
          .json(toResponseDto(false, { message: error.message }));
      }
      if (
        error instanceof Error &&
        error.message === 'El teléfono no puede superar 20 caracteres'
      ) {
        return res
          .status(400)
          .json(toResponseDto(false, { message: error.message }));
      }
      if (
        error instanceof Error &&
        error.message === 'El alias debe ser texto'
      ) {
        return res
          .status(400)
          .json(toResponseDto(false, { message: error.message }));
      }
      console.error('Error creating client:', error);

      return res.status(500).json(
        toResponseDto(false, {
          message: 'Ocurrió un error al crear cliente',
        }),
      );
    }
  };

  delete = async (
    req: Request<DeleteClientParams, DtoResponse, null>,
    res: Response,
  ) => {
    try {
      const { id } = req.params;

      await this.clientService.delete(id);

      return res
        .status(200)
        .json(toResponseDto(true, { message: 'Cliente eliminado con éxito' }));
    } catch (error) {
      console.error('Error deleting client:', error);

      return res.status(500).json(
        toResponseDto(false, {
          message: 'Ocurrió un error al eliminar cliente',
        }),
      );
    }
  };
}
