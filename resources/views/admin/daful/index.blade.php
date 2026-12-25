@extends('layouts.admin-module-preview')

@section('title', 'Daftar Ulang')

@section('body_attributes')
@verbatim

@endverbatim
@endsection

@push('head')
@verbatim

@endverbatim
<link rel="stylesheet" href="/assets/css/admin/daful/index.css?v=20261225-074253-624">
@endpush

@section('content')
    @include('admin.daful.sections.content')
@endsection

@push('scripts')
<script src="/assets/js/admin/daful/index.js?v=20261225-074253-624"></script>
@endpush