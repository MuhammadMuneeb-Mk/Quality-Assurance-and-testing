import { test, expect } from '@playwright/test';
import { deleteVehicleByRegistration, uniqueRegistration } from '../utils/api';

test.describe('Vehicle CRUD', () => {
  test('Add Vehicle', async ({ page }) => {
    const registration = uniqueRegistration('ADD');
    await page.goto('/');

    await page.getByTestId('add-vehicle-button').click();
    await page.getByTestId('input-name').fill('Test Truck');
    await page.getByTestId('input-registration').fill(registration);
    await page.getByTestId('submit-vehicle-button').click();

    await expect(page.getByTestId('vehicle-form-modal')).toBeHidden();
    await expect(page.getByText(registration)).toBeVisible();

    await deleteVehicleByRegistration(registration);
  });

  test('Edit Vehicle', async ({ page }) => {
    const registration = uniqueRegistration('EDIT');
    await page.goto('/');

    await page.getByTestId('add-vehicle-button').click();
    await page.getByTestId('input-name').fill('Editable Van');
    await page.getByTestId('input-registration').fill(registration);
    await page.getByTestId('submit-vehicle-button').click();
    await expect(page.getByTestId('vehicle-form-modal')).toBeHidden();

    const row = page.getByTestId('vehicle-row').filter({ hasText: registration });
    await row.getByTestId('edit-vehicle-button').click();
    await page.getByTestId('input-name').fill('Renamed Van');
    await page.getByTestId('submit-vehicle-button').click();

    await expect(page.getByTestId('vehicle-form-modal')).toBeHidden();
    await expect(page.getByText('Renamed Van')).toBeVisible();

    await deleteVehicleByRegistration(registration);
  });

  test('Delete Vehicle', async ({ page }) => {
    const registration = uniqueRegistration('DEL');
    await page.goto('/');

    await page.getByTestId('add-vehicle-button').click();
    await page.getByTestId('input-name').fill('Disposable Car');
    await page.getByTestId('input-registration').fill(registration);
    await page.getByTestId('submit-vehicle-button').click();
    await expect(page.getByTestId('vehicle-form-modal')).toBeHidden();

    page.once('dialog', (dialog) => dialog.accept());
    const row = page.getByTestId('vehicle-row').filter({ hasText: registration });
    await row.getByTestId('delete-vehicle-button').click();

    await expect(page.getByText(registration)).toBeHidden();
  });

  test('Assign Driver', async ({ page }) => {
    const registration = uniqueRegistration('DRV');
    await page.goto('/');

    await page.getByTestId('add-vehicle-button').click();
    await page.getByTestId('input-name').fill('Driver Van');
    await page.getByTestId('input-registration').fill(registration);
    await page.getByTestId('submit-vehicle-button').click();
    await expect(page.getByTestId('vehicle-form-modal')).toBeHidden();

    const row = page.getByTestId('vehicle-row').filter({ hasText: registration });
    await row.getByTestId('edit-vehicle-button').click();
    await page.getByTestId('input-driver').fill('John Doe');
    await page.getByTestId('submit-vehicle-button').click();

    await expect(page.getByTestId('vehicle-form-modal')).toBeHidden();
    await expect(row.getByText('John Doe')).toBeVisible();

    await deleteVehicleByRegistration(registration);
  });

  test('Update Vehicle Status', async ({ page }) => {
    const registration = uniqueRegistration('STA');
    await page.goto('/');

    await page.getByTestId('add-vehicle-button').click();
    await page.getByTestId('input-name').fill('Status Bus');
    await page.getByTestId('input-registration').fill(registration);
    await page.getByTestId('submit-vehicle-button').click();
    await expect(page.getByTestId('vehicle-form-modal')).toBeHidden();

    const row = page.getByTestId('vehicle-row').filter({ hasText: registration });
    await row.getByTestId('edit-vehicle-button').click();
    await page.getByTestId('input-status').selectOption('Under Maintenance');
    await page.getByTestId('submit-vehicle-button').click();

    await expect(page.getByTestId('vehicle-form-modal')).toBeHidden();
    await expect(row.getByText('Under Maintenance')).toBeVisible();

    await deleteVehicleByRegistration(registration);
  });
});
