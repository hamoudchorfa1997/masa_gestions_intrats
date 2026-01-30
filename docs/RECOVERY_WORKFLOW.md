# Recovery Workflow Documentation (Recouvrement)

## Overview

The Recovery Workflow module provides a comprehensive 5-step process for managing payment reconciliation between sales and bank transactions.

## Workflow Steps

### 1️⃣ Import (Importer)

**Purpose**: Import bank transactions from CSV files

**Features**:

- CSV file upload with drag-and-drop support
- Template download for correct format
- Automatic validation of required fields
- Duplicate detection
- Error reporting with details

**CSV Format**:

```csv
reference,amount,paidAt,source,invoiceNumber,label
REF001,50000,2024-01-15,BANK_TRANSFER,INV001,Payment for invoice
REF002,75000,2024-01-16,CASH_DEPOSIT,INV002,Cash payment
```

**Fields**:

- `reference`: Unique transaction reference (required)
- `amount`: Transaction amount (required, numeric)
- `paidAt`: Payment date (required, ISO date format)
- `source`: Payment source (CASH_DEPOSIT, BANK_TRANSFER, CHECK_CLEARING)
- `invoiceNumber`: Related invoice number (optional)
- `label`: Transaction description (optional)

### 2️⃣ Automatic Reconciliation (Rapprochement Automatique)

**Purpose**: Automatically match sales with bank transactions

**Matching Criteria**:

1. **By Invoice Number**: Direct match using invoice numbers
2. **By Amount and Date**: Match transactions within ±3 days with identical amounts
3. **Status Calculation**:
   - `MATCHED`: Payment equals expected amount (difference < 0.01)
   - `UNDERPAID`: Payment less than expected
   - `OVERPAID`: Payment exceeds expected
   - `UNPAID`: No matching payment found

**Output**:

- Number of successful matches
- Number of unmatched items
- Detailed list of reconciliations with status

### 3️⃣ Manual Correction (Correction Manuelle)

**Purpose**: Review and manually correct reconciliations

**Features**:

- Search by invoice number
- Filter by reconciliation status
- Inline editing of:
  - Paid amount
  - Comments/notes
- Automatic recalculation of differences and status
- Real-time validation

**Status Colors**:

- 🟢 Green: MATCHED
- 🟠 Orange: UNDERPAID
- 🟡 Yellow: OVERPAID
- 🔴 Red: UNPAID

### 4️⃣ Validate (Valider)

**Purpose**: Review and validate reconciliations

**Features**:

- Summary dashboard with statistics
- Bulk selection of reconciliations
- Validate multiple items at once
- Postpone problematic items with comments
- Validation tracking (user, date)

**Dashboard Metrics**:

- Total reconciliations
- Matched items
- Items needing attention
- Validated items

### 5️⃣ Postpone (Reporter)

**Purpose**: Postpone items requiring further investigation

**Features**:

- Bulk postpone with reason
- Optional comments for tracking
- Status change to UNPAID for reprocessing
- History preservation

## API Endpoints

### Bank Transactions

#### GET `/api/recouvrement/bank-transactions`

List bank transactions with pagination and filters

**Query Parameters**:

- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `search`: Search in reference or invoice number

**Response**:

```json
{
  "transactions": [...],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "pages": 10
  }
}
```

#### POST `/api/recouvrement/bank-transactions/import`

Import transactions from CSV file

**Request**: `multipart/form-data` with file upload

**Response**:

```json
{
  "success": true,
  "imported": 45,
  "duplicates": 3,
  "errors": 2,
  "errorDetails": [...]
}
```

### Reconciliations

#### GET `/api/recouvrement/reconciliation`

List reconciliations with pagination and filters

**Query Parameters**:

- `page`: Page number
- `limit`: Items per page
- `status`: Filter by status (MATCHED, UNDERPAID, OVERPAID, UNPAID, ALL)
- `search`: Search by invoice number

#### POST `/api/recouvrement/reconciliation/auto`

Perform automatic reconciliation

**Response**:

```json
{
  "success": true,
  "matched": 38,
  "unmatched": 7,
  "details": {
    "matched": [...],
    "unmatched": [...]
  }
}
```

#### PUT `/api/recouvrement/reconciliation/:id`

Update a specific reconciliation

**Request Body**:

```json
{
  "paidAmount": 50000,
  "status": "MATCHED",
  "comment": "Corrected amount",
  "difference": 0
}
```

#### POST `/api/recouvrement/reconciliation/validate`

Validate selected reconciliations

**Request Body**:

```json
{
  "reconciliationIds": ["id1", "id2", "id3"]
}
```

#### POST `/api/recouvrement/reconciliation/postpone`

Postpone selected reconciliations

**Request Body**:

```json
{
  "reconciliationIds": ["id1", "id2"],
  "comment": "Waiting for bank clarification"
}
```

## Database Models

### BankTransaction

```typescript
{
  reference: string;          // Unique reference
  amount: number;             // Transaction amount
  paidAt: Date;              // Payment date
  source: "CASH_DEPOSIT" | "BANK_TRANSFER" | "CHECK_CLEARING";
  invoiceNumber?: string;     // Optional invoice reference
  centreId?: ObjectId;        // Optional center reference
  rawLabel?: string;          // Original transaction label
  importedAt: Date;          // Import timestamp
}
```

### Reconciliation

```typescript
{
  saleId: ObjectId;                    // Reference to Sale
  bankTransactionId?: ObjectId;        // Reference to BankTransaction
  invoiceNumber: string;               // Invoice number
  expectedAmount: number;              // Expected payment amount
  paidAmount: number;                  // Actual paid amount
  difference: number;                  // Difference (paid - expected)
  status: "MATCHED" | "UNDERPAID" | "OVERPAID" | "UNPAID";
  comment?: string;                    // Optional notes
  validatedBy?: ObjectId;              // User who validated
  validatedAt?: Date;                  // Validation timestamp
}
```

## Components

### ImportStep

- File upload with validation
- CSV template download
- Import progress feedback
- Error handling and reporting

### AutoReconciliationStep

- One-click automatic reconciliation
- Progress indicator
- Results summary with details
- Status badges for each match

### ManualCorrectionStep

- Searchable and filterable table
- Inline editing capabilities
- Real-time calculations
- Save/cancel actions per row

### ValidatePostponeStep

- Summary dashboard
- Bulk selection
- Validate and postpone actions
- Modal for postpone with comments
- Complete workflow button

## Internationalization

Translations are supported in French (fr) and Arabic (ar).

**Key Translation Paths**:

- `recouvrement.workflow`: Main workflow title
- `recouvrement.import.*`: Import step translations
- `recouvrement.reconciliation.*`: Reconciliation translations
- `recouvrement.correction.*`: Correction step translations
- `recouvrement.status.*`: Status translations
- `recouvrement.steps.*`: Step names

## Responsive Design

The workflow is fully responsive with:

- Mobile-friendly stepper (horizontal scroll on small screens)
- Responsive table layouts
- Touch-friendly buttons and inputs
- Adaptive modals and dialogs
- Flexible grid layouts

## Best Practices

### Import

1. Always download and use the CSV template
2. Validate data before import
3. Check for duplicates in your source data
4. Review error details if import fails

### Reconciliation

1. Run automatic reconciliation first
2. Review matched items before proceeding
3. Pay attention to items needing manual review
4. Document reasons for corrections

### Validation

1. Review summary statistics before validating
2. Validate in batches by status
3. Postpone uncertain items with clear reasons
4. Keep track of postponed items for follow-up

### Performance

1. Import in batches of 500-1000 records
2. Use filters to narrow down large datasets
3. Validate in reasonable batch sizes
4. Regular cleanup of old reconciliations

## Security

- All endpoints require authentication
- Session-based access control
- User tracking for auditing
- Data validation on server side
- SQL injection protection via ORM

## Error Handling

The system handles various error scenarios:

- Invalid CSV format
- Duplicate transactions
- Missing required fields
- Database connection issues
- Validation errors
- Concurrency conflicts

All errors are logged and reported to the user with actionable messages.

## Future Enhancements

Potential improvements:

- Excel file support
- Automated email notifications
- Advanced matching algorithms
- Bank API integration
- Scheduled automatic reconciliations
- Reporting and analytics dashboard
- Export functionality
- Audit trail visualization
