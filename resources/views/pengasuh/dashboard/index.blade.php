@extends('layouts.pengasuh')

@section('page-title', 'PPWS 2027 - Pengasuh')
@section('module', 'dashboard')

@push('head')
@verbatim

@endverbatim
@endpush

@section('content')
@include('pengasuh.dashboard.content')
@endsection