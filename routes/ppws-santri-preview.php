<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Data Santri Frontend Preview
|--------------------------------------------------------------------------
| Local development only. No production authentication or data mutations.
*/

if (app()->environment('local')) {
    Route::prefix('admin/data-santri')->group(function () {
        Route::view('/', 'admin.data-santri.index')
            ->name('ppws.admin.santri.preview');

        Route::view('/import', 'admin.data-santri.import.data')
            ->name('ppws.admin.santri.import.preview');

        Route::view('/import-foto', 'admin.data-santri.import.foto')
            ->name('ppws.admin.santri.foto.preview');
    });
}