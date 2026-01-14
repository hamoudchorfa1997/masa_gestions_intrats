# Mongoose Models Documentation

This directory contains all Mongoose models for the MASA Gestion des Intrants application.

## Setup

### 1. Environment Variables

Add the following to your `.env.local` file:

```env
MONGODB_URI=mongodb://localhost:27017/masa-gestion-intrants
# Or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/masa-gestion-intrants?retryWrites=true&w=majority
```

### 2. Database Connection

The database connection is managed in `lib/db.ts` and uses connection caching to prevent connection exhaustion in serverless environments.

## Models Overview

### Core Models

- **Institution** - Organizations (MA, CAAM, CSA, CDD)
- **Role** - User roles with permissions
- **User** - System users
- **Product** - Agricultural products (fertilizers, etc.)

### Campaign Management

- **Campaign** - Agricultural campaigns with product settings
- **Besoin** - Needs/requirements for campaigns
- **Consultation** - Tender/consultation process with offers
- **Contract** - Awarded contracts
- **LetterOfCredit** - Financial guarantees
- **Reception** - Product reception tracking

### Sales & Distribution

- **Beneficiaire** - Beneficiaries/suppliers
- **AutorisationAchat** - Purchase authorizations
- **Sale** - Sales transactions with payments

### Inventory Management

- **Entrepot** - Warehouses
- **Stock** - Stock levels (theoretical vs actual)
- **StockMovement** - Stock movement history
- **Ecart** - Discrepancies (stock, financial, delivery)

## Usage Examples

### Connecting to Database

```typescript
import dbConnect from '@/lib/db';

export default async function handler(req, res) {
  await dbConnect();
  // Your code here
}
```

### Creating a Document

```typescript
import dbConnect from '@/lib/db';
import { Product } from '@/models';

export default async function handler(req, res) {
  await dbConnect();
  
  const product = await Product.create({
    name: 'NPK Fertilizer',
    unit: 'kg'
  });
  
  res.json(product);
}
```

### Querying with Population

```typescript
import dbConnect from '@/lib/db';
import { User } from '@/models';

export default async function handler(req, res) {
  await dbConnect();
  
  const users = await User.find()
    .populate('roleId')
    .populate('institutionId')
    .exec();
  
  res.json(users);
}
```

### Complex Query Example

```typescript
import dbConnect from '@/lib/db';
import { Campaign, Besoin } from '@/models';

export default async function handler(req, res) {
  await dbConnect();
  
  // Get all besoins for open campaigns
  const openCampaigns = await Campaign.find({ status: 'OPEN' });
  const campaignIds = openCampaigns.map(c => c._id);
  
  const besoins = await Besoin.find({
    campaignId: { $in: campaignIds },
    status: 'APPROVED'
  })
    .populate('campaignId')
    .populate('products.productId')
    .populate('createdBy')
    .exec();
  
  res.json(besoins);
}
```

### Creating with Nested Documents

```typescript
import dbConnect from '@/lib/db';
import { Campaign } from '@/models';

export default async function handler(req, res) {
  await dbConnect();
  
  const campaign = await Campaign.create({
    name: 'Campaign 2024',
    startDateAt: new Date('2024-01-01'),
    endDateAt: new Date('2024-12-31'),
    status: 'OPEN',
    settings: [
      {
        productId: '507f1f77bcf86cd799439011',
        unitPrice: 100,
        subsidyRate: 0.5,
        dosePerHa: 200
      }
    ]
  });
  
  res.json(campaign);
}
```

### Handling Stock Movements

```typescript
import dbConnect from '@/lib/db';
import { Stock, StockMovement } from '@/models';
import mongoose from 'mongoose';

export default async function handler(req, res) {
  await dbConnect();
  
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    // Update stock
    const stock = await Stock.findOneAndUpdate(
      { entrepotId: req.body.entrepotId, productId: req.body.productId },
      {
        $inc: { actualQuantity: req.body.quantity },
        lastUpdatedAt: new Date()
      },
      { session, new: true }
    );
    
    // Create movement record
    await StockMovement.create([{
      stockId: stock._id,
      type: req.body.type,
      quantity: req.body.quantity,
      referenceId: req.body.referenceId
    }], { session });
    
    await session.commitTransaction();
    res.json(stock);
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}
```

## Model Relationships

```
Institution
  └─> User (institutionId)

Role
  └─> User (roleId)

Campaign
  ├─> Besoin (campaignId)
  └─> AutorisationAchat (campaignId)

Product
  ├─> Campaign.settings (productId)
  ├─> Besoin.products (productId)
  ├─> Stock (productId)
  └─> Sale.soldProducts (productId)

Besoin
  └─> Consultation (besoinsId)

Consultation
  └─> Contract (consultationId)

Contract
  └─> LetterOfCredit (contractId)

LetterOfCredit
  └─> Reception (letterOfCreditId)

Beneficiaire
  ├─> Contract (fournisseurId)
  └─> AutorisationAchat (beneficiaireId)

AutorisationAchat
  └─> Sale (autorisationAchatId)

Entrepot
  ├─> Stock (entrepotId)
  └─> Sale (entrepotId)

Stock
  └─> StockMovement (stockId)
```

## Indexes

The following models have indexes for performance:

- **Stock**: Compound index on `(entrepotId, productId)` - unique
- **StockMovement**: Index on `(stockId, createdAt)`
- **Ecart**: Index on `(type, isValidated)`

## TypeScript Types

All models export their TypeScript interfaces:

```typescript
import type { IProduct, IUser, ICampaign } from '@/models';

const product: IProduct = {
  name: 'NPK',
  unit: 'kg'
};
```

## Notes

- All models use `timestamps: true` which automatically adds `createdAt` and `updatedAt` fields
- Models use the singleton pattern to prevent recompilation in development
- Nested schemas (like Campaign.settings) don't have their own `_id` by default
- Use transactions for operations that modify multiple collections
