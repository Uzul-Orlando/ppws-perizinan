@extends('layouts.admin-module-preview')

@section('title', 'Live Monitoring')

@section('body_attributes')
@verbatim

@endverbatim
@endsection

@push('head')
@verbatim

@endverbatim
<link rel="stylesheet" href="/assets/css/admin/live-monitoring/index.css?v=20261225-074253-624">
@endpush

@section('content')
    @include('admin.live-monitoring.sections.content')
@endsection

@push('scripts')
<script src="/assets/js/admin/live-monitoring/index.js?v=20261225-074253-624"></script>
@endpush
{{-- PPWS-FE16.2 --}}
@push('head')

@endpush

@push('scripts')

@endpush
{{-- /PPWS-FE16.2 --}}