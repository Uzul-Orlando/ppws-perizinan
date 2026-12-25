<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>@yield('title') | PPWS 2027</title>

    <link rel="icon" type="image/webp"
          href="/assets/images/branding/logo-ppws.webp?v=2027">

    @stack('head')
<!-- PPWS-FE16.1-HEAD -->
<link rel="stylesheet" href="/assets/css/admin/shared/refinement.css?v=20261225-075352-829">

<!-- /PPWS-FE16.1-HEAD -->
<link rel="stylesheet" href="/assets/css/admin/live-monitoring/controller-v5.css?v=20261225-081701-733">
</head>
<body @yield('body_attributes')>
    @yield('content')
    @stack('scripts')
<!-- PPWS-FE16.1-SCRIPTS -->
<script defer src="/assets/js/admin/shared/refinement.js?v=20261225-075352-829"></script>

<!-- /PPWS-FE16.1-SCRIPTS -->
<script defer src="/assets/js/admin/live-monitoring/controller-v5.js?v=20261225-081701-733"></script>
</body>
</html>