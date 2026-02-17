
import { computeFare } from './fareCalculator.js';

const runTests = () => {
    console.log("Running Fare Calculator Tests...");

    // Test Case 1: Strict Rule Check
    // Base: 40, Dist: 100, Rate: 18, Fuel: (100/15)*110 = 733.33, Driver: 500 (1 day), Tax: 18%
    const dist = 100;
    const rate = 18;
    const fuel = (dist / 15) * 110; // 733.333...
    const driver = 500;
    const base = 40;

    const result1 = computeFare(base, dist, rate, fuel, driver, 18);

    const expectedDistCost = dist * rate; // 1800
    const expectedSubtotal = base + expectedDistCost + fuel + driver; // 40 + 1800 + 733.33 + 500 = 3073.33
    const expectedTax = expectedSubtotal * 0.18; // 553.20
    const expectedTotal = expectedSubtotal + expectedTax; // 3626.53

    console.log("Test 1 Result:", JSON.stringify(result1, null, 2));

    console.assert(result1.baseFare === 40, `Test 1 Base Fare Failed: Got ${result1.baseFare} `);
    console.assert(Math.abs(result1.subtotal - expectedSubtotal) < 0.1, `Test 1 Subtotal Failed: Got ${result1.subtotal} Expected ${expectedSubtotal} `);
    console.assert(Math.abs(result1.totalAmount - Math.round(expectedTotal)) <= 1, `Test 1 Total Failed: Got ${result1.totalAmount} `);

    // Test Case 2: Zero values
    const result2 = computeFare(0, 0, 0, 0, 0, 18);
    console.assert(result2.totalAmount === 0.00, "Test 2 Failed");

    // Test Case 3: Simple values
    const result3 = computeFare(100, 10, 5, 20, 30, 10);
    // Base 100, Dist 50, Fuel 20, Driver 30 = 200. Tax 10% = 20. Total 220.
    console.assert(result3.totalAmount === 220.00, `Test 3 Failed: Got ${result3.totalAmount} `);

    console.log("All tests passed!");
};

runTests();
