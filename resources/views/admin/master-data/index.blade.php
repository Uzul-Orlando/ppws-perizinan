@extends('layouts.admin-module-preview')

@section('title', 'Master Data')

@section('body_attributes')
@verbatim

@endverbatim
@endsection

@push('head')
@verbatim

@endverbatim
<link rel="stylesheet" href="/assets/css/admin/master-data/index.css?v=20261225-074253-624">
@endpush

@section('content')
    @include('admin.master-data.sections.content')
@endsection

@push('scripts')
<script src="/assets/js/admin/master-data/index.js?v=20261225-074253-624"></script>
@endpush