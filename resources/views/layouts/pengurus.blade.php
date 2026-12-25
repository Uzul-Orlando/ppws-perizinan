<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport"
          content="width=device-width, initial-scale=1">
    <title>Portal Pengurus - PPWS 2027</title>

    <link rel="icon"
          href="{{ asset('assets/images/branding/logo-ppws.webp') }}">

    @verbatim
    
    @endverbatim

    <link rel="stylesheet"
          href="{{ asset('assets/css/pengurus/portal.css') }}">
</head>
<body>
    @yield('content')

    <script src="{{ asset('assets/js/pengurus/portal.js') }}"></script>
</body>
</html>