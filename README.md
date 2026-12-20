# Assignment 4

| Part | What | Where |
| --- | --- | --- |
| 1 | Musicana ERD | [part1-erd/musicana-erd.png](part1-erd/musicana-erd.png) |
| 2 | Schema mapping for the User / Product ERD | [part2-mapping/schema-mapping.png](part2-mapping/schema-mapping.png) |
| 3 (tasks 1 - 13) | Retail store API (Node.js, Express, MySQL) | [index.js](index.js) |
| 3 (tasks 14 - 16) | `store_manager` user and permissions | [store_manager.sql](store_manager.sql) |
| Bonus | LeetCode 1581 | [bonus.txt](bonus.txt) |

## Running the API

1. Start MySQL (for XAMPP: press **Start** next to MySQL in the control panel).
2. Run:

   ```bash
   npm install
   npm start
   ```

The app creates the `retail_store` database and the three tables by itself, then
listens on `http://localhost:3000`.

It connects as `root` with an empty password (the XAMPP default). If your MySQL
has a password, change `dbConfig` at the top of [index.js](index.js).

To try the endpoints, import
[retail-store-api.postman_collection.json](retail-store-api.postman_collection.json)
into Postman and run **Task 6 - Seed data** first.

## Endpoints

| Task | Method | URL | Body |
| --- | --- | --- | --- |
| 2 | POST | `/products` | `{ "ProductName", "Price", "StockQuantity", "SupplierID" }` |
| 2 | GET | `/products` | |
| 2 | GET | `/products/:id` | |
| 2 | PUT | `/products/:id` | `{ "ProductName", "Price", "StockQuantity", "SupplierID" }` |
| 2 | DELETE | `/products/:id` | |
| 3 | POST | `/suppliers` | `{ "SupplierName", "ContactNumber" }` |
| 3 | GET | `/suppliers` | |
| 3 | PUT | `/suppliers/:id` | `{ "SupplierName", "ContactNumber" }` |
| 3 | DELETE | `/suppliers/:id` | |
| 4 | POST | `/sales` | `{ "ProductID", "QuantitySold", "SaleDate" }` |
| 4 | GET | `/sales` | |
| 4 | GET | `/sales/product/:productId` | |
| 5 | POST | `/products-category` | |
| 5 | DELETE | `/products-category` | |
| 5 | PATCH | `/suppliers-contact-number` | |
| 5 | PATCH | `/products-name-not-null` | |
| 6 | POST | `/seed` | |
| 7 | PATCH | `/products/bread/price` | |
| 8 | DELETE | `/products/eggs` | |
| 9 | GET | `/reports/total-sold` | |
| 10 | GET | `/reports/highest-stock` | |
| 11 | GET | `/reports/suppliers-start-with-f` | |
| 12 | GET | `/reports/never-sold` | |
| 13 | GET | `/reports/sales-details` | |

A product that has sales, or a supplier that has products, can't be deleted
(the foreign keys protect it). The API answers `409` in that case.

## Tasks 14 - 16

Start the API once first so the tables exist, then run
[store_manager.sql](store_manager.sql) in the SQL tab of phpMyAdmin as root.
