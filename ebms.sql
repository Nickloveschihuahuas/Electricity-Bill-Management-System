-- ================= DATABASE =================
CREATE DATABASE IF NOT EXISTS EBS;
USE EBS;

-- ================= LOGIN =================
CREATE TABLE login(
    meter_no VARCHAR(20) PRIMARY KEY,
    username VARCHAR(30) UNIQUE,
    name VARCHAR(30),
    password VARCHAR(20),
    user_type VARCHAR(20)
);

INSERT INTO login VALUES
('101','user1','Aman','pass','user'),
('102','user2','Rahul','pass','user'),
('103','user3','Riya','pass','user');

-- ================= CUSTOMER =================
CREATE TABLE customer(
    name VARCHAR(20),
    meter_no VARCHAR(20) PRIMARY KEY,
    address VARCHAR(50),
    city VARCHAR(30),
    state VARCHAR(30),
    email VARCHAR(40),
    phone VARCHAR(20),
    FOREIGN KEY (meter_no) REFERENCES login(meter_no)
);

INSERT INTO customer VALUES
('Aman','101','Addr1','Delhi','Delhi','a@mail.com','111'),
('Rahul','102','Addr2','Mumbai','MH','b@mail.com','222'),
('Riya','103','Addr3','Kolkata','WB','c@mail.com','333');

-- ================= METER INFO =================
CREATE TABLE meter_info(
    meter_no VARCHAR(20) PRIMARY KEY,
    meter_location VARCHAR(20),
    meter_type VARCHAR(20),
    phase_code VARCHAR(20),
    bill_type VARCHAR(20),
    days INT,
    FOREIGN KEY (meter_no) REFERENCES customer(meter_no)
);

INSERT INTO meter_info VALUES
('101','Indoor','Digital','Single','Monthly',30),
('102','Outdoor','Analog','Three','Monthly',30),
('103','Indoor','Digital','Single','Monthly',30);

-- ================= TAX =================
CREATE TABLE tax(
    tax_id INT PRIMARY KEY,
    cost_per_unit INT,
    meter_rent INT,
    service_charge INT,
    service_tax INT,
    fixed_tax INT
);

INSERT INTO tax VALUES(1,9,47,22,57,18);

-- ================= BILL =================
CREATE TABLE bill(
    bill_id INT AUTO_INCREMENT PRIMARY KEY,
    meter_no VARCHAR(20),
    month VARCHAR(20),
    units INT,
    totalbill INT,
    status VARCHAR(20),
    FOREIGN KEY (meter_no) REFERENCES customer(meter_no)
);

INSERT INTO bill(meter_no,month,units,totalbill,status) VALUES
('101','Jan',120,1080,'paid'),
('102','Jan',200,1800,'unpaid'),
('103','Jan',90,810,'paid');

-- ================= JOINS =================
SELECT c.name, b.month, b.totalbill
FROM customer c
JOIN bill b ON c.meter_no = b.meter_no;

-- ================= VIEW =================
CREATE VIEW bill_summary AS
SELECT c.name, b.month, b.totalbill, b.status
FROM customer c
JOIN bill b ON c.meter_no = b.meter_no;

SELECT * FROM bill_summary;

-- ================= TRIGGER =================
DELIMITER //
CREATE TRIGGER check_bill
BEFORE INSERT ON bill
FOR EACH ROW
BEGIN
    IF NEW.totalbill < 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Total bill cannot be negative';
    END IF;
END //
DELIMITER ;

-- ================= TRANSACTION =================
START TRANSACTION;

UPDATE bill
SET status='paid'
WHERE meter_no='102';

COMMIT;

-- ================= LOCKING =================
START TRANSACTION;
SELECT * FROM bill WHERE meter_no='101' FOR UPDATE;
COMMIT;

LOCK TABLES bill WRITE;
UNLOCK TABLES;

-- ================= FINAL OUTPUT =================
SELECT * FROM customer;
SELECT * FROM bill;