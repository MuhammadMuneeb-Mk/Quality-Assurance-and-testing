import { test, expect } from '@playwright/test';
import { deleteVehicleByRegistration, uniqueRegistration } from '../utils/api';

test.describe('Search and Filter', () => {
  test('Search Vehicle', async ({ page }) => {
    const registration = uniqueRegistration('SRCH');
    await page.goto('/');

    await page.getByTestId('add-vehicle-button').click();
    await page.getByTestId('input-name').fill('Searchable Truck');
    await page.getByTestId('input-registration').fill(registration);
    await page.getByTestId('submit-vehicle-button').click();
    await expect(page.getByTestId('vehicle-form-modal')).toBeHidden();

    await page.getByTestId('search-input').fill(registration);
    await expect(page.getByTestId('vehicle-row')).toHaveCount(1);
    await expect(page.getByText(registration)).toBeVisible();

    await page.getByTestId('search-input').fill('no-such-vehicle-xyz');
    await expect(page.getByTestId('empty-state')).toBeVisible();

    await deleteVehicleByRegistration(registration);
  });

  test('Filter Vehicles by Status', async ({ page }) => {
    const registration = uniqueRegistration('FLT');
    await page.goto('/');

    await page.getByTestId('add-vehicle-button').click();
    await page.getByTestId('input-name').fill('Maintenance Car');
    await page.getByTestId('input-registration').fill(registration);
    await page.getByTestId('input-status').selectOption('Under Maintenance');
    await page.getByTestId('submit-vehicle-button').click();
    await expect(page.getByTestId('vehicle-form-modal')).toBeHidden();

    await page.getByTestId('search-input').fill(registration);
    await page.getByTestId('status-filter').selectOption('Available');
    await expect(page.getByTestId('empty-state')).toBeVisible();

    await page.getByTestId('status-filter').selectOption('Under Maintenance');
    await expect(page.getByText(registration)).toBeVisible();

    await deleteVehicleByRegistration(registration);
  });
});
