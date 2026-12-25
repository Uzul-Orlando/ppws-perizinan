@extends('layouts.admin-module-preview')

@section('title', 'Pengaturan Sistem')

@section('body_attributes')
@verbatim

@endverbatim
@endsection

@push('head')
@verbatim

@endverbatim
<link rel="stylesheet" href="/assets/css/admin/pengaturan-sistem/index.css?v=20261225-074253-624">
@endpush

@section('content')
    @include('admin.pengaturan-sistem.sections.content')
@endsection

@push('scripts')
<script src="/assets/js/admin/pengaturan-sistem/index.js?v=20261225-074253-624"></script>
@endpush