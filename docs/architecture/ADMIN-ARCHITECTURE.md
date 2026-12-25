# PPWS 2027 - Administrator Architecture

## Layout

resources/views/layouts/admin.blade.php

Global HTML document, branding, stylesheet and script references.

## Partials

- admin/partials/sidebar.blade.php
- admin/partials/navbar.blade.php
- admin/partials/footer.blade.php

Shared navigation and interface sections.

## Dashboard

- admin/dashboard/index.blade.php
- admin/dashboard/sections/overview.blade.php

Page entry point and dashboard content composition.

## Styles and JavaScript

Edit resources/css/admin and resources/js/admin.

Public assets are generated copies for browser delivery.
Do not edit public copies as the primary source.

## Maintenance

scripts/maintenance/Sync-AdminAssets.ps1

Synchronizes source assets to public assets.

scripts/validation/Test-AdminFrontend.ps1

Validates Blade, JavaScript and HTTP responses.

## Development rules

- Preserve the approved visual design.
- Keep shared components reusable.
- Separate page content from global layout.
- Keep source assets in resources.
- Backup before changing existing files.
- Validate every module before continuing.
- Never store passwords in frontend code.
- Preview routes are for local development only.

## Current limitations

Sidebar, navbar and footer have been extracted as partials.
They are currently composed by the dashboard overview.
Future admin modules must reuse these partials.

Authentication, authorization and database integration
are not implemented by this frontend refactoring.