<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| PPWS Administrator Frontend Preview
|--------------------------------------------------------------------------
| Local development only.
| Production authentication will be implemented separately.
*/

if (app()->environment('local')) {
    Route::view(
        '/admin/dashboard',
        'admin.dashboard.index'
    )->name('ppws.admin.dashboard.preview');
}