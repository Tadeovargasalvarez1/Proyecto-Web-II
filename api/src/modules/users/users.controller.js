import { createUsersService } from './users.service.js';

const usersService = createUsersService();

export async function getMe(req, res) {
  const user = await usersService.getProfile(req.auth.userId);
  res.json({ success: true, message: 'Perfil', data: { user } });
}

export async function updateMe(req, res) {
  const user = await usersService.updateProfile(req.auth.userId, req.body);
  res.json({ success: true, message: 'Perfil actualizado', data: { user } });
}
