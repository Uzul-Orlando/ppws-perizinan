@extends('layouts.admin-module-preview')

@section('title', 'Smart System Health')

@section('body_attributes')
@verbatim

@endverbatim
@endsection

@push('head')
@verbatim

@endverbatim
<link rel="stylesheet" href="/assets/css/admin/system-health/index.css?v=20261225-074253-624">
@endpush

@section('content')
    @include('admin.system-health.sections.content')
@endsection

@push('scripts')
<script src="/assets/js/admin/system-health/index.js?v=20261225-074253-624"></script>
@endpush