@extends('layouts.admin-module-preview')

@section('title', 'Shift & Setoran')

@section('body_attributes')
@verbatim

@endverbatim
@endsection

@push('head')
@verbatim

@endverbatim
<link rel="stylesheet" href="/assets/css/admin/shift-setoran/index.css?v=20261225-074253-624">
@endpush

@section('content')
    @include('admin.shift-setoran.sections.content')
@endsection

@push('scripts')
<script src="/assets/js/admin/shift-setoran/index.js?v=20261225-074253-624"></script>
@endpush