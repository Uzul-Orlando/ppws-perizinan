<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

require __DIR__.'/ppws-auth-preview.php';

require __DIR__ . '/ppws-admin-preview.php';

require __DIR__ . '/ppws-santri-preview.php';

require __DIR__ . '/ppws-admin-modules-preview.php';

require __DIR__ . '/ppws-pengurus-preview.php';

require __DIR__ . '/ppws-pengasuh-preview.php';
