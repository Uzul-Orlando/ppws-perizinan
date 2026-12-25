@extends('layouts.auth')

@section('content')
<main>
 <section class="panel brand">
  <div class="identity">
   <img alt="Logo PPWS" src="{{ asset('assets/images/branding/logo-ppws.webp') }}"/>
   <div>
    PPWS 2027
    <small>
     Pondok Pesantren Wali Songo
    </small>
   </div>
  </div>
  <div class="hero">
   <div class="eyebrow">
    SISTEM INFORMASI PERIZINAN
   </div>
   <h1>
    Pelayanan santri,
    <br/>
    <span>
     lebih terarah.
    </span>
   </h1>
   <p>
    Satu sistem terintegrasi untuk mengelola perizinan, pulang dan kembali, daftar ulang, serta administrasi keuangan santri.
   </p>
   <div class="tags">
    <span>
     Data terpusat
    </span>
    <span>
     Pelayanan tertata
    </span>
    <span>
     Akses sesuai peran
    </span>
   </div>
  </div>
  <footer>
   Pondok Pesantren Wali Songo · Mimbaan, Situbondo
  </footer>
 </section>
 <section class="panel login">
  <div class="wrap">
   <header class="heading">
    <img alt="Logo Pondok Pesantren Wali Songo" src="{{ asset('assets/images/branding/logo-ppws.webp') }}"/>
    <h2>
     Selamat datang kembali
    </h2>
    <p>
     Masuk ke akun Anda untuk mengakses
     <br/>
     sistem perizinan pondok.
    </p>
   </header>
   <form action="#" id="login" method="post">
    <div class="field">
     <label for="user">
      Username
     </label>
     <input autocomplete="username" id="user" name="username" placeholder="Masukkan username" required=""/>
    </div>
    <div class="field">
     <label for="pass">
      Kata sandi
     </label>
     <div class="password">
      <input autocomplete="current-password" id="pass" name="password" placeholder="Masukkan kata sandi" required="" type="password"/>
      <button aria-controls="pass" aria-pressed="false" id="toggle" type="button">
       Lihat
      </button>
     </div>
    </div>
    <div class="options">
     <label>
      <input name="remember" type="checkbox"/>
      Ingat saya
     </label>
     <a href="#" id="forgot">
      Lupa kata sandi?
     </a>
    </div>
    <button class="submit" disabled="disabled" type="submit">
     Masuk
    </button>
    <div class="notice" id="notice" role="status">
    </div>
   </form>
   <div class="help">
    Butuh bantuan?
    <a href="#" id="help">
     Hubungi Admin pondok.
    </a>
   </div>
   <div class="copyright">
    © 2027 Pondok Pesantren Wali Songo
   </div>
  </div>
 </section>
</main>

@endsection
