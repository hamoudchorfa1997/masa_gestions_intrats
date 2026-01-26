# API de Gestion des Réceptions

## Endpoints

### 1. Lister les réceptions

**GET** `/api/approvisionnements/receptions`

**Paramètres Query:**

- `page` (number): Numéro de page (défaut: 1)
- `limit` (number): Nombre d'éléments par page (défaut: 10)
- `search` (string): Recherche par letterOfCreditId

**Réponse:**

```json
{
  "data": [
    {
      "_id": "...",
      "letterOfCreditId": "...",
      "receivedProducts": [
        {
          "productId": "...",
          "quantity": 100,
          "qualityStatus": "good"
        }
      ],
      "receivedAt": "2026-01-22T10:00:00Z",
      "hasDamages": false,
      "documents": []
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

---

### 2. Créer une réception

**POST** `/api/approvisionnements/receptions`

**Body:**

```json
{
  "letterOfCreditId": "507f1f77bcf86cd799439011",
  "receivedProducts": [
    {
      "productId": "507f1f77bcf86cd799439012",
      "quantity": 100,
      "qualityStatus": "good"
    }
  ],
  "receivedAt": "2026-01-22T10:00:00Z",
  "hasDamages": false,
  "documents": []
}
```

**Réponse:** `201 Created`

```json
{
  "_id": "...",
  "letterOfCreditId": "...",
  "receivedProducts": [...],
  "receivedAt": "2026-01-22T10:00:00Z",
  "hasDamages": false,
  "documents": []
}
```

---

### 3. Obtenir une réception par ID

**GET** `/api/approvisionnements/receptions/[id]`

**Réponse:** `200 OK`

```json
{
  "_id": "...",
  "letterOfCreditId": {...},
  "receivedProducts": [{...}],
  "receivedAt": "2026-01-22T10:00:00Z",
  "hasDamages": false,
  "documents": []
}
```

---

### 4. Mettre à jour une réception

**PUT** `/api/approvisionnements/receptions/[id]`

**Body:**

```json
{
  "letterOfCreditId": "507f1f77bcf86cd799439011",
  "receivedProducts": [...],
  "receivedAt": "2026-01-22T10:00:00Z",
  "hasDamages": false,
  "documents": []
}
```

**Réponse:** `200 OK` (Réception mise à jour)

---

### 5. Supprimer une réception

**DELETE** `/api/approvisionnements/receptions/[id]`

**Réponse:** `200 OK`

```json
{
  "message": "Reception deleted successfully"
}
```

---

### 6. Ajouter un produit à une réception

**POST** `/api/approvisionnements/receptions/[id]/products`

**Body:**

```json
{
  "productId": "507f1f77bcf86cd799439012",
  "quantity": 50,
  "qualityStatus": "good"
}
```

**Réponse:** `200 OK` (Réception mise à jour avec le nouveau produit)

**Notes:**

- Si le produit existe déjà, la quantité sera ajoutée à la quantité existante
- `qualityStatus` est optionnel (défaut: "good")

---

### 7. Supprimer un produit d'une réception

**DELETE** `/api/approvisionnements/receptions/[id]/products`

**Body:**

```json
{
  "productId": "507f1f77bcf86cd799439012"
}
```

**Réponse:** `200 OK` (Réception mise à jour sans le produit)

---

## Codes d'erreur

- `400 Bad Request`: Données invalides ou ID au mauvais format
- `404 Not Found`: Réception ou produit non trouvé
- `405 Method Not Allowed`: Méthode HTTP non supportée
- `500 Internal Server Error`: Erreur serveur

---

## Hooks React

### useReceptions

```typescript
const { data, isLoading, error } = useReceptions();
```

### useCreateReception

```typescript
const { mutateAsync, isPending } = useCreateReception();
await mutateAsync({ letterOfCreditId, receivedProducts, ... });
```

### useAddProductToReception

```typescript
const { mutateAsync, isPending } = useAddProductToReception();
await mutateAsync({ receptionId, productId, quantity, qualityStatus });
```

### useRemoveProductFromReception

```typescript
const { mutateAsync, isPending } = useRemoveProductFromReception();
await mutateAsync({ receptionId, productId });
```

### useReception (get by id)

```typescript
const { data, isLoading, error } = useReception(receptionId);
```
