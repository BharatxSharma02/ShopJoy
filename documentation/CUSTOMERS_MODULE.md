
# ShopJoy — Customer Management Module

## Status
Initial frontend Customer Management module implemented.
Build check submitted by user.
Manual browser testing deferred until feature completion.

## Features
- Customer directory.
- Customer search by name, email and phone.
- Customer summary statistics.
- Active customer count.
- Recorded customer order count.
- Total recorded customer spending.
- Customer profile panel.
- Contact information display.
- Registration date display.
- Account status management.
- Active and Blocked status options.
- Manual refresh.
- Responsive customer table and profile layout.

## Local storage
Storage key: `shopjoy-admin-customers`

Records are stored in the current browser only.

## Files
- `frontend/src/admin/pages/CustomersPage.tsx`
- `frontend/src/admin/pages/CustomersPage.css`
- `frontend/src/admin/pages/AdminDashboard.tsx`

## Current limitations
- No real customer registration.
- No authentication or secure account management.
- No backend/database connection.
- No verified customer information.
- Customer order history is not connected to Orders Management.
- Changing Active/Blocked status does not restrict real account access.
- Customer data is not synchronized across browsers or devices.

## Privacy and security
Real customer personal information must only be stored and processed through a properly secured backend with appropriate access controls and privacy safeguards.

## Testing policy
Comprehensive browser and end-to-end testing will be performed after the storefront and Admin Studio are connected to the shared backend/database and planned features are complete.

## Next milestone
Store Settings and Configuration module, followed by backend/database integration.
