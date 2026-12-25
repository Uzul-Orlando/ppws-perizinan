<?php

use Illuminate\Support\Facades\Route;

// PPWS FE18: Local design preview only.
// Production authentication is not implemented here.

if (app()->environment('local')) {

    Route::redirect(
        '/pengasuh',
        '/pengasuh/dashboard'
    );

    Route::view(
        '/pengasuh/dashboard',
        'pengasuh.dashboard.index'
    )->name('ppws.pengasuh.dashboard.preview');

    Route::view(
        '/pengasuh/live-monitoring',
        'pengasuh.live-monitoring.index'
    )->name('ppws.pengasuh.monitoring.preview');
}