# Firebase setup (one time, about 15 minutes)

Use a **new** Firebase project for this site. Security rules belong to a project, so sharing one with another app would overwrite that app's rules.

## 1. Create the project

1. Open https://console.firebase.google.com and sign in with your Google account.
2. Click **Create a project** (or **Add project**). Name it `food-ordering`. Turn Google Analytics **off**. Click **Create project**, then **Continue**.

## 2. Turn on sign-in

1. In the left menu click **Build**, then **Authentication**, then **Get started**.
2. On the **Sign-in method** tab, click **Email/Password**, switch **Enable** on, click **Save**.
3. Click **Add new provider**, choose **Google**, switch **Enable** on, pick your email as the support email, click **Save**.
4. Open the **Settings** tab, then **Authorized domains**. Click **Add domain** and type:
   ```
   babatundeawo.github.io
   ```
   If you later use your own domain, add it here too.

## 3. Create the database

1. Click **Build**, then **Firestore Database**, then **Create database**.
2. Choose the location closest to your customers (for Nigeria, `europe-west1` or `europe-west2` is usual). Choose **Start in production mode**. Click **Create**.
3. Open the **Rules** tab. Delete everything in the box. Open `firebase/firestore.rules` from this repository, copy all of it, paste it in, and click **Publish**.

## 4. Register the web app and copy its settings

1. Click the gear icon next to **Project Overview**, then **Project settings**.
2. Under **Your apps**, click the web icon `</>`. Name it `food-ordering`. Leave Firebase Hosting **unticked**. Click **Register app**.
3. You will see a block of code with `apiKey`, `authDomain`, `projectId` and `appId`. Keep this page open.

## 5. Add four secrets in GitHub

1. Open https://github.com/babatundeawo/food-ordering/settings/secrets/actions
2. Click **New repository secret** four times. The **Name** must match exactly; the **Secret** is the value from Firebase (without the quote marks).

| Name | Value from Firebase |
| --- | --- |
| `FIREBASE_API_KEY` | `apiKey` |
| `FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `FIREBASE_PROJECT_ID` | `projectId` |
| `FIREBASE_APP_ID` | `appId` |

These are public identifiers (they end up in the website), so they are safe to use as build settings. Your data is protected by the security rules, not by hiding these.

## 6. Make yourself the admin

1. Publish the site (see `DEPLOYMENT.md`), open it, click **Register** and create your account.
2. Open the site's `#/admin` page (add `#/admin` after the site address). It will say "Admin only" and show a long **account ID**. Copy it.
3. In the Firebase Console go to **Firestore Database**, then **Start collection**. Collection ID: `admins`. Document ID: paste your account ID. Add one field: name `role`, type `string`, value `admin`. Click **Save**.
4. Reload the site. The **Admin** link now appears. Open the **Menu** tab and click **Load sample menu**, or add your own dishes.

## 7. Before real customers use it

- In **Store settings** set your restaurant name, phone number, delivery fee and tax. Set tax to 0 if your prices already include it.
- Check every sample price, or delete the sample dishes.
- Place a test order and move it through every status from the Orders tab.
- In the Firebase Console open **Usage and billing**. The free Spark plan has daily limits; for a busy restaurant, watch the read counts.
