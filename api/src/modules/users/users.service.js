import { AppError } from '../../utils/app-error.js';
import * as defaultUserRepository from './users.repository.js';

// Datos del usuario que se pueden enviar al cliente (nunca el hash de la contraseña).
export function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export function createUsersService({ userRepository = defaultUserRepository } = {}) {
  async function findOrFail(id) {
    const user = await userRepository.findUserById(id);
    if (!user) throw new AppError('La sesión ya no corresponde a una cuenta activa', 401);
    return user;
  }

  async function getProfile(id) {
    return toPublicUser(await findOrFail(id));
  }

  async function updateProfile(id, changes) {
    const user = await findOrFail(id);
    if (changes.email && changes.email !== user.email) {
      const other = await userRepository.findUserByEmail(changes.email);
      if (other) throw new AppError('Ya existe una cuenta con ese correo', 409);
    }
    return toPublicUser(await userRepository.updateUser(user, changes));
  }

  return { getProfile, updateProfile };
}
