@extends('layouts.admin-module-preview')

@section('title', 'Surat Izin')

@section('body_attributes')
@verbatim

@endverbatim
@endsection

@push('head')
@verbatim

@endverbatim
<link rel="stylesheet" href="/assets/css/admin/surat-izin/index.css?v=20261225-074253-624">
@endpush

@section('content')
    @include('admin.surat-izin.sections.content')
@endsection

@push('scripts')
<script src="/assets/js/admin/surat-izin/index.js?v=20261225-074253-624"></script>
@endpush