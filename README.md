# QR Restaurant / Café Ordering System

A small browser-based demonstration application prepared for the Software Quality Management & Process Improvement (603490) SQA project.

## Run the application

No installation, database, backend server or package download is needed to use the application.

1. Extract the project folder.
2. Open `index.html` in Chrome or Edge.
3. Select a demo role from the top-right menu.
4. Start with the Customer menu and place an order.

To open a specific table directly, use `index.html?table=5`. The project also includes a **Table QR codes** page that generates actual scannable QR images for tables 1–30. Enter the website URL that customers can reach, generate the codes and print them. Each QR opens the customer menu with the matching `?table=` value. QR image generation uses an online QR image service, so an internet connection is needed when creating or printing the codes.

The application saves menu changes and orders in the browser's `localStorage`. Use **Reset demo data** to restore the original sample menu and remove saved orders.

## Included features

- Menu Management: add menu items and enable or disable their availability.
- Order Management: create orders and move them through New, Preparing, Ready and Served.
- Kitchen Screen: view orders grouped by kitchen status and advance their status.
- Payment and Bills: view bills and record a simulated cash or card payment.
- Reports: view order counts, recorded sales, average paid order and popular items.
- Smart Group Bill: split a bill equally or assign line items to three demo participants.
- Estimated Wait Time: calculate a simple estimate from the current active order queue.

The optional Dish of the Day by Vote feature from the Phase 1 scope is not included.

## Tests

The application can be opened directly in a browser. Automated tests are a separate development activity and require Node.js.

1. Install Node.js if it is not already available.
2. In this folder, run `npm install` once to install the development-only coverage tool.
3. Run `npm test` for unit tests.
4. Run `npm run coverage` to create a text summary and `coverage/lcov.info` for later SonarQube configuration.

The application itself does not use Node.js or the development dependency.

## Phase 1 alignment

See `docs/phase1-alignment.md` for the mapping to the Phase 1 project scope, stakeholders, quality objectives and risks. See `docs/phase1-feedback-response.md` for the response plan covering the professor's eight feedback points.

## Important demonstration limitations

This is a small client-side academic prototype, not a production restaurant system.

- Menu data and orders are stored locally in one browser. They are not synchronized between different devices.
- Table QR codes are generated from the address entered in the Table QR codes page. The application does not use the phone camera itself; customers scan the printed code with their normal phone camera. The QR destination must be reachable from the phone. A `file://` path or `localhost` address on the developer computer will not work on another device.
- Payments are recorded as demonstration statuses only. No card details are collected and no payment provider is connected.
- The role selector changes the demonstration workspace. It is not authentication or real access control.
- Browser storage is not a shared or server-side database. Clearing browser data removes the saved demo state.
- Wait time is an illustrative estimate, not a prediction based on a live kitchen or measured preparation history.

These limitations should be considered when discussing the Phase 1 network, reliability, security and data-loss risks. Docker, CI, SonarQube and GitHub quality controls are planned as later Phase 2 implementation work.
