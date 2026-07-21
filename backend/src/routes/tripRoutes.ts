import { Router } from 'express';
import { TripController } from '../controllers/tripController';
import { TripService } from '../services/tripService';
import { TripRepository } from '../repositories/tripRepository';
import { VehicleRepository } from '../repositories/vehicleRepository';

const tripRepo = new TripRepository();
const vehicleRepo = new VehicleRepository();
const service = new TripService(tripRepo, vehicleRepo);
const controller = new TripController(service);

export const tripRouter = Router();

tripRouter.get('/', controller.list);
tripRouter.post('/', controller.create);
tripRouter.patch('/:id', controller.update);
tripRouter.delete('/:id', controller.remove);
