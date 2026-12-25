@extends('layouts.pengasuh')

@section('page-title', 'PPWS 2027 - Pengasuh')
@section('module', 'live-monitoring')

@push('head')
@verbatim

@endverbatim
@endpush

@section('content')
@include('pengasuh.live-monitoring.content')
@endsection