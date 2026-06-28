import { Router } from 'express';
import { VehicleController } from '../controllers/vehicleController';
import { VehicleService } from '../services/vehicleService';
import { VehicleRepository } from '../repositories/vehicleRepository';

const repository = new VehicleRepository();
const service = new VehicleService(repository);
const controller = new VehicleController(service);

export const vehicleRouter = Router();

vehicleRouter.get('/', controller.list);
vehicleRouter.get('/:id', controller.getById);
vehicleRouter.post('/', controller.create);
vehicleRouter.put('/:id', controller.update);
vehicleRouter.delete('/:id', controller.remove);

export { controller as vehicleController };
