import { Router, Request, Response } from 'express';
import {
  generateFleetSummary,
  chat,
  estimateRouteTime,
  ChatMessage,
} from '../services/aiService';
import { VehicleRepository } from '../repositories/vehicleRepository';
import { TripRepository } from '../repositories/tripRepository';

const vehicleRepo = new VehicleRepository();
const tripRepo = new TripRepository();

export const aiRouter = Router();

aiRouter.post('/fleet-summary', async (_req: Request, res: Response) => {
  try {
    const vehicles = vehicleRepo.findAll({});
    const trips = tripRepo.findAll();
    const summary = await generateFleetSummary(vehicles, trips);
    res.json({ summary });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'AI service error.';
    res.status(500).json({ error: msg });
  }
});

aiRouter.post('/chat', async (req: Request, res: Response) => {
  try {
    const { messages } = req.body as { messages: ChatMessage[] };
    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'messages array is required.' });
      return;
    }
    const vehicles = vehicleRepo.findAll({});
    const trips = tripRepo.findAll();
    const response = await chat(messages, vehicles, trips);
    res.json(response);
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'AI service error.';
    res.status(500).json({ error: msg });
  }
});

aiRouter.post('/route-estimate', async (req: Request, res: Response) => {
  try {
    const { origin, destination, vehicleType, distanceKm } = req.body as {
      origin: string;
      destination: string;
      vehicleType: string;
      distanceKm?: number;
    };

    if (!origin || !destination || !vehicleType) {
      res.status(400).json({ error: 'origin, destination, and vehicleType are required.' });
      return;
    }

    const estimate = await estimateRouteTime(origin, destination, vehicleType, distanceKm);
    res.json(estimate);
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'AI service error.';
    res.status(500).json({ error: msg });
  }
});
