import { test, expect } from '@playwright/test';
import { deleteVehicleByRegistration, uniqueRegistration } from '../utils/api';

test('Persist Fleet Data After Refresh', async ({ page }) => {
  const registration = uniqueRegistration('PERSIST');
  await page.goto('/');

  await page.getByTestId('add-vehicle-button').click();
  await page.getByTestId('input-name').fill('Persistent Van');
  await page.getByTestId('input-registration').fill(registration);
  await page.getByTestId('submit-vehicle-button').click();
  await expect(page.getByTestId('vehicle-form-modal')).toBeHidden();
  await expect(page.getByText(registration)).toBeVisible();

  await page.reload();

  await expect(page.getByText(registration)).toBeVisible();

  await deleteVehicleByRegistration(registration);
});
