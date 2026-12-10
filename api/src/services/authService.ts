import bcrypt from "bcryptjs";
import { usersRepository } from "../repositories/usersRepository.js";
import type { CredentialsInput, RegisterInput } from "../domain/inputTypes.js";
import { signToken } from "../security/tokenService.js";

export const authService = {
  async register(input: RegisterInput) {
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await usersRepository.create(input.name, input.email, passwordHash);
    return { user, token: signToken(user.id) };
  },

  async login(input: CredentialsInput) {
    const user = await usersRepository.findByEmail(input.email);
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) return null;
    return {
      user: { id: user.id, name: user.name, email: user.email },
      token: signToken(user.id),
    };
  },

  getCurrentUser(userId: string) {
    return usersRepository.findPublicById(userId);
  },
};
