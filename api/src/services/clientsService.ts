import { clientsRepository } from "../repositories/clientsRepository.js";
import type { ClientInput } from "../domain/inputTypes.js";

export const clientsService = {
  list(userId: string) {
    return clientsRepository.listByUser(userId);
  },

  create(userId: string, input: ClientInput) {
    return clientsRepository.createForUser(userId, input);
  },
};
