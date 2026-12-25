@extends('layouts.admin-module-preview')

@section('title', 'Smart Printer')

@section('body_attributes')
@verbatim

@endverbatim
@endsection

@push('head')
@verbatim

@endverbatim
<link rel="stylesheet" href="/assets/css/admin/smart-printer/index.css?v=20261225-074253-624">
@endpush

@section('content')
    @include('admin.smart-printer.sections.content')
@endsection

@push('scripts')
<script src="/assets/js/admin/smart-printer/index.js?v=20261225-074253-624"></script>
@endpush