# PPWS 2027 - Administrator Full Frontend

## Source structure

resources/views/admin/{module}/index.blade.php
resources/views/admin/{module}/sections/content.blade.php
resources/css/admin/{module}/index.css
resources/js/admin/{module}/index.js

## Shared foundation

resources/views/layouts/admin.blade.php
resources/views/layouts/admin-module-preview.blade.php
resources/views/admin/partials/

## Routes

routes/ppws-admin-preview.php
routes/ppws-santri-preview.php
routes/ppws-admin-modules-preview.php

## Maintenance rules

Edit source files in resources.
Public assets are generated copies.
Preserve approved designs in docs/design.
Keep routes local until authentication is implemented.
Validate existing modules after every update.

## Current scope

Frontend design installation and route integration.
Submenus preserve original hash-based navigation.
Module-specific navigation and layout are preserved.

## Pending

Browser interaction testing.
Shared sidebar consolidation across every module.
Active navigation states.
Database, authentication and authorization.
Actual import, payment and hardware processing.
Google Spreadsheet and real-time integration.