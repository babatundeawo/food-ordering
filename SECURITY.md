# Security

## Reporting a problem
Please open a private report under the repository's **Security** tab ("Report a vulnerability") instead of a public issue.

## How the site is protected
- Customers can only read and cancel their own orders. Only accounts listed in the `admins` collection can change order status, the menu, coupons and settings.
- The rules in `firebase/firestore.rules` check the shape and size of everything that is written.
- The Firebase values in the built site (API key and so on) identify the project and are not secrets.
- Never commit a `.env` file or a Firebase service-account key.
