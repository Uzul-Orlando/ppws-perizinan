<?php

use Illuminate\Support\Facades\Route;

if (app()->environment('local')) {
    Route::redirect(
        '/pengurus',
        '/pengurus/dashboard'
    );

    Route::view(
        '/pengurus/dashboard',
        'pengurus.dashboard.index'
    )->name('ppws.pengurus.dashboard.preview');
}