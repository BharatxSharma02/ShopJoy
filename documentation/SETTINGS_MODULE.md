
# ShopJoy — Store Settings & Configuration Module

## Status
Initial frontend Settings module implemented and connected to Admin Dashboard.
Production build completed successfully.
Manual browser testing deferred until feature completion.

## Features

### Store identity
- Store name
- Store tagline

### Contact information
- Business email
- Contact phone
- WhatsApp number

### Regional preferences
- Currency selection
- Country
- Time zone

### Store preferences
- Maintenance mode preference
- Guest browsing preference
- Order notification preference

### Store policies
- Shipping policy draft
- Return and refund policy draft

### Settings actions
- Save settings
- Reset defaults
- Save confirmation message
- Input validation for store name

## Local storage
Storage key: `shopjoy-store-settings`

Settings are saved in the current browser only.

## Files
- `frontend/src/admin/pages/SettingsPage.tsx`
- `frontend/src/admin/pages/SettingsPage.css`
- `frontend/src/admin/pages/AdminDashboard.tsx`

## Current limitations
- No backend/database persistence.
- Settings do not synchronize across devices.
- Maintenance mode does not restrict public access.
- Guest browsing preference does not control authentication.
- Notification preference does not send notifications.
- Currency preference does not change storefront prices.
- Contact details are not yet connected to customer support.
- Policy drafts are not yet published on the storefront.

## Security and business readiness
Actual business contact information and operational policies must be verified before accepting orders. Administrative settings must eventually be protected by authenticated server-side authorization.

## Testing policy
Full browser and end-to-end testing will happen after storefront and Admin Studio are integrated with the shared backend/database and planned features are complete.

## Next milestone
Continue Admin Studio operational modules, then implement shared backend/database integration.
