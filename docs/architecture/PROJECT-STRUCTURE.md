# PPWS 2027

Sistem Informasi Perizinan Pondok Pesantren Wali Songo.

## Technology

- Laravel
- Blade
- Bootstrap 5
- Custom CSS
- JavaScript
- PostgreSQL
- Vite

## Architecture

- Administrator
- Pengurus Dynamic
- Pengasuh Read Only
- Single Authentication
- Single Database

## Development Rules

- Preserve approved UI designs.
- Separate Blade, CSS and JavaScript.
- Use reusable components.
- Follow Laravel MVC and PSR-12.
- Validate permissions on the server.
- Never duplicate master data.
- Backup before modifying existing files.
- Never commit .env or credentials.
- Test each module before continuing.

## Folder Responsibilities

- app: Application and business logic.
- resources/views: Blade templates.
- resources/css: Styles and design tokens.
- resources/js: Frontend interactions.
- public/assets: Images and static assets.
- scripts: Development and maintenance automation.
- docs: Architecture and technical documentation.
- tests: Automated application tests.

## Current Stage

FE01 - Foundation and Login V5.