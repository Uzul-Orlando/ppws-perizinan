<?php

use Illuminate\Support\Facades\Route;

// Administrator frontend preview - local only.
if (app()->environment('local')) {
    Route::view('/admin/master-data', 'admin.master-data.index')->name('ppws.admin.master-data.preview');
    Route::view('/admin/surat-izin', 'admin.surat-izin.index')->name('ppws.admin.surat-izin.preview');
    Route::view('/admin/surat-hilang', 'admin.surat-hilang.index')->name('ppws.admin.surat-hilang.preview');
    Route::view('/admin/pulang-kembali', 'admin.pulang-kembali.index')->name('ppws.admin.pulang-kembali.preview');
    Route::view('/admin/daful', 'admin.daful.index')->name('ppws.admin.daful.preview');
    Route::view('/admin/dopp-cicilan', 'admin.dopp-cicilan.index')->name('ppws.admin.dopp-cicilan.preview');
    Route::view('/admin/shift-setoran', 'admin.shift-setoran.index')->name('ppws.admin.shift-setoran.preview');
    Route::view('/admin/live-monitoring', 'admin.live-monitoring.index')->name('ppws.admin.live-monitoring.preview');
    Route::view('/admin/laporan', 'admin.laporan.index')->name('ppws.admin.laporan.preview');
    Route::view('/admin/google-spreadsheet', 'admin.google-spreadsheet.index')->name('ppws.admin.google-spreadsheet.preview');
    Route::view('/admin/pengaturan-sistem', 'admin.pengaturan-sistem.index')->name('ppws.admin.pengaturan-sistem.preview');
    Route::view('/admin/smart-scanner', 'admin.smart-scanner.index')->name('ppws.admin.smart-scanner.preview');
    Route::view('/admin/smart-printer', 'admin.smart-printer.index')->name('ppws.admin.smart-printer.preview');
    Route::view('/admin/smart-struk', 'admin.smart-struk.index')->name('ppws.admin.smart-struk.preview');
    Route::view('/admin/system-health', 'admin.system-health.index')->name('ppws.admin.system-health.preview');
}