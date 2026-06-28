import { CreateVehicleInput, UpdateVehicleInput, VEHICLE_STATUSES, VEHICLE_TYPES } from '../types';

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function validateCreateVehicleInput(body: unknown): CreateVehicleInput {
  if (typeof body !== 'object' || body === null) {
    throw new ValidationError('Request body must be a JSON object.');
  }

  const input = body as Record<string, unknown>;

  if (!isNonEmptyString(input.name)) {
    throw new ValidationError('Field "name" is required and must be a non-empty string.');
  }

  if (!isNonEmptyString(input.registrationNumber)) {
    throw new ValidationError(
      'Field "registrationNumber" is required and must be a non-empty string.',
    );
  }

  if (!isNonEmptyString(input.vehicleType) || !VEHICLE_TYPES.includes(input.vehicleType as never)) {
    throw new ValidationError(
      `Field "vehicleType" is required and must be one of: ${VEHICLE_TYPES.join(', ')}.`,
    );
  }

  if (
    input.assignedDriver !== undefined &&
    input.assignedDriver !== null &&
    typeof input.assignedDriver !== 'string'
  ) {
    throw new ValidationError('Field "assignedDriver" must be a string or null.');
  }

  if (input.status !== undefined && !VEHICLE_STATUSES.includes(input.status as never)) {
    throw new ValidationError(`Field "status" must be one of: ${VEHICLE_STATUSES.join(', ')}.`);
  }

  return {
    name: (input.name as string).trim(),
    registrationNumber: (input.registrationNumber as string).trim(),
    vehicleType: input.vehicleType as CreateVehicleInput['vehicleType'],
    assignedDriver: (input.assignedDriver as string | null | undefined) ?? null,
    status: input.status as CreateVehicleInput['status'],
  };
}

export function validateUpdateVehicleInput(body: unknown): UpdateVehicleInput {
  if (typeof body !== 'object' || body === null) {
    throw new ValidationError('Request body must be a JSON object.');
  }

  const input = body as Record<string, unknown>;
  const update: UpdateVehicleInput = {};

  if (input.name !== undefined) {
    if (!isNonEmptyString(input.name)) {
      throw new ValidationError('Field "name" must be a non-empty string.');
    }
    update.name = (input.name as string).trim();
  }

  if (input.registrationNumber !== undefined) {
    if (!isNonEmptyString(input.registrationNumber)) {
      throw new ValidationError('Field "registrationNumber" must be a non-empty string.');
    }
    update.registrationNumber = (input.registrationNumber as string).trim();
  }

  if (input.vehicleType !== undefined) {
    if (
      !isNonEmptyString(input.vehicleType) ||
      !VEHICLE_TYPES.includes(input.vehicleType as never)
    ) {
      throw new ValidationError(`Field "vehicleType" must be one of: ${VEHICLE_TYPES.join(', ')}.`);
    }
    update.vehicleType = input.vehicleType as UpdateVehicleInput['vehicleType'];
  }

  if (input.assignedDriver !== undefined) {
    if (input.assignedDriver !== null && typeof input.assignedDriver !== 'string') {
      throw new ValidationError('Field "assignedDriver" must be a string or null.');
    }
    update.assignedDriver = input.assignedDriver as string | null;
  }

  if (input.status !== undefined) {
    if (!VEHICLE_STATUSES.includes(input.status as never)) {
      throw new ValidationError(`Field "status" must be one of: ${VEHICLE_STATUSES.join(', ')}.`);
    }
    update.status = input.status as UpdateVehicleInput['status'];
  }

  if (Object.keys(update).length === 0) {
    throw new ValidationError('Request body must contain at least one field to update.');
  }

  return update;
}
