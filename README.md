# ResQNet — Emergency Medical Resource Coordination Network

ResQNet is a student-built emergency medical resource coordination project designed to demonstrate how emergency requests can be connected with available medical resources such as hospital beds, blood units and ambulances.

The project uses a React frontend, a Node.js and Express backend, and a MySQL relational database. It demonstrates provider and inventory management, emergency request creation, resource matching, provider responses, reservations and request tracking.

**Project status:** Academic prototype using a locally hosted database and demonstration provider/inventory records. It is not connected to live hospitals, blood banks, ambulance networks or emergency services.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MySQL 8.0 |
| Database connectivity | mysql2 |
| API communication | REST APIs |
| Development tools | VS Code, MySQL Workbench, PowerShell |

## Project Architecture

```text
React Frontend
      |
      | HTTP Requests
      v
Node.js + Express Backend
      |
      | MySQL Connection
      v
MySQL Database (resqnet)
```

The frontend communicates with the backend through API endpoints. The backend processes requests and interacts with the MySQL database to retrieve or update project records.

## Main Features

- **Emergency Request Management:** Create emergency requests with the required medical resources.
- **Provider Management:** Maintain records for hospitals, blood banks and ambulance service providers.
- **Inventory Management:** Store and update resource quantities, including ICU beds, blood units and ambulances.
- **Resource Matching:** Identify suitable sample providers based on resource requirements and location.
- **Area Expansion:** Demonstrate searching beyond the initially selected locality when the required sample resource is unavailable nearby.
- **Provider Responses:** Record whether a provider accepts or rejects a request and the quantity it can offer.
- **Reservation Management:** Demonstrate reservation records and inventory quantity updates.
- **Request Tracking:** Display the status of an emergency request and its resource items.
- **DBMS Implementation:** Include SQL queries, joins, subqueries, views, indexes, stored procedures, a stored function, a trigger and cursor-based processing.

## Database Overview

The project uses a MySQL database named `resqnet`.

The database contains relational tables for:

- Users and provider users
- Providers and provider applications
- Resources and inventory
- Emergency requests and request items
- Provider responses
- Reservations and reservation fulfilments
- Request history
- Donor profiles
- Guest request access
- Email verification tokens
- Admin audit logs

The project also includes the database view:

`vw_resqnet_emergency_resource_status`

### Stored Database Objects

The DBMS implementation includes:

- **View:** `vw_resqnet_emergency_resource_status`
- **Stored Procedures:** `sp_get_emergency_resource_status`, `sp_pending_emergency_summary`
- **Stored Function:** `fn_remaining_resource_quantity`
- **Trigger:** `trg_validate_reservation_fulfilment`
- **Cursor:** Implemented inside `sp_pending_emergency_summary`

These objects demonstrate the use of procedural SQL and database-side operations as part of the project.

## Run on Windows (PowerShell)

### Prerequisites

Install or configure:

- Node.js
- MySQL Server 8.0
- MySQL Workbench (recommended)
- VS Code

Check the installed versions:

```powershell
node -v
npm -v
```

### 1. Extract and open the project

Open PowerShell in the extracted project directory:

```powershell
cd path\to\project
```

### 2. Configure the MySQL database

Start your local MySQL Server.

Create an empty database:

```sql
CREATE DATABASE resqnet;
```

Open the project SQL files in MySQL Workbench.

Use the current database structure and the appropriate database export/seed file to prepare the database. Import into a new, empty database only. Check SQL files for `DROP TABLE` statements before executing them.

The `schema_old_backup.sql` file is an older backup and should not be treated as the current schema.

### 3. Configure backend environment variables

Inside the `backend` folder, create a file named `.env`.

Add your own local MySQL credentials:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=resqnet
JWT_SECRET=generate_a_new_random_secret
```

Replace the database password with the password configured for your local MySQL account. Generate a separate secret for your local setup.

**Important:** Do not upload or share your `.env` file. It contains private configuration values.

### 4. Install frontend dependencies

Open PowerShell in the project root:

```powershell
npm install
```

### 5. Install backend dependencies

Open another PowerShell terminal:

```powershell
cd path\to\project\backend
npm install
```

### 6. Start the backend

From the `backend` directory, run the start command defined in `backend/package.json`. For example, if the project defines a `start` script:

```powershell
npm start
```

The backend is configured to use port `5000`.

### 7. Start the frontend

Open another terminal in the project root:

```powershell
npm run dev
```

Open the local URL printed by Vite, normally:

`http://localhost:5173`

## Backend API Overview

The backend exposes REST API routes for the main project operations.

| Endpoint | Purpose |
|---|---|
| `/api/health` | Check backend availability |
| `/api/db-check` | Check database connectivity |
| `/api/providers` | Retrieve provider records |
| `/api/inventory` | Retrieve inventory records |
| `/api/emergency` | Emergency request operations |
| `/api/matching/:id/matches` | Retrieve matching providers |
| `/api/provider-responses` | Record provider responses |
| `/api/reservations` | Handle reservation operations |

The exact supported HTTP methods and request parameters are defined in the backend route files.

## Recommended Demonstration Flow

A suggested demonstration for the project:

1. Open the ResQNet frontend.
2. Navigate to the emergency request section.
3. Select Ludhiana and a demonstration locality such as Model Town.
4. Select an emergency type.
5. Choose the required resources, such as an ICU bed, O- blood and an ambulance.
6. Submit the request.
7. Demonstrate the matching results returned by the backend.
8. Show provider responses and the reservation workflow.
9. Open the request tracking page and explain the request status.
10. Open MySQL Workbench to demonstrate the corresponding database records and SQL implementation.

Use the demonstration records available in the database. Do not describe sample providers as real participating facilities.

## DBMS Concepts Demonstrated

The project provides practical implementation of the following DBMS concepts:

- Relational database design
- Tables, primary keys and foreign keys
- Relationships between providers, resources and emergency requests
- SQL DDL and DML operations
- SELECT queries and filtering
- Joins and aggregate functions
- GROUP BY and nested queries
- Views and indexes
- Stored procedures and functions
- Triggers and cursors
- Transactions and data consistency
- Backend-to-database connectivity

## Testing and Verification

The following checks can be performed during evaluation:

- Verify that the backend starts successfully.
- Check the `/api/health` endpoint.
- Check database connectivity through `/api/db-check`.
- Retrieve provider and inventory records.
- Update an inventory quantity and verify the change.
- Create an emergency request.
- Retrieve matching providers.
- Record a provider response.
- Demonstrate reservation and inventory updates.
- Execute the DBMS implementation and query files in MySQL Workbench.

## Prototype Limitations

ResQNet is an academic demonstration project. Its current limitations include:

- Provider and inventory records are demonstration data, not verified live facility feeds.
- Real hospital availability is not connected.
- Ambulance dispatch and live GPS tracking are not implemented.
- Blood bank inventory is not connected to actual blood banks.
- Matching results are based on the available project data and do not represent medical triage.
- Reservation records demonstrate database workflows; they do not constitute real-world hospital or ambulance confirmations.
- The system is not a replacement for emergency services.

For real emergencies in India, call **112**.

## Future Scope

Possible future improvements include:

- Verified hospital, blood bank and ambulance onboarding.
- Secure provider authentication and role-based access.
- Live inventory updates through authorized integrations.
- GPS-based location and distance calculations.
- Real-time notifications and provider responses.
- Integration with authorized emergency response services.
- Stronger security, audit and deployment infrastructure.

## Academic Project

ResQNet is developed as a student project to demonstrate the application of frontend development, backend APIs, relational database management and SQL programming to an emergency medical resource coordination use case.
