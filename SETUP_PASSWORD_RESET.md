# Configuration du système de réinitialisation sécurisée de mot de passe

## Vue d'ensemble

Ce document décrit comment configurer et utiliser le système de réinitialisation sécurisée de mot de passe dans l'application Masa Gestion des Intrants.

## Workflow sécurisé

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. Admin clique sur le bouton "Reset Password" dans la table    │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. Frontend appelle POST /api/utilisateurs/request-password-reset│
│    avec l'ID utilisateur                                        │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. Backend génère un token unique et temporaire (24h)           │
│    - Stocké dans la table PasswordResetToken                    │
│    - Associé à l'utilisateur                                    │
│    - Avec date d'expiration                                     │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. Email envoyé à l'utilisateur avec lien de réinitialisation   │
│    Format: /reset-password?token=<unique_token>                 │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. Utilisateur reçoit l'email et clique sur le lien             │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 6. Frontend affiche la page /reset-password?token=...           │
│    - Vérifie le token auprès du backend                         │
│    - Affiche un formulaire pour entrer le nouveau mot de passe  │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 7. Utilisateur saisit et confirme son nouveau mot de passe      │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 8. Frontend envoie POST /api/utilisateurs/verify-reset-token    │
│    avec token + nouveaux mots de passe                          │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 9. Backend vérifie:                                             │
│    - Token valide et non expiré                                 │
│    - Token non déjà utilisé                                     │
│    - Validation des mots de passe                               │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 10. Backend:                                                    │
│     - Hash le nouveau mot de passe (bcryptjs)                   │
│     - Mettrait à jour le mot de passe utilisateur               │
│     - Marque le token comme utilisé                             │
│     - Supprime automatiquement les tokens expirés                │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 11. Frontend redirige vers /auth/login                          │
│     L'utilisateur peut maintenant se connecter avec le nouveau  │
│     mot de passe                                                │
└─────────────────────────────────────────────────────────────────┘
```

## Fichiers créés/modifiés

### 1. **Modèle de données** (`models/PasswordResetToken.ts`)

- Stocke les tokens de réinitialisation
- Associe chaque token à un utilisateur
- Inclut la date d'expiration
- Marque les tokens comme utilisés

### 2. **API pour initier la réinitialisation** (`pages/api/utilisateurs/request-password-reset.ts`)

- Vérification des permissions administrateur
- Génération d'un token unique de 32 bytes
- Expiration après 24 heures
- Suppression des tokens précédents non utilisés
- Appelle la fonction d'envoi d'email

### 3. **API pour vérifier et mettre à jour le mot de passe** (`pages/api/utilisateurs/verify-reset-token.ts`)

- **GET**: Vérifie la validité du token
- **POST**: Mettait à jour le mot de passe
  - Valide le token
  - Hash le nouveau mot de passe
  - Marque le token comme utilisé

### 4. **Page de réinitialisation** (`pages/reset-password.tsx`)

- Page publique accessible avec le token
- Vérifie le token au chargement
- Formulaire pour entrer le nouveau mot de passe
- Affiche l'email de l'utilisateur
- Gestion des erreurs

### 5. **Service API client** (`lib/api/services/utilisateurs.ts`)

- Méthodes pour appeler les endpoints de réinitialisation

### 6. **Hooks React** (`lib/api/hooks/useUtilisateurs.ts`)

- `useRequestPasswordReset()` - Demander une réinitialisation
- `useVerifyResetToken()` - Vérifier un token
- `useResetPassword()` - Réinitialiser le mot de passe

### 7. **Interface administrateur** (`pages/administration/utilisateurs/index.tsx`)

- Bouton "Reset Password" remplacé par une vraie action
- Appelle `request-password-reset` au lieu de rediriger
- Affiche des toasts de confirmation/erreur

### 8. **Template d'email** (`lib/email/passwordReset.ts`)

- Template HTML professionnel
- Instructions de sécurité
- Lien vers la page de réinitialisation
- Affiche la date d'expiration

## Configuration requise

### Variables d'environnement

Ajouter à `.env.local`:

```env
# Email service configuration (remplacer selon votre service)
EMAIL_SERVICE=gmail  # ou sendgrid, aws-ses, resend, etc.
EMAIL_FROM=noreply@masaintrants.com
EMAIL_USER=votre-email@gmail.com
EMAIL_PASSWORD=votre-mot-de-passe-app

# Ou pour SendGrid:
SENDGRID_API_KEY=votre-clé-sendgrid

# Ou pour AWS SES:
AWS_SES_REGION=eu-west-1
AWS_ACCESS_KEY_ID=votre-clé
AWS_SECRET_ACCESS_KEY=votre-secret
```

### Installation des dépendances d'email

Selon votre service email choisi:

```bash
# Pour Nodemailer (Gmail, SMTP)
yarn add nodemailer
yarn add -D @types/nodemailer

# Ou pour SendGrid
yarn add @sendgrid/mail

# Ou pour AWS SES
yarn add @aws-sdk/client-ses

# Ou pour Resend
yarn add resend
```

## Configuration du service d'email

Modifiez `lib/email/passwordReset.ts` pour implémenter votre service:

### Exemple avec Nodemailer (Gmail):

```typescript
import nodemailer from "nodemailer";

export const sendPasswordResetEmail = async (
  params: PasswordResetEmailParams,
): Promise<boolean> => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    const emailHTML = generatePasswordResetEmailHTML(params);

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: params.userEmail,
      subject: "Réinitialisation de votre mot de passe",
      html: emailHTML,
    });

    return true;
  } catch (error) {
    console.error("Failed to send password reset email:", error);
    return false;
  }
};
```

### Exemple avec SendGrid:

```typescript
import sgMail from "@sendgrid/mail";

sgMail.setApiKey(process.env.SENDGRID_API_KEY || "");

export const sendPasswordResetEmail = async (
  params: PasswordResetEmailParams,
): Promise<boolean> => {
  try {
    const emailHTML = generatePasswordResetEmailHTML(params);

    await sgMail.send({
      to: params.userEmail,
      from: process.env.EMAIL_FROM || "noreply@masaintrants.com",
      subject: "Réinitialisation de votre mot de passe",
      html: emailHTML,
    });

    return true;
  } catch (error) {
    console.error("Failed to send password reset email:", error);
    return false;
  }
};
```

## Sécurité

✅ **Points de sécurité implémentés:**

1. **Tokens uniques**: Générés avec `randomBytes(32)` - 256 bits de random
2. **Expiration**: Les tokens expirent après 24 heures
3. **Vérification**: Le token doit être valide et non expiré
4. **Single-use**: Chaque token ne peut être utilisé qu'une fois
5. **Hash**: Les mots de passe sont hashés avec bcryptjs (12 rounds)
6. **Permissions**: Seuls les admins peuvent initier une réinitialisation
7. **Validation**: Les mots de passe doivent avoir au moins 7 caractères
8. **Email-only**: L'admin ne voit jamais le lien généré (sauf en dev)
9. **Auto-cleanup**: Les tokens expirés sont auto-supprimés par MongoDB

## Test en développement

En mode développement, le lien de réinitialisation est retourné dans la réponse API pour faciliter les tests:

```json
{
  "message": "Password reset link has been sent to the user's email",
  "resetLink": "http://localhost:3000/reset-password?token=abc123..."
}
```

**⚠️ À SUPPRIMER EN PRODUCTION**

## Traçabilité

Les logs suivants sont générés:

```
[PASSWORD RESET] Reset link for user 123abc: http://localhost:3000/reset-password?token=...
[EMAIL] Sending password reset email to user@example.com
[EMAIL] Reset link: http://localhost:3000/reset-password?token=...
[EMAIL] Expires in: 24 hours
```

## Flux utilisateur

### Pour l'administrateur:

1. Naviguer vers Administration > Utilisateurs
2. Cliquer sur le bouton "Reset Password" (icône clé orange)
3. Recevoir une confirmation

### Pour l'utilisateur:

1. Recevoir un email avec un lien de réinitialisation
2. Cliquer sur le lien (valide 24h)
3. Saisir un nouveau mot de passe
4. Confirmer le mot de passe
5. Recevoir une confirmation et être redirigé vers la connexion
6. Se connecter avec le nouveau mot de passe

## Dépannage

### Le lien d'email n'est pas reçu

- Vérifier la configuration du service d'email
- Vérifier les logs du serveur pour les erreurs
- Vérifier les paramètres d'authentification email

### Le token est invalide

- Le token a peut-être expiré (24h max)
- Demander une nouvelle réinitialisation
- Vérifier que le token n'a pas déjà été utilisé

### Le mot de passe n'a pas changé

- Vérifier que les deux mots de passe correspondent
- Vérifier que le mot de passe a au moins 7 caractères
- Vérifier les logs du serveur

## Prochaines améliorations

- [ ] Intégration complète du service d'email
- [ ] Logging d'audit des réinitialisations
- [ ] Notification par email après changement réussi
- [ ] Lien "renvoyer le mail" si l'utilisateur demande
- [ ] Rate limiting pour éviter les abus
- [ ] SMS comme alternative à l'email
- [ ] Authentification multifacteur avec reset password
