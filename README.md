# Coal Shop Billing Application

A full-stack Coal Shop Billing application built with **Angular 19+** (frontend) and **Java 21 + Spring Boot 3.4** (backend), using **Google Sheets** as cloud storage (via Google Drive).

## Project Structure

```
Coal_billing/
├── backend/                          # Spring Boot 3.4 + Java 21
│   ├── pom.xml
│   └── src/main/java/com/coalbilling/
│       ├── CoalBillingApplication.java
│       ├── config/
│       │   ├── CorsConfig.java
│       │   └── GoogleSheetsConfig.java
│       ├── model/
│       │   ├── Bill.java
│       │   ├── Customer.java
│       │   ├── DashboardSummary.java
│       │   ├── Report.java
│       │   └── StockMovement.java
│       ├── service/
│       │   ├── GoogleSheetsService.java
│       │   ├── BillService.java
│       │   ├── StockService.java
│       │   ├── CustomerService.java
│       │   └── ReportService.java
│       └── controller/
│           ├── DashboardController.java
│           ├── BillController.java
│           ├── StockController.java
│           ├── CustomerController.java
│           └── ReportController.java
│
└── frontend/                         # Angular 19+ Standalone Components
    ├── package.json
    ├── angular.json
    └── src/
        ├── index.html
        ├── main.ts
        ├── styles.scss
        └── app/
            ├── app.component.ts
            ├── app.config.ts
            ├── app.routes.ts
            ├── models/models.ts
            ├── services/
            │   ├── dashboard.service.ts
            │   ├── bill.service.ts
            │   ├── stock.service.ts
            │   ├── customer.service.ts
            │   └── report.service.ts
            └── components/
                ├── sidebar/sidebar.component.ts
                ├── dashboard/dashboard.component.ts
                ├── billing/billing.component.ts
                ├── stock/stock.component.ts
                ├── customers/customers.component.ts
                └── reports/reports.component.ts
```

## Features

| Page | Description |
|------|-------------|
| **Dashboard** | Today's sales overview, current stock, sold today, today's bills table |
| **Billing** | Create new bills (customer, quantity, price/ton, auto-total), billing history (7/30 days), print invoices |
| **Stock Management** | Record IN/OUT stock movements, current stock balance, movement history |
| **Customers** | Customer list with search, auto-created from bills, add/delete customers |
| **Reports** | Date range reports with sales summary, export to CSV |

## Prerequisites

- **Java 21** (JDK)
- **Maven 3.9+**
- **Node.js 20+** and **npm 10+**
- **Angular CLI**: `npm install -g @angular/cli`
- **Google Cloud Account** with Sheets API enabled

---

## Google Sheets Setup (Database)

### Step 1: Create a Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or use existing)
3. Enable **Google Sheets API** (APIs & Services → Library → search "Google Sheets API")

### Step 2: Create Service Account Credentials
1. Go to **APIs & Services → Credentials**
2. Click **Create Credentials → Service Account**
3. Name it (e.g., `coal-billing-service`)
4. Click **Done**
5. Click on the service account → **Keys** tab → **Add Key → Create new key → JSON**
6. Download the JSON file

### Step 3: Create the Google Spreadsheet
1. Go to [Google Sheets](https://sheets.google.com) and create a new spreadsheet
2. Name it "Coal Billing Data"
3. Copy the **Spreadsheet ID** from the URL:
   ```
   https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/edit
   ```
4. **Share the spreadsheet** with the service account email (found in the JSON file under `client_email`) — give **Editor** access

### Step 4: Configure the Backend
1. Copy the downloaded JSON credentials file to:
   ```
   backend/src/main/resources/credentials.json
   ```
2. Set the spreadsheet ID in `backend/src/main/resources/application.properties`:
   ```properties
   google.spreadsheet.id=YOUR_SPREADSHEET_ID_HERE
   ```
   Or set it as an environment variable:
   ```
   export GOOGLE_SPREADSHEET_ID=your_spreadsheet_id
   ```

The application will automatically create three sheets in your spreadsheet:
- **Bills** — stores all billing records
- **StockMovements** — stores stock IN/OUT movements
- **Customers** — stores customer information

---

## Running the Application

### Backend (Spring Boot)

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

The API server starts at `http://localhost:8080`

### Frontend (Angular)

```bash
cd frontend
npm install
ng serve
```

The app opens at `http://localhost:4200`

> The Angular dev server proxies `/api/*` requests to `http://localhost:8080` via `proxy.conf.json`.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Dashboard summary |
| POST | `/api/bills` | Create a new bill |
| GET | `/api/bills?days=7` | Get bills (7 or 30 days) |
| GET | `/api/bills/today` | Today's bills |
| DELETE | `/api/bills/{id}` | Delete a bill |
| POST | `/api/stock/movement` | Record stock movement |
| GET | `/api/stock/movements?days=7` | Get movements |
| GET | `/api/stock/balance` | Current stock balance |
| GET | `/api/customers` | All customers |
| POST | `/api/customers` | Add customer |
| DELETE | `/api/customers/{id}` | Delete customer |
| GET | `/api/reports?fromDate=&toDate=` | Generate report |

---

## Design

- **Dark theme** with navy blue (`#0f172a`) background
- **Orange accent** (`#f97316`) for primary actions and active states
- **Green** for amounts/positive values, **Red** for outgoing/delete
- Responsive sidebar navigation with Material Icons
- Card-based layout with subtle borders and hover effects
