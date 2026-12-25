@extends('layouts.admin-module-preview')

@section('title', 'Google Spreadsheet')

@section('body_attributes')
@verbatim

@endverbatim
@endsection

@push('head')
@verbatim

@endverbatim
<link rel="stylesheet" href="/assets/css/admin/google-spreadsheet/index.css?v=20261225-074253-624">
@endpush

@section('content')
    @include('admin.google-spreadsheet.sections.content')
@endsection

@push('scripts')
<script src="/assets/js/admin/google-spreadsheet/index.js?v=20261225-074253-624"></script>
@endpush