@extends('layouts.admin-module-preview')

@section('title', 'DOPP & Cicilan')

@section('body_attributes')
@verbatim

@endverbatim
@endsection

@push('head')
@verbatim

@endverbatim
<link rel="stylesheet" href="/assets/css/admin/dopp-cicilan/index.css?v=20261225-074253-624">
@endpush

@section('content')
    @include('admin.dopp-cicilan.sections.content')
@endsection

@push('scripts')
<script src="/assets/js/admin/dopp-cicilan/index.js?v=20261225-074253-624"></script>
@endpush