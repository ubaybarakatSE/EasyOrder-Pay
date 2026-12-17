# Phase 1 Alignment — QR Restaurant / Café Ordering System

This application uses the submitted Phase 1 SQA document as its scope reference. It implements a small local demonstration of the named system features. It does not replace the SQA plan or claim that every production quality target has already been verified.

## System context and stakeholders

The Phase 1 system is a web application where customers scan a table QR code, view a menu and place orders. Orders are displayed to kitchen staff, while the manager monitors restaurant activity and sales.

The prototype provides demo workspaces for Customer, Waiter, Chef and Manager. The role selector is only a navigation aid; it is not a security control.

## Feature scope mapping

| Phase 1 feature | Prototype implementation |
|---|---|
| Menu Management | Add menu items and enable/disable availability. |
| Order Management | Create and view orders; move orders through New, Preparing, Ready and Served. |
| Kitchen Screen | View new, preparing and ready orders in separate columns. |
| Payment and Bills | View order totals and record a simulated cash or card payment. |
| Reports | Summarize orders, recorded paid sales, average paid order and popular items. |
| Smart Group Bill | Calculate equal shares or assign order line items to participants. |
| Estimated Wait Time | Estimate waiting time using active orders and their item quantities. |
| Optional Dish of the Day by Vote | Excluded, as specified in Phase 1. |

## Quality objectives and how the prototype supports verification

| Phase 1 quality characteristic | Phase 1 target or statement | Relevant prototype logic / test area |
|---|---|---|
| Functional suitability | Main features work according to requirements, including accurate bill calculations. | Order creation, order status, bill totals, group splitting, menu updates and reports. |
| Performance efficiency | Menu loading and order submission no more than 3 seconds; status updates no more than 2 seconds under normal test conditions. | Lightweight static files and local state operations. Actual timing still needs to be measured and recorded. |
| Reliability | Confirmed orders should not be lost, duplicated or assigned inconsistent statuses during normal operation. | Unique order IDs, synchronous order creation, status progression and browser persistence. This does not guarantee cross-device or network reliability. |
| Usability | At least 90% of users in usability tests should complete assigned tasks successfully. | Clear navigation, category filters, quantity controls and feedback messages. A user test is still required to measure the target. |
| Security | All defined security test cases should pass. | Input validation and HTML escaping are included. There is no server-side authentication or authorization, so production security cannot be claimed. |
| Maintainability | Automated test coverage at least 70% for main business logic. | Business calculations are separated into `src/domain.js` and tested in `tests/domain.test.js`. Actual coverage must be measured. |
| Compatibility | All critical test cases should pass on supported browsers. | Responsive HTML/CSS intended for modern browsers. Compatibility testing remains to be performed and recorded. |

## Quality risk considerations carried forward from Phase 1

| Phase 1 risk | Prototype consideration and remaining limitation |
|---|---|
| R-01 Network failure | The static app can open locally, but it does not simulate or recover a shared network service. |
| R-02 Lost or duplicated orders | Browser storage and a generated order ID support the local demonstration; there is no server-side transaction or cross-device duplicate protection. |
| R-03 Incorrect bill calculations | Bill totals and both split methods are isolated in testable business functions. |
| R-04 Delayed live updates | The prototype has no real-time multi-device updates. |
| R-05 Unauthorized access | Demo roles are not authentication. Real authorization would require a backend and identity controls. |
| R-06 Inaccurate wait-time estimates | The estimate uses a simple documented queue formula and is not based on historical kitchen data. |
| R-07 Browser or device compatibility | The layout is responsive; browser/device test evidence is still required. |
| R-08 Database failure or data loss | No database is used. Browser localStorage can be cleared and is not a backup mechanism. |
| R-09 Poor planning or time limitations | The feature set is intentionally limited to the named Phase 1 scope. |

## Explicit implementation assumptions

The Phase 1 document names Smart Group Bill and Estimated Wait Time but does not provide detailed algorithms. For this prototype:

- Equal split distributes the total amount in cents and assigns any remainder cents to the first participants.
- Item-based split assigns each order line to one of three demonstration participants.
- Wait time is calculated as `new orders × 6 minutes + preparing orders × 4 minutes + active item quantity × 1.5 minutes`, rounded up, with a 3-minute minimum while active orders exist.
- Payment is a recorded demonstration status, not a real transaction.
- The Table QR codes page generates a unique scannable URL for each table. Scanning a code opens the customer menu with the table number supplied in the URL, such as `?table=5`. The destination must be hosted at an address reachable by the customer’s phone.

These are implementation assumptions for the prototype, not additional requirements stated in Phase 1. They should be reviewed if the original system requirements specify different behavior.
