<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>@yield('page-title', 'PPWS 2027')</title>

    <link rel="icon"
          href="{{ asset('assets/images/branding/logo-ppws.webp') }}">

    @stack('head')

    <link rel="stylesheet"
          href="{{ asset('assets/css/pengasuh/' . trim($__env->yieldContent('module')) . '.css') }}">
</head>
<body>

    @yield('content')

    <script src="{{ asset('assets/js/pengasuh/' . trim($__env->yieldContent('module')) . '.js') }}"></script>

    @stack('scripts')

</body>
</html>