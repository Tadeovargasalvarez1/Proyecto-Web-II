import { createPanelService } from './panel.service.js';

const panelService = createPanelService();

export async function getSummary(req, res) {
  const summary = await panelService.getSummary(req.course);
  res.json({ success: true, message: 'Resumen del curso', data: { summary } });
}
