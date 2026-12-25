@extends('layouts.admin')

@section('title', 'Dashboard Administrator | PPWS 2027')

@push('head')
@verbatim

@endverbatim
@endpush

@section('content')
    @include('admin.dashboard.sections.overview')
@endsection