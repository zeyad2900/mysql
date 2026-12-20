const express = require("express");
const mysql = require("mysql2/promise");

const app = express();
const PORT = 3000;

app.use(express.json());

// ================= Task 1: connection pool, database and tables =================

const dbConfig = {
  host: "localhost",
  user: "root",
  password: "", // XAMPP default. Change it if your MySQL has a password.
};

const pool = mysql.createPool({
  host: dbConfig.host,
  user: dbConfig.user,
  password: dbConfig.password,
  database: "retail_store",
  dateStrings: true, // return dates as "2025-05-20"
  decimalNumbers: true, // return decimals as numbers: 15 instead of "15.00"
});

async function createDatabaseAndTables() {
  // The pool can't connect to a database that doesn't exist yet,
  // so the database is created with a normal connection first.
  const connection = await mysql.createConnection(dbConfig);
  await connection.query("CREATE DATABASE IF NOT EXISTS retail_store");
  await connection.end();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Suppliers (
      SupplierID INT AUTO_INCREMENT PRIMARY KEY,
      SupplierName TEXT,
      ContactNumber TEXT
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Products (
      ProductID INT AUTO_INCREMENT PRIMARY KEY,
      ProductName TEXT,
      Price DECIMAL(10, 2),
      StockQuantity INT,
      SupplierID INT,
      FOREIGN KEY (SupplierID) REFERENCES Suppliers (SupplierID)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Sales (
      SaleID INT AUTO_INCREMENT PRIMARY KEY,
      ProductID INT,
      QuantitySold INT,
      SaleDate DATE,
      FOREIGN KEY (ProductID) REFERENCES Products (ProductID)
    )
  `);
}

// ================= Task 2: Products CRUD =================

// Create a product
app.post("/products", async (req, res) => {
  const { ProductName, Price, StockQuantity, SupplierID } = req.body ?? {};
  if (!ProductName || Price === undefined || StockQuantity === undefined) {
    return res.status(400).json({ message: "ProductName, Price and StockQuantity are required." });
  }

  const [result] = await pool.query(
    "INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?)",
    [ProductName, Price, StockQuantity, SupplierID]
  );
  res.status(201).json({ message: "Product created successfully.", ProductID: result.insertId });
});

// Retrieve all products
app.get("/products", async (req, res) => {
  const [products] = await pool.query("SELECT * FROM Products");
  res.json(products);
});

// Task 7: update the price of 'Bread' to 25.00
// (written before /products/:id so Express doesn't treat "bread" as an id)
app.patch("/products/bread/price", async (req, res) => {
  const [result] = await pool.query("UPDATE Products SET Price = 25.00 WHERE ProductName = 'Bread'");
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Product 'Bread' not found." });
  }
  res.json({ message: "Price of 'Bread' updated to 25.00." });
});

// Task 8: delete the product 'Eggs'
app.delete("/products/eggs", async (req, res) => {
  const [result] = await pool.query("DELETE FROM Products WHERE ProductName = 'Eggs'");
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Product 'Eggs' not found." });
  }
  res.json({ message: "Product 'Eggs' deleted successfully." });
});

// Retrieve a product by ID
app.get("/products/:id", async (req, res) => {
  const [products] = await pool.query("SELECT * FROM Products WHERE ProductID = ?", [req.params.id]);
  if (products.length === 0) {
    return res.status(404).json({ message: "Product not found." });
  }
  res.json(products[0]);
});

// Update a product
app.put("/products/:id", async (req, res) => {
  const { ProductName, Price, StockQuantity, SupplierID } = req.body ?? {};
  if (!ProductName || Price === undefined || StockQuantity === undefined) {
    return res.status(400).json({ message: "ProductName, Price and StockQuantity are required." });
  }

  const [result] = await pool.query(
    "UPDATE Products SET ProductName = ?, Price = ?, StockQuantity = ?, SupplierID = ? WHERE ProductID = ?",
    [ProductName, Price, StockQuantity, SupplierID, req.params.id]
  );
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Product not found." });
  }
  res.json({ message: "Product updated successfully." });
});

// Delete a product
app.delete("/products/:id", async (req, res) => {
  const [result] = await pool.query("DELETE FROM Products WHERE ProductID = ?", [req.params.id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Product not found." });
  }
  res.json({ message: "Product deleted successfully." });
});

// ================= Task 3: Suppliers CRUD =================

// Create a supplier
app.post("/suppliers", async (req, res) => {
  const { SupplierName, ContactNumber } = req.body ?? {};
  if (!SupplierName || !ContactNumber) {
    return res.status(400).json({ message: "SupplierName and ContactNumber are required." });
  }

  const [result] = await pool.query(
    "INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)",
    [SupplierName, ContactNumber]
  );
  res.status(201).json({ message: "Supplier created successfully.", SupplierID: result.insertId });
});

// Retrieve all suppliers
app.get("/suppliers", async (req, res) => {
  const [suppliers] = await pool.query("SELECT * FROM Suppliers");
  res.json(suppliers);
});

// Update supplier information
app.put("/suppliers/:id", async (req, res) => {
  const { SupplierName, ContactNumber } = req.body ?? {};
  if (!SupplierName || !ContactNumber) {
    return res.status(400).json({ message: "SupplierName and ContactNumber are required." });
  }

  const [result] = await pool.query(
    "UPDATE Suppliers SET SupplierName = ?, ContactNumber = ? WHERE SupplierID = ?",
    [SupplierName, ContactNumber, req.params.id]
  );
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Supplier not found." });
  }
  res.json({ message: "Supplier updated successfully." });
});

// Delete a supplier
app.delete("/suppliers/:id", async (req, res) => {
  const [result] = await pool.query("DELETE FROM Suppliers WHERE SupplierID = ?", [req.params.id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Supplier not found." });
  }
  res.json({ message: "Supplier deleted successfully." });
});

// ================= Task 4: Sales =================

// Record a sale
app.post("/sales", async (req, res) => {
  const { ProductID, QuantitySold, SaleDate } = req.body ?? {};
  if (!ProductID || !QuantitySold || !SaleDate) {
    return res.status(400).json({ message: "ProductID, QuantitySold and SaleDate are required." });
  }

  const [result] = await pool.query(
    "INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?)",
    [ProductID, QuantitySold, SaleDate]
  );
  res.status(201).json({ message: "Sale recorded successfully.", SaleID: result.insertId });
});

// Retrieve all sales
app.get("/sales", async (req, res) => {
  const [sales] = await pool.query("SELECT * FROM Sales");
  res.json(sales);
});

// Retrieve sales for a specific product
app.get("/sales/product/:productId", async (req, res) => {
  const [sales] = await pool.query("SELECT * FROM Sales WHERE ProductID = ?", [req.params.productId]);
  res.json(sales);
});

// ================= Task 5: database modifications =================

// Add a Category column to the Products table
app.post("/products-category", async (req, res) => {
  await pool.query("ALTER TABLE Products ADD COLUMN Category VARCHAR(100)");
  res.json({ message: "Category column added to Products." });
});

// Remove the Category column
app.delete("/products-category", async (req, res) => {
  await pool.query("ALTER TABLE Products DROP COLUMN Category");
  res.json({ message: "Category column removed from Products." });
});

// Change ContactNumber to VARCHAR(15)
app.patch("/suppliers-contact-number", async (req, res) => {
  await pool.query("ALTER TABLE Suppliers MODIFY ContactNumber VARCHAR(15)");
  res.json({ message: "ContactNumber changed to VARCHAR(15)." });
});

// Add a NOT NULL constraint to ProductName
app.patch("/products-name-not-null", async (req, res) => {
  await pool.query("ALTER TABLE Products MODIFY ProductName TEXT NOT NULL");
  res.json({ message: "NOT NULL constraint added to ProductName." });
});

// ================= Task 6: insert the starting data =================

app.post("/seed", async (req, res) => {
  // Stop if the data was inserted before, so it isn't duplicated
  const [existing] = await pool.query("SELECT * FROM Suppliers WHERE SupplierName = 'FreshFoods'");
  if (existing.length > 0) {
    return res.status(409).json({ message: "Seed data was already inserted." });
  }

  // a. the supplier
  const [supplier] = await pool.query(
    "INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES ('FreshFoods', '01001234567')"
  );
  const supplierId = supplier.insertId;

  // b. the three products, all provided by 'FreshFoods'
  const [milk] = await pool.query(
    "INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES ('Milk', 15.00, 50, ?)",
    [supplierId]
  );
  await pool.query(
    "INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES ('Bread', 10.00, 30, ?)",
    [supplierId]
  );
  await pool.query(
    "INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES ('Eggs', 20.00, 40, ?)",
    [supplierId]
  );

  // c. the sale of 2 units of 'Milk' on 2025-05-20
  await pool.query(
    "INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, 2, '2025-05-20')",
    [milk.insertId]
  );

  res.status(201).json({ message: "Seed data inserted successfully." });
});

// ================= Tasks 9 - 13: reports =================

// Task 9: total quantity sold for each product
app.get("/reports/total-sold", async (req, res) => {
  const [rows] = await pool.query(`
    SELECT p.ProductName, IFNULL(SUM(s.QuantitySold), 0) AS TotalQuantitySold
    FROM Products p
    LEFT JOIN Sales s ON s.ProductID = p.ProductID
    GROUP BY p.ProductID, p.ProductName
  `);
  res.json(rows);
});

// Task 10: product with the highest stock quantity
app.get("/reports/highest-stock", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM Products ORDER BY StockQuantity DESC LIMIT 1");
  if (rows.length === 0) {
    return res.status(404).json({ message: "No products found." });
  }
  res.json(rows[0]);
});

// Task 11: suppliers whose names start with 'F'
app.get("/reports/suppliers-start-with-f", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM Suppliers WHERE SupplierName LIKE 'F%'");
  res.json(rows);
});

// Task 12: products that have never been sold
app.get("/reports/never-sold", async (req, res) => {
  const [rows] = await pool.query(`
    SELECT p.*
    FROM Products p
    LEFT JOIN Sales s ON s.ProductID = p.ProductID
    WHERE s.SaleID IS NULL
  `);
  res.json(rows);
});

// Task 13: all sales with product name, quantity sold and sale date
app.get("/reports/sales-details", async (req, res) => {
  const [rows] = await pool.query(`
    SELECT p.ProductName, s.QuantitySold, s.SaleDate
    FROM Sales s
    JOIN Products p ON p.ProductID = s.ProductID
  `);
  res.json(rows);
});

// Tasks 14 - 16 (the store_manager user) are in store_manager.sql

// ================= Fallbacks =================

// Unknown routes
app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

// Errors. Express 5 sends errors thrown in async handlers here automatically.
app.use((err, req, res, next) => {
  // Deleting a row that other rows still point to (e.g. a product that has sales)
  if (err.code === "ER_ROW_IS_REFERENCED_2") {
    return res.status(409).json({ message: "Cannot delete it because other records use it." });
  }
  // Using a SupplierID or ProductID that doesn't exist
  if (err.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(400).json({ message: "SupplierID or ProductID does not exist." });
  }
  res.status(500).json({ message: "Something went wrong.", error: err.message });
});

// ================= Start =================

async function start() {
  await createDatabaseAndTables();
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

start();
