# Guide de configuration du service d'email pour la réinitialisation de mot de passe

## ⚡ Configuration rapide avec Gmail (5 minutes)

### Étape 1: Activer les applications moins sécurisées sur Gmail

1. Allez sur https://myaccount.google.com/security
2. Scrollez jusqu'à "Accès des applications moins sécurisées"
3. Activez cette option

### Étape 2: Générer un mot de passe d'application

Si vous avez activé la vérification en 2 étapes :

1. Allez sur https://myaccount.google.com/apppasswords
2. Sélectionnez "Mail" et "Windows Computer" (ou votre OS)
3. Google génère un mot de passe de 16 caractères
4. Copiez ce mot de passe

### Étape 3: Configurer les variables d'environnement

Ajoutez à votre `.env.local`:

```env
EMAIL_USER=votre-email@gmail.com
EMAIL_PASSWORD=votre-mot-de-passe-app
EMAIL_FROM=noreply@masaintrants.com
```

### Étape 4: Installer Nodemailer

```bash
yarn add nodemailer
yarn add -D @types/nodemailer
```

**C'est tout!** Les emails seront maintenant envoyés automatiquement.

---

## 📧 Alternatives de services d'email

### SendGrid

```bash
yarn add @sendgrid/mail
```

**Configuration dans `lib/email/passwordReset.ts`:**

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

    console.log(`[EMAIL] Password reset email sent to ${params.userEmail}`);
    return true;
  } catch (error) {
    console.error("Failed to send password reset email:", error);
    return false;
  }
};
```

**Variables d'environnement:**

```env
SENDGRID_API_KEY=votre-clé-sendgrid
EMAIL_FROM=noreply@masaintrants.com
```

### AWS SES

```bash
yarn add @aws-sdk/client-ses
```

**Configuration dans `lib/email/passwordReset.ts`:**

```typescript
import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";

const sesClient = new SESClient({
  region: process.env.AWS_REGION || "eu-west-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});

export const sendPasswordResetEmail = async (
  params: PasswordResetEmailParams,
): Promise<boolean> => {
  try {
    const emailHTML = generatePasswordResetEmailHTML(params);

    const command = new SendEmailCommand({
      Source: process.env.EMAIL_FROM || "noreply@masaintrants.com",
      Destination: {
        ToAddresses: [params.userEmail],
      },
      Message: {
        Subject: {
          Data: "Réinitialisation de votre mot de passe",
        },
        Body: {
          Html: {
            Data: emailHTML,
          },
        },
      },
    });

    await sesClient.send(command);
    console.log(`[EMAIL] Password reset email sent to ${params.userEmail}`);
    return true;
  } catch (error) {
    console.error("Failed to send password reset email:", error);
    return false;
  }
};
```

**Variables d'environnement:**

```env
AWS_REGION=eu-west-1
AWS_ACCESS_KEY_ID=votre-clé
AWS_SECRET_ACCESS_KEY=votre-secret
EMAIL_FROM=noreply@masaintrants.com
```

### Resend (Recommandé pour les startups)

```bash
yarn add resend
```

**Configuration dans `lib/email/passwordReset.ts`:**

```typescript
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendPasswordResetEmail = async (
  params: PasswordResetEmailParams,
): Promise<boolean> => {
  try {
    const emailHTML = generatePasswordResetEmailHTML(params);

    await resend.emails.send({
      from: process.env.EMAIL_FROM || "noreply@masaintrants.com",
      to: params.userEmail,
      subject: "Réinitialisation de votre mot de passe",
      html: emailHTML,
    });

    console.log(`[EMAIL] Password reset email sent to ${params.userEmail}`);
    return true;
  } catch (error) {
    console.error("Failed to send password reset email:", error);
    return false;
  }
};
```

**Variables d'environnement:**

```env
RESEND_API_KEY=votre-clé-resend
EMAIL_FROM=noreply@masaintrants.com
```

---

## 🧪 Test du système en développement

### Tester sans configurer d'email

Le système affichera simplement le lien dans les logs:

```
[PASSWORD RESET] Reset link for user 123abc: http://localhost:3000/reset-password?token=...
[EMAIL] Reset link for username: http://localhost:3000/reset-password?token=...
```

Vous pouvez copier le lien directement et le tester.

### Tester avec Gmail

1. **Créer un email de test Gmail** (ex: test.masa@gmail.com)
2. **Générer le mot de passe d'application** (voir étape 2 ci-dessus)
3. **Ajouter à `.env.local`:**
   ```env
   EMAIL_USER=test.masa@gmail.com
   EMAIL_PASSWORD=votre-mot-de-passe-app
   EMAIL_FROM=Test Masa <test.masa@gmail.com>
   ```
4. **Relancer le serveur** (`yarn dev`)
5. **Tester la réinitialisation** dans l'interface admin
6. **Vérifier la boîte de réception** du compte utilisateur

---

## 🔒 Sécurité et bonnes pratiques

✅ **Ne jamais committer les identifiants d'email en dur**

- Utilisez toujours les variables d'environnement
- `.env.local` doit être dans `.gitignore`

✅ **Pour la production:**

- Utilisez un domaine email professionnel
- Configurez SPF, DKIM et DMARC pour éviter les spams
- Utilisez un service email fiable (SendGrid, AWS SES, Resend)
- Ne stockez jamais les mots de passe en clair

✅ **Monitoring:**

- Loggez toutes les tentatives de réinitialisation
- Mettre en place des alertes pour les erreurs d'email
- Faire une sauvegarde régulière des logs

---

## 🐛 Dépannage

### Gmail: "Connexion refusée"

- Vérifiez que vous utilisez un **mot de passe d'application** (16 caractères), pas le mot de passe Gmail
- Si vous n'avez pas activé la vérification en 2 étapes, utilisez "Accès des applications moins sécurisées"

### SendGrid: "Authentification invalide"

- Vérifiez la clé API dans le dashboard SendGrid
- Assurez-vous que l'adresse "from" est vérifiée dans SendGrid

### AWS SES: "Email non vérifiée"

- Vérifiez l'adresse email dans AWS SES console
- En mode sandbox, vous devez aussi vérifier les adresses de destination

### Aucun email reçu

- Vérifiez les logs du serveur (`[EMAIL]` logs)
- Regardez le dossier spam/courrier indésirable
- Testez avec un simple email de test avant de déboguer le reset password

---

## 📊 Flux complet de test

1. **Accès à l'interface admin**
   - URL: `http://localhost:3000/administration/utilisateurs`

2. **Créer ou trouver un utilisateur de test**

3. **Cliquer sur le bouton "Reset Password"** (icône clé orange)
   - Vous devez voir: "Lien de réinitialisation envoyé"

4. **Vérifier l'email reçu**
   - L'utilisateur reçoit un email avec un lien valide 24h

5. **Cliquer sur le lien de l'email**
   - Redirection vers `http://localhost:3000/reset-password?token=...`

6. **Saisir le nouveau mot de passe**
   - Minimum 7 caractères
   - Confirmation du mot de passe

7. **Soumettre le formulaire**
   - Le password est hashé et stocké
   - Le token est marqué comme utilisé
   - Redirection vers la page de connexion

8. **Se connecter avec le nouveau password**
   - Vérifier que l'authentification fonctionne

---

## 📞 Support

Pour des questions sur la configuration:

- **Gmail**: https://support.google.com/mail
- **SendGrid**: https://sendgrid.com/docs
- **AWS SES**: https://docs.aws.amazon.com/ses/
- **Resend**: https://resend.com/docs
