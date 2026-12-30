
CREATE DATABASE MedicineRedistributionDB;

USE MedicineRedistributionDB;


CREATE TABLE Organizations (
    OrganizationID INT AUTO_INCREMENT PRIMARY KEY,
    OrganizationName VARCHAR(100) NOT NULL,
    OrganizationType VARCHAR(50),
    Address VARCHAR(200),
    City VARCHAR(50),
    Phone VARCHAR(15),
    Email VARCHAR(100)
);


CREATE TABLE Medicines (
    MedicineID INT AUTO_INCREMENT PRIMARY KEY,
    MedicineName VARCHAR(100) NOT NULL,
    Category VARCHAR(50),
    Description VARCHAR(200)
);


CREATE TABLE MedicineStock (
    StockID INT AUTO_INCREMENT PRIMARY KEY,
    MedicineID INT NOT NULL,
    OrganizationID INT NOT NULL,
    BatchNumber VARCHAR(50) NOT NULL,
    Quantity INT NOT NULL,
    ManufacturingDate DATE,
    ExpiryDate DATE NOT NULL,

    FOREIGN KEY (MedicineID)
    REFERENCES Medicines(MedicineID),

    FOREIGN KEY (OrganizationID)
    REFERENCES Organizations(OrganizationID),

    CHECK (Quantity >= 0)
);


CREATE TABLE ExpiryAlerts (
    AlertID INT AUTO_INCREMENT PRIMARY KEY,
    StockID INT NOT NULL,
    AlertDate DATE NOT NULL,
    AlertMessage VARCHAR(200),
    AlertStatus VARCHAR(30) DEFAULT 'Pending',

    FOREIGN KEY (StockID)
    REFERENCES MedicineStock(StockID)
);


CREATE TABLE Redistribution (
    RedistributionID INT AUTO_INCREMENT PRIMARY KEY,
    StockID INT NOT NULL,
    FromOrganizationID INT NOT NULL,
    ToOrganizationID INT NOT NULL,
    Quantity INT NOT NULL,
    TransferDate DATE,
    Status VARCHAR(30) DEFAULT 'Pending',

    FOREIGN KEY (StockID)
    REFERENCES MedicineStock(StockID),

    FOREIGN KEY (FromOrganizationID)
    REFERENCES Organizations(OrganizationID),

    FOREIGN KEY (ToOrganizationID)
    REFERENCES Organizations(OrganizationID),

    CHECK (Quantity > 0),
    CHECK (FromOrganizationID <> ToOrganizationID)
);


INSERT INTO Organizations
(OrganizationName, OrganizationType, Address, City, Phone, Email)
VALUES
('ABC Hospital', 'Hospital', 'Gandhipuram', 'Coimbatore', '9876543210', 'abc@gmail.com'),
('City Pharmacy', 'Pharmacy', 'RS Puram', 'Coimbatore', '9876543211', 'city@gmail.com'),
('XYZ Medical Center', 'Hospital', 'Peelamedu', 'Coimbatore', '9876543212', 'xyz@gmail.com');


INSERT INTO Medicines
(MedicineName, Category, Description)
VALUES
('Paracetamol', 'Tablet', 'Fever and pain relief'),
('Cetirizine', 'Tablet', 'Allergy relief'),
('Vitamin C', 'Supplement', 'Vitamin supplement'),
('Amoxicillin', 'Antibiotic', 'Antibiotic medicine');


INSERT INTO MedicineStock
(MedicineID, OrganizationID, BatchNumber, Quantity, ManufacturingDate, ExpiryDate)
VALUES
(1, 1, 'PAR101', 500, '2026-01-10', '2027-01-15'),
(2, 1, 'CET102', 200, '2026-02-10', '2027-02-15'),
(3, 2, 'VIT103', 300, '2026-03-10', '2027-03-15'),
(4, 3, 'AMO104', 100, '2026-01-15', '2027-01-10');


SELECT * FROM Organizations;


SELECT * FROM Medicines;


SELECT * FROM MedicineStock;


SELECT
    StockID,
    MedicineID,
    OrganizationID,
    BatchNumber,
    Quantity,
    ExpiryDate
FROM MedicineStock
WHERE ExpiryDate BETWEEN CURDATE()
AND DATE_ADD(CURDATE(), INTERVAL 30 DAY);


SELECT *
FROM MedicineStock
WHERE ExpiryDate < CURDATE();


SELECT
    m.MedicineName,
    o.OrganizationName,
    s.BatchNumber,
    s.Quantity,
    s.ExpiryDate
FROM MedicineStock s
JOIN Medicines m ON s.MedicineID = m.MedicineID
JOIN Organizations o ON s.OrganizationID = o.OrganizationID
WHERE s.Quantity > 0
AND s.ExpiryDate >= CURDATE();


SELECT
    r.RedistributionID,
    m.MedicineName,
    o1.OrganizationName AS FromOrganization,
    o2.OrganizationName AS ToOrganization,
    r.Quantity,
    r.TransferDate,
    r.Status
FROM Redistribution r
JOIN MedicineStock s ON r.StockID = s.StockID
JOIN Medicines m ON s.MedicineID = m.MedicineID
JOIN Organizations o1 ON r.FromOrganizationID = o1.OrganizationID
JOIN Organizations o2 ON r.ToOrganizationID = o2.OrganizationID;


INSERT INTO ExpiryAlerts
(StockID, AlertDate, AlertMessage, AlertStatus)
SELECT
    StockID,
    CURDATE(),
    'Medicine expires within 30 days',
    'Pending'
FROM MedicineStock
WHERE ExpiryDate BETWEEN CURDATE()
AND DATE_ADD(CURDATE(), INTERVAL 30 DAY);
