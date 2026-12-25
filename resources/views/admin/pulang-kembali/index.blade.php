@extends('layouts.admin-module-preview')

@section('title', 'Pulang & Kembali')

@section('body_attributes')
@verbatim

@endverbatim
@endsection

@push('head')
@verbatim

@endverbatim
<link rel="stylesheet" href="/assets/css/admin/pulang-kembali/index.css?v=20261225-074253-624">
@endpush

@section('content')
    @include('admin.pulang-kembali.sections.content')
@endsection

@push('scripts')
<script src="/assets/js/admin/pulang-kembali/index.js?v=20261225-074253-624"></script>
@endpush