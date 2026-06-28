/**
 * One-off script: documents each Playwright test scenario as a Jira subtask
 * under the test-framework story (KAN-9), so the test plan lives in Jira too.
 */
const { jiraClient } = require('../jira/dist/index.js');

const PARENT_KEY = 'KAN-9';

function doc(stepsAndResult) {
  return {
    type: 'doc',
    version: 1,
    content: stepsAndResult.map((line) => ({
      type: 'paragraph',
      content: line ? [{ type: 'text', text: line }] : [],
    })),
  };
}

const TEST_CASES = [
  {
    title: 'Test Case: Add Vehicle',
    file: 'playwright/tests/vehicle-crud.spec.ts',
    steps: [
      'Steps:',
      '1. Open the Fleet Management app.',
      '2. Click "+ Add Vehicle".',
      '3. Fill in vehicle name and registration number.',
      '4. Click "Save".',
      '',
      'Expected Result:',
      'The modal closes and the new vehicle appears in the vehicle table with the given registration number.',
    ],
  },
  {
    title: 'Test Case: Edit Vehicle',
    file: 'playwright/tests/vehicle-crud.spec.ts',
    steps: [
      'Steps:',
      '1. Add a vehicle.',
      '2. Click "Edit" on that vehicle\'s row.',
      '3. Change the vehicle name.',
      '4. Click "Save".',
      '',
      'Expected Result:',
      'The modal closes and the table shows the updated vehicle name for that row.',
    ],
  },
  {
    title: 'Test Case: Delete Vehicle',
    file: 'playwright/tests/vehicle-crud.spec.ts',
    steps: [
      'Steps:',
      '1. Add a vehicle.',
      '2. Click "Delete" on that vehicle\'s row.',
      '3. Confirm the browser confirmation dialog.',
      '',
      'Expected Result:',
      'The vehicle row disappears from the table and its registration number is no longer visible.',
    ],
  },
  {
    title: 'Test Case: Assign Driver',
    file: 'playwright/tests/vehicle-crud.spec.ts',
    steps: [
      'Steps:',
      '1. Add a vehicle.',
      '2. Click "Edit" on that vehicle.',
      '3. Enter a driver name in the "Assigned Driver" field.',
      '4. Click "Save".',
      '',
      'Expected Result:',
      'The vehicle row displays the assigned driver name.',
    ],
  },
  {
    title: 'Test Case: Update Vehicle Status',
    file: 'playwright/tests/vehicle-crud.spec.ts',
    steps: [
      'Steps:',
      '1. Add a vehicle (default status "Available").',
      '2. Click "Edit" on that vehicle.',
      '3. Change the status dropdown to "Under Maintenance".',
      '4. Click "Save".',
      '',
      'Expected Result:',
      'The vehicle row shows the "Under Maintenance" status badge.',
    ],
  },
  {
    title: 'Test Case: Search Vehicle',
    file: 'playwright/tests/vehicle-search-filter.spec.ts',
    steps: [
      'Steps:',
      '1. Add a vehicle with a unique registration number.',
      '2. Type that registration number into the search box.',
      '3. Type a registration number that does not exist.',
      '',
      'Expected Result:',
      'Step 2 shows exactly one matching row. Step 3 shows the "No vehicles found" empty state.',
    ],
  },
  {
    title: 'Test Case: Filter Vehicles by Status',
    file: 'playwright/tests/vehicle-search-filter.spec.ts',
    steps: [
      'Steps:',
      '1. Add a vehicle with status "Under Maintenance".',
      '2. Set the status filter dropdown to "Available".',
      '3. Set the status filter dropdown to "Under Maintenance".',
      '',
      'Expected Result:',
      'Step 2 shows the empty state (vehicle hidden). Step 3 shows the vehicle.',
    ],
  },
  {
    title: 'Test Case: Persist Fleet Data After Refresh',
    file: 'playwright/tests/persistence.spec.ts',
    steps: [
      'Steps:',
      '1. Add a vehicle with a unique registration number.',
      '2. Reload the page.',
      '',
      'Expected Result:',
      'The vehicle is still visible in the table after reload, confirming SQLite persistence.',
    ],
  },
];

(async () => {
  for (const tc of TEST_CASES) {
    const issue = await jiraClient.createIssue({
      project: { key: 'KAN' },
      issuetype: { name: 'Subtask' },
      parent: { key: PARENT_KEY },
      summary: tc.title,
      description: doc([...tc.steps, '', `Automated by: ${tc.file}`]),
    });
    console.log(`${issue.key} <- ${tc.title}`);
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
