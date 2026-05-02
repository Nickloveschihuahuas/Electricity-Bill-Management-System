# Database Directory

This directory is intentionally left empty.
The database (MySQL) is created separately using the `ebms.sql` file in the project root.

## Database: EBS

### Tables:
1. **login** - User authentication (meter_no, username, password, user_type)
2. **customer** - Customer details (name, meter_no, address, city, state, email, phone)
3. **meter_info** - Meter configuration (meter_no, meter_location, meter_type, phase_code)
4. **tax** - Tax configuration (cost_per_unit, meter_rent, service_charge)
5. **bill** - Bill records (bill_id, meter_no, month, units, totalbill, status)

### SQL Features Used:
- Foreign Keys
- Joins
- Views
- Triggers
- Transactions
- Locking (FOR UPDATE, LOCK TABLES)
