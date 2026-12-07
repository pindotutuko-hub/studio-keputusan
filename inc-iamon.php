<?php
/**
 * Monitoring IA LAM DEPILAR — /khusus/monitoring-ia/
 * Pemantauan kegiatan kerja sama Prodi Sarjana & Magister Arsitektur UNMER Malang
 * berdasarkan Implementation Arrangement (IA-01 s.d. IA-18).
 * Antarmuka: ~/khusus-apps/monitoring-ia/index.html ; data: ~/khusus-data/monitoring-ia/data.json (di luar public_html).
 *
 * Akses: login WordPress +
 *  - iamon_view  : melihat (peran "Monitoring IA — Pembaca")
 *  - iamon_edit  : mencatat/mengubah kegiatan (peran "Monitoring IA — Pengelola")
 *  Administrator WordPress mendapat keduanya.
 *
 * Dibuat oleh Pindo Tutuko.
 *
 * @package pindotutuko
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
define( 'PT_IAMON_APP', dirname( untrailingslashit( ABSPATH ), 2 ) . '/khusus-apps/monitoring-ia' );
define( 'PT_IAMON_DATA', dirname( untrailingslashit( ABSPATH ), 2 ) . '/khusus-data/monitoring-ia' );

/* ---------------- peran ---------------- */
add_action(
	'init',
	function () {
		if ( get_option( 'pt_iamon_roles_v' ) === '1' ) {
			return;
		}
		if ( ! get_role( 'iamon_viewer' ) ) {
			add_role( 'iamon_viewer', 'Monitoring IA — Pembaca', array( 'read' => true, 'iamon_view' => true ) );
		}
		if ( ! get_role( 'iamon_editor' ) ) {
			add_role( 'iamon_editor', 'Monitoring IA — Pengelola', array( 'read' => true, 'iamon_view' => true, 'iamon_edit' => true ) );
		}
		$admin = get_role( 'administrator' );
		if ( $admin ) {
			$admin->add_cap( 'iamon_view' );
			$admin->add_cap( 'iamon_edit' );
		}
		update_option( 'pt_iamon_roles_v', '1' );
	},
	6
);

add_filter(
	'login_redirect',
	function ( $to, $req, $user ) {
		if ( $user instanceof WP_User && ! user_can( $user, 'edit_posts' ) && user_can( $user, 'iamon_view' ) && ! user_can( $user, 'jurnal_view' ) && ! user_can( $user, 'mintakat_view' ) ) {
			return ( $req && false !== strpos( $req, '/khusus/' ) ) ? $req : home_url( '/khusus/monitoring-ia/' );
		}
		return $to;
	},
	22,
	3
);

/* ---------------- rute ---------------- */
add_action( 'init', 'pt_iamon_route', 94 );
function pt_iamon_route() {
	$path = wp_parse_url( isset( $_SERVER['REQUEST_URI'] ) ? wp_unslash( $_SERVER['REQUEST_URI'] ) : '', PHP_URL_PATH );
	if ( ! is_string( $path ) || ! preg_match( '#^/khusus/monitoring-ia(/.*)?$#', $path, $m ) ) {
		return;
	}
	$rest = isset( $m[1] ) ? $m[1] : '';
	nocache_headers();
	header( 'X-Robots-Tag: noindex, nofollow' );
	header( 'Cache-Control: no-store, private' );
	$is_api = (bool) preg_match( '#^/api/#', $rest );
	if ( ! is_user_logged_in() ) {
		if ( $is_api ) {
			pt_iamon_json( array( 'error' => 'Silakan login.' ), 401 );
		}
		wp_safe_redirect( wp_login_url( home_url( '/khusus/monitoring-ia/' ) ) );
		exit;
	}
	if ( ! current_user_can( 'iamon_view' ) ) {
		if ( $is_api ) {
			pt_iamon_json( array( 'error' => 'Akun Anda tidak punya akses ke aplikasi ini.' ), 403 );
		}
		$msg = '<h1>Tidak ada akses</h1><p>Akun <b>' . esc_html( wp_get_current_user()->user_login ) . '</b> belum diberi akses ke Monitoring IA. Minta administrator menambahkan peran "Monitoring IA — Pembaca" atau "Monitoring IA — Pengelola".</p><p><a href="' . esc_url( home_url( '/khusus/' ) ) . '">Kembali ke Aplikasi Khusus</a></p>';
		if ( function_exists( 'pt_khusus_page' ) ) {
			pt_khusus_page( $msg, 403 );
		}
		status_header( 403 );
		echo $msg; // phpcs:ignore
		exit;
	}
	if ( '' === $rest ) {
		wp_safe_redirect( home_url( '/khusus/monitoring-ia/' ), 301 );
		exit;
	}
	if ( $is_api ) {
		pt_iamon_api( substr( $rest, 5 ) );
	}
	$f = ltrim( $rest, '/' );
	if ( preg_match( '#^templat/((IA-(0[1-9]|1[0-8]|Umum)_(ID|EN))|Daftar-IA)\.docx$#', $f, $tm ) ) {
		$tp = PT_IAMON_APP . '/templat/' . $tm[1] . '.docx';
		if ( ! is_file( $tp ) ) {
			status_header( 404 );
			exit;
		}
		status_header( 200 );
		header( 'Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document' );
		header( 'Content-Disposition: attachment; filename="' . $tm[1] . '.docx"' );
		header( 'Content-Length: ' . filesize( $tp ) );
		header( 'X-Content-Type-Options: nosniff' );
		readfile( $tp );
		exit;
	}
	if ( '' !== $f && 'index.html' !== $f ) {
		status_header( 404 );
		exit;
	}
	pt_iamon_index();
}

function pt_iamon_json( $v, $code = 200 ) {
	status_header( $code );
	header( 'Content-Type: application/json; charset=utf-8' );
	echo wp_json_encode( $v );
	exit;
}

function pt_iamon_file() {
	return PT_IAMON_DATA . '/data.json';
}

function pt_iamon_read() {
	$p = pt_iamon_file();
	if ( ! is_file( $p ) ) {
		return array( 'rev' => 0, 'at' => '', 'by' => '', 'data' => array( 'v' => 1, 'settings' => new stdClass(), 'items' => array() ) );
	}
	$d = json_decode( (string) file_get_contents( $p ), true );
	return is_array( $d ) ? $d : array( 'rev' => 0, 'at' => '', 'by' => '', 'data' => array( 'v' => 1, 'settings' => new stdClass(), 'items' => array() ) );
}

function pt_iamon_api( $ep ) {
	$ep = trim( (string) $ep, '/' );
	if ( 'data' === $ep && 'GET' === $_SERVER['REQUEST_METHOD'] ) {
		pt_iamon_json( pt_iamon_read() );
	}
	if ( 'save' === $ep && 'POST' === $_SERVER['REQUEST_METHOD'] ) {
		if ( ! current_user_can( 'iamon_edit' ) ) {
			pt_iamon_json( array( 'error' => 'Akun Anda hanya dapat melihat.' ), 403 );
		}
		$nonce = isset( $_SERVER['HTTP_X_PT_NONCE'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_X_PT_NONCE'] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, 'pt_iamon' ) ) {
			pt_iamon_json( array( 'error' => 'Sesi kedaluwarsa. Muat ulang halaman.' ), 403 );
		}
		$raw = file_get_contents( 'php://input' );
		if ( strlen( $raw ) > 8 * 1024 * 1024 ) {
			pt_iamon_json( array( 'error' => 'Data terlalu besar.' ), 413 );
		}
		$in = json_decode( $raw, true );
		if ( ! is_array( $in ) || ! isset( $in['data']['items'] ) || ! is_array( $in['data']['items'] ) ) {
			pt_iamon_json( array( 'error' => 'Format data tidak valid.' ), 400 );
		}
		$okst  = array( 'rencana', 'ia', 'laksana', 'lapor', 'selesai' );
		$clean = array();
		foreach ( $in['data']['items'] as $it ) {
			if ( ! is_array( $it ) || ! isset( $it['ia'] ) || ! preg_match( '/^(0[1-9]|1[0-8])$/', (string) $it['ia'] ) ) {
				continue;
			}
			if ( ! isset( $it['status'] ) || ! in_array( $it['status'], $okst, true ) ) {
				$it['status'] = 'rencana';
			}
			if ( ! isset( $it['prodi'] ) || ! in_array( $it['prodi'], array( 'S1', 'S2' ), true ) ) {
				$it['prodi'] = 'S1';
			}
			if ( ! isset( $it['id'] ) || ! is_string( $it['id'] ) || ! preg_match( '/^[A-Za-z0-9_-]{1,40}$/', $it['id'] ) ) {
				$it['id'] = 'k' . wp_generate_password( 10, false );
			}
			$clean[] = $it;
		}
		$in['data']['items'] = $clean;
		if ( ! isset( $in['data']['settings'] ) || ! is_array( $in['data']['settings'] ) ) {
			$in['data']['settings'] = new stdClass();
		}
		if ( ! is_dir( PT_IAMON_DATA ) ) {
			wp_mkdir_p( PT_IAMON_DATA );
		}
		$p  = pt_iamon_file();
		$fh = fopen( PT_IAMON_DATA . '/.lock', 'c' );
		if ( ! $fh || ! flock( $fh, LOCK_EX ) ) {
			pt_iamon_json( array( 'error' => 'Server sibuk, coba lagi.' ), 503 );
		}
		$cur = pt_iamon_read();
		if ( (int) $cur['rev'] !== (int) ( isset( $in['rev'] ) ? $in['rev'] : -1 ) ) {
			flock( $fh, LOCK_UN );
			fclose( $fh );
			pt_iamon_json( array( 'error' => 'conflict', 'current' => $cur ), 409 );
		}
		if ( is_file( $p ) ) {
			copy( $p, PT_IAMON_DATA . '/riwayat-' . gmdate( 'Ymd-His' ) . '-r' . (int) $cur['rev'] . '.json' );
			$old = glob( PT_IAMON_DATA . '/riwayat-*.json' );
			if ( is_array( $old ) && count( $old ) > 30 ) {
				sort( $old );
				foreach ( array_slice( $old, 0, count( $old ) - 30 ) as $o ) {
					unlink( $o );
				}
			}
		}
		$out = array(
			'rev'  => (int) $cur['rev'] + 1,
			'at'   => gmdate( 'c' ),
			'by'   => wp_get_current_user()->display_name,
			'data' => $in['data'],
		);
		$js = wp_json_encode( $out );
		$wr = ( false !== $js ) ? file_put_contents( $p . '.tmp', $js ) : false;
		if ( false === $wr || $wr !== strlen( $js ) || ! rename( $p . '.tmp', $p ) ) {
			@unlink( $p . '.tmp' );
			flock( $fh, LOCK_UN );
			fclose( $fh );
			pt_iamon_json( array( 'error' => 'Server gagal menulis data (ruang disk?). Data lama tetap utuh.' ), 500 );
		}
		flock( $fh, LOCK_UN );
		fclose( $fh );
		pt_iamon_json( array( 'ok' => true, 'rev' => $out['rev'], 'at' => $out['at'], 'by' => $out['by'] ) );
	}
	if ( 'aipt' === $ep && 'GET' === $_SERVER['REQUEST_METHOD'] ) {
		pt_iamon_json( pt_iamon_aipt() );
	}
	if ( 'aipt-cari' === $ep && 'GET' === $_SERVER['REQUEST_METHOD'] ) {
		if ( ! current_user_can( 'manage_options' ) ) {
			pt_iamon_json( array( 'error' => 'Khusus administrator.' ), 403 );
		}
		pt_iamon_json( pt_iamon_aipt( true ) );
	}
	/* Administrator: isi kolom unit pelaksana dokumen kerja sama di Simulasi IAPT 4.1 */
	if ( 'aipt-unit' === $ep && 'POST' === $_SERVER['REQUEST_METHOD'] ) {
		if ( ! current_user_can( 'manage_options' ) ) {
			pt_iamon_json( array( 'error' => 'Khusus administrator.' ), 403 );
		}
		$nonce = isset( $_SERVER['HTTP_X_PT_NONCE'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_X_PT_NONCE'] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, 'pt_iamon' ) ) {
			pt_iamon_json( array( 'error' => 'Sesi kedaluwarsa.' ), 403 );
		}
		$in   = json_decode( (string) file_get_contents( 'php://input' ), true );
		$ids  = isset( $in['ids'] ) && is_array( $in['ids'] ) ? array_map( 'strval', $in['ids'] ) : array();
		$unit = isset( $in['unit'] ) ? sanitize_text_field( (string) $in['unit'] ) : '';
		$geo  = ( isset( $in['lat'], $in['lon'] ) && is_numeric( $in['lat'] ) && is_numeric( $in['lon'] ) && abs( $in['lat'] ) <= 90 && abs( $in['lon'] ) <= 180 ) ? array( (float) $in['lat'], (float) $in['lon'] ) : null;
		pt_iamon_json( pt_iamon_aipt_setunit( $ids, $unit, $geo ) );
	}
	if ( 'aipt-tambah' === $ep && 'POST' === $_SERVER['REQUEST_METHOD'] ) {
		if ( ! current_user_can( 'manage_options' ) ) {
			pt_iamon_json( array( 'error' => 'Khusus administrator.' ), 403 );
		}
		$nonce = isset( $_SERVER['HTTP_X_PT_NONCE'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_X_PT_NONCE'] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, 'pt_iamon' ) ) {
			pt_iamon_json( array( 'error' => 'Sesi kedaluwarsa.' ), 403 );
		}
		$in = json_decode( (string) file_get_contents( 'php://input' ), true );
		pt_iamon_json( pt_iamon_aipt_tambah( isset( $in['rows'] ) && is_array( $in['rows'] ) ? array_slice( $in['rows'], 0, 50 ) : array() ) );
	}
	/* Pemasangan berkas aplikasi oleh administrator (index.html dan templat .docx, daftar putih). */
	if ( 'pasang' === $ep && 'POST' === $_SERVER['REQUEST_METHOD'] ) {
		if ( ! current_user_can( 'manage_options' ) ) {
			pt_iamon_json( array( 'error' => 'Khusus administrator.' ), 403 );
		}
		$nonce = isset( $_SERVER['HTTP_X_PT_NONCE'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_X_PT_NONCE'] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, 'pt_iamon' ) ) {
			pt_iamon_json( array( 'error' => 'Sesi kedaluwarsa. Muat ulang halaman.' ), 403 );
		}
		$done = array();
		foreach ( $_FILES as $fl ) {
			$name = isset( $fl['name'] ) ? basename( (string) $fl['name'] ) : '';
			if ( ! empty( $fl['error'] ) || ! is_uploaded_file( $fl['tmp_name'] ) ) {
				continue;
			}
			if ( 'index.html' === $name ) {
				$dir = PT_IAMON_APP;
			} elseif ( preg_match( '#^((IA-(0[1-9]|1[0-8]|Umum)_(ID|EN))|Daftar-IA)\.docx$#', $name ) ) {
				$dir = PT_IAMON_APP . '/templat';
			} else {
				continue;
			}
			if ( ! is_dir( $dir ) ) {
				wp_mkdir_p( $dir );
			}
			if ( 'index.html' === $name && is_file( $dir . '/index.html' ) ) {
				copy( $dir . '/index.html', $dir . '/index.html.bak-' . gmdate( 'Ymd-His' ) );
			}
			if ( move_uploaded_file( $fl['tmp_name'], $dir . '/' . $name ) ) {
				$done[] = $name;
			}
		}
		if ( $done ) {
			@file_put_contents( PT_IAMON_DATA . '/pasang.log', gmdate( 'c' ) . "\t" . wp_get_current_user()->user_login . "\t" . implode( ',', $done ) . "\n", FILE_APPEND );
		}
		pt_iamon_json( array( 'ok' => true, 'files' => $done ) );
	}
	pt_iamon_json( array( 'error' => 'Tidak ditemukan.' ), 404 );
}

function pt_iamon_index() {
	$p = PT_IAMON_APP . '/index.html';
	if ( ! is_file( $p ) ) {
		status_header( 404 );
		echo 'Berkas aplikasi belum dipasang.';
		exit;
	}
	status_header( 200 );
	header( 'Content-Type: text/html; charset=utf-8' );
	header( 'X-Frame-Options: SAMEORIGIN' );
	header( 'X-Content-Type-Options: nosniff' );
	$cfg  = array(
		'api'    => home_url( '/khusus/monitoring-ia/api/' ),
		'home'   => home_url( '/khusus/' ),
		'site'   => home_url( '/' ),
		'logout' => wp_logout_url( home_url( '/khusus/' ) ),
		'nonce'  => wp_create_nonce( 'pt_iamon' ),
		'user'   => wp_get_current_user()->display_name,
		'edit'   => current_user_can( 'iamon_edit' ),
	);
	$body = (string) file_get_contents( $p );
	$body = str_replace( '<!--PT_CFG-->', '<script>window.PT_IAMON=' . wp_json_encode( $cfg ) . ';</script>', $body );
	echo $body; // phpcs:ignore
	exit;
}

/* ---------------- data Simulasi IAPT 4.1 (hanya baca) ---------------- */
function pt_iamon_aipt_file() {
	$dir  = untrailingslashit( ABSPATH ) . '/iapt41';
	$data = $dir . '/data';
	$cfg  = $dir . '/inc/config.php';
	if ( is_file( $cfg ) ) {
		$t = (string) file_get_contents( $cfg );
		if ( preg_match( "#^\s*['\"]data_dir['\"]\s*=>\s*['\"]([^'\"]+)['\"]#m", $t, $m ) ) {
			$data = $m[1];
		}
	}
	$f = rtrim( $data, '/' ) . '/state.json';
	return is_file( $f ) ? $f : '';
}
function pt_iamon_aipt( $semua = false ) {
	$f = pt_iamon_aipt_file();
	if ( '' === $f ) {
		return array( 'ok' => false, 'error' => 'Data Simulasi IAPT 4.1 tidak ditemukan di server.' );
	}
	$fh  = fopen( $f, 'r' );
	$raw = '';
	if ( $fh ) {
		flock( $fh, LOCK_SH );
		$raw = stream_get_contents( $fh );
		flock( $fh, LOCK_UN );
		fclose( $fh );
	}
	$st    = json_decode( (string) $raw, true );
	$store = ( is_array( $st ) && isset( $st['store'] ) && is_array( $st['store'] ) ) ? $st['store'] : array();
	$dec   = function ( $v ) {
		if ( is_string( $v ) && 0 === strpos( $v, 'gz:' ) ) {
			$bin = base64_decode( substr( $v, 3 ), true );
			$v   = ( false !== $bin && function_exists( 'gzdecode' ) ) ? (string) @gzdecode( $bin ) : '';
		}
		if ( is_string( $v ) ) {
			$v = json_decode( $v, true );
		}
		return is_array( $v ) ? $v : array();
	};
	$kjs   = $dec( isset( $store['-kjs'] ) ? $store['-kjs'] : '' );
	$rows  = array();
	$all   = isset( $kjs['rows'] ) && is_array( $kjs['rows'] ) ? $kjs['rows'] : array();
	foreach ( $all as $r ) {
		if ( ! is_array( $r ) ) {
			continue;
		}
		$unit = isset( $r['unit'] ) ? (string) $r['unit'] : '';
		$txt  = implode( ' ', array( isset( $r['mitra'] ) ? (string) $r['mitra'] : '', isset( $r['bidang'] ) ? (string) $r['bidang'] : '', isset( $r['ocr']['berkas'] ) ? (string) $r['ocr']['berkas'] : '' ) );
		$est  = false;
		$lvl  = 'prodi';
		if ( $semua ) {
			$rows[] = array( 'id' => isset( $r['id'] ) ? (string) $r['id'] : '', 'mitra' => isset( $r['mitra'] ) ? (string) $r['mitra'] : '', 'dok' => isset( $r['dok'] ) ? (string) $r['dok'] : '', 'cc' => isset( $r['cc'] ) ? (string) $r['cc'] : '', 'negara' => isset( $r['negara'] ) ? (string) $r['negara'] : '', 'tgl' => isset( $r['tgl'] ) ? (string) $r['tgl'] : '', 'akhir' => isset( $r['akhir'] ) ? (string) $r['akhir'] : '', 'bidang' => isset( $r['bidang'] ) ? (string) $r['bidang'] : '', 'unit' => $unit, 'berkas' => isset( $r['ocr']['berkas'] ) ? (string) $r['ocr']['berkas'] : '', 'lat' => isset( $r['lat'] ) && is_numeric( $r['lat'] ) ? (float) $r['lat'] : null, 'lon' => isset( $r['lon'] ) && is_numeric( $r['lon'] ) ? (float) $r['lon'] : null, 'jenis' => isset( $r['jenis'] ) ? (string) $r['jenis'] : '', 'no' => isset( $r['no'] ) ? (string) $r['no'] : '', 'kota' => isset( $r['kota'] ) ? (string) $r['kota'] : '' );
			continue;
		}
		if ( '' !== trim( $unit ) ) {
			if ( ! preg_match( '/arsitek/i', $unit ) ) {
				if ( preg_match( '/\bFT\b|fakultas teknik|teknik/i', $unit ) && ! preg_match( '/sipil|mesin|elektro|industri|informatika/i', $unit ) ) {
					$prodi = 'S1/S2';
					$est   = true;
					$lvl   = 'bidang';
				} else {
					continue;
				}
			} else {
			$has2  = (bool) preg_match( '/\bS-?2\b|magister|pasca/i', $unit );
			$has1  = (bool) preg_match( '/\bS-?1\b|sarjana/i', $unit );
			$prodi = ( $has1 && $has2 ) ? 'S1/S2' : ( $has2 ? 'S2' : ( $has1 ? 'S1' : 'S1/S2' ) );
			}
		} elseif ( preg_match( '/arsitek|architect|\bIAI\b|perumahan|permukiman|tata ruang|perencanaan kota|urban|heritage|cagar budaya/i', $txt ) ) {
			$prodi = 'S1/S2';
			$est   = true;
		} elseif ( preg_match( '/\b(FT|PUPR|PLN|IAI|PDAM|BBWS)\b|teknik|arsitek|sipil|insinyur|konstruksi|kontraktor|pekerjaan umum|engineering|properti|semen|baja/i', $txt ) ) {
			$prodi = 'S1/S2';
			$est   = true;
			$lvl   = 'bidang';
		} else {
			continue;
		}
		$g      = function ( $k ) use ( $r ) {
			return isset( $r[ $k ] ) && is_scalar( $r[ $k ] ) ? (string) $r[ $k ] : '';
		};
		$rows[] = array( 'id' => $g( 'id' ), 'mitra' => $g( 'mitra' ), 'dok' => $g( 'dok' ), 'no' => $g( 'no' ), 'tgl' => $g( 'tgl' ), 'akhir' => $g( 'akhir' ), 'jenis' => $g( 'jenis' ), 'negara' => $g( 'negara' ), 'cc' => $g( 'cc' ), 'kota' => $g( 'kota' ), 'bidang' => $g( 'bidang' ), 'unit' => $unit, 'prodi' => $prodi, 'est' => $est, 'lvl' => $lvl, 'lat' => isset( $r['lat'] ) && is_numeric( $r['lat'] ) ? (float) $r['lat'] : null, 'lon' => isset( $r['lon'] ) && is_numeric( $r['lon'] ) ? (float) $r['lon'] : null );
	}
	$akr    = $dec( isset( $store['-akr'] ) ? $store['-akr'] : '' );
	$borang = array();
	foreach ( array( 's1', 's2' ) as $p ) {
		$led = $dec( isset( $akr[ 'lamdepilar-' . $p . '-led' ] ) ? $akr[ 'lamdepilar-' . $p . '-led' ] : '' );
		if ( isset( $led['elemen'] ) && is_array( $led['elemen'] ) ) {
			$el = array();
			foreach ( $led['elemen'] as $k => $v ) {
				if ( is_array( $v ) && isset( $v['skor'] ) && is_numeric( $v['skor'] ) ) {
					$el[ (string) $k ] = array( 'skor' => (int) $v['skor'] );
				}
			}
			if ( $el ) {
				$borang[ $p ] = array( 'elemen' => $el );
			}
		}
	}
	return array( 'ok' => true, 'rows' => $rows, 'total' => count( $all ), 'borang' => $borang, 'at' => gmdate( 'c', (int) filemtime( $f ) ) );
}

function pt_iamon_aipt_setunit( $ids, $unit, $geo = null ) {
	if ( ! $ids || ( '' === $unit && ! $geo ) ) {
		return array( 'ok' => false, 'error' => 'Data atau parameter tidak lengkap.' );
	}
	return pt_iamon_aipt_ubah(
		function ( $k ) use ( $ids, $unit, $geo ) {
			$n = 0;
			foreach ( $k->rows as $r ) {
				if ( is_object( $r ) && isset( $r->id ) && in_array( (string) $r->id, $ids, true ) ) {
					if ( '' !== $unit ) {
						$r->unit = $unit;
					}
					if ( $geo ) {
						$r->lat = $geo[0];
						$r->lon = $geo[1];
					}
					$n++;
				}
			}
			return array( $n, array() );
		}
	);
}

/* Menambah dokumen kerja sama baru ke data AIPT 4.1 (lewati bila mitra+jenis+tanggal sudah ada). */
function pt_iamon_aipt_tambah( $rows ) {
	$jenis_ok = array( 'Perguruan Tinggi', 'DUDI', 'Pemerintah', 'Sekolah', 'Rumah Sakit', 'Lembaga/Asosiasi', 'Lainnya' );
	$bersih   = array();
	foreach ( (array) $rows as $x ) {
		if ( ! is_array( $x ) ) {
			continue;
		}
		$t   = function ( $k, $max = 300 ) use ( $x ) {
			return isset( $x[ $k ] ) ? mb_substr( sanitize_text_field( (string) $x[ $k ] ), 0, $max ) : '';
		};
		$tgl = $t( 'tgl', 10 );
		$akh = $t( 'akhir', 10 );
		$dok = $t( 'dok', 10 );
		if ( '' === $t( 'mitra' ) || ! in_array( $dok, array( 'MoU', 'MoA', 'PKS', 'IA' ), true ) || ! preg_match( '/^\d{4}-\d\d-\d\d$/', $tgl ) || ( '' !== $akh && ! preg_match( '/^\d{4}-\d\d-\d\d$/', $akh ) ) ) {
			continue;
		}
		$neg = $t( 'negara', 80 );
		$cc  = strtoupper( $t( 'cc', 2 ) );
		$r   = array(
			'id'     => 'K' . strtolower( wp_generate_password( 7, false ) ),
			'mitra'  => $t( 'mitra' ),
			'jenis'  => in_array( $t( 'jenis', 40 ), $jenis_ok, true ) ? $t( 'jenis', 40 ) : 'Lainnya',
			'negara' => $neg,
			'cc'     => $cc,
			'kota'   => $t( 'kota', 80 ),
			'unit'   => $t( 'unit', 120 ),
			'ln'     => ( '' !== $neg && 'Indonesia' !== $neg ),
			'dok'    => $dok,
			'no'     => $t( 'no', 120 ),
			'tgl'    => $tgl,
			'akhir'  => $akh,
			'bidang' => $t( 'bidang', 300 ),
			'sumber' => 'Monitoring IA: ' . ( '' !== $t( 'berkas' ) ? $t( 'berkas' ) : 'entri manual' ),
			'ocr'    => array( 'berkas' => $t( 'berkas' ), 'at' => gmdate( 'c' ), 'by' => wp_get_current_user()->display_name ),
		);
		if ( isset( $x['lat'], $x['lon'] ) && is_numeric( $x['lat'] ) && is_numeric( $x['lon'] ) && abs( $x['lat'] ) <= 90 && abs( $x['lon'] ) <= 180 ) {
			$r['lat'] = (float) $x['lat'];
			$r['lon'] = (float) $x['lon'];
			$r['geo'] = 'OSM kota';
		}
		$bersih[] = $r;
	}
	if ( ! $bersih ) {
		return array( 'ok' => false, 'error' => 'Tidak ada dokumen yang valid (mitra, jenis MoU/MoA/PKS/IA, tanggal wajib).' );
	}
	return pt_iamon_aipt_ubah(
		function ( $k ) use ( $bersih ) {
			$key = function ( $m, $d, $t ) {
				return strtolower( preg_replace( '/\s+/', ' ', trim( (string) $m ) ) ) . '|' . $d . '|' . $t;
			};
			$ada = array();
			foreach ( $k->rows as $r ) {
				if ( is_object( $r ) ) {
					$ada[ $key( isset( $r->mitra ) ? $r->mitra : '', isset( $r->dok ) ? $r->dok : '', isset( $r->tgl ) ? $r->tgl : '' ) ] = isset( $r->id ) ? (string) $r->id : '';
				}
			}
			$n   = 0;
			$ids = array();
			foreach ( $bersih as $r ) {
				$kk = $key( $r['mitra'], $r['dok'], $r['tgl'] );
				if ( isset( $ada[ $kk ] ) ) {
					$ids[] = $ada[ $kk ];
					continue;
				}
				$k->rows[]  = json_decode( wp_json_encode( $r ) );
				$ada[ $kk ] = $r['id'];
				$ids[]      = $r['id'];
				$n++;
			}
			if ( $n ) {
				$k->at = gmdate( 'c' );
			}
			return array( $n, $ids );
		}
	);
}

/* Membuka state AIPT 4.1 dengan kunci, menjalankan $fn pada data kerja sama, menulis bila ada perubahan. */
function pt_iamon_aipt_ubah( $fn ) {
	$f = pt_iamon_aipt_file();
	if ( '' === $f ) {
		return array( 'ok' => false, 'error' => 'Berkas data AIPT 4.1 tidak ditemukan.' );
	}
	$fh = fopen( $f, 'c+' );
	if ( ! $fh || ! flock( $fh, LOCK_EX ) ) {
		return array( 'ok' => false, 'error' => 'Berkas data sedang dipakai.' );
	}
	$raw = stream_get_contents( $fh );
	$st  = json_decode( (string) $raw );
	if ( ! is_object( $st ) || ! isset( $st->store ) || ! is_object( $st->store ) || ! isset( $st->store->{'-kjs'} ) ) {
		flock( $fh, LOCK_UN );
		fclose( $fh );
		return array( 'ok' => false, 'error' => 'Data kerja sama tidak ditemukan.' );
	}
	$v   = $st->store->{'-kjs'};
	$gz  = is_string( $v ) && 0 === strpos( $v, 'gz:' );
	$bin = $gz ? base64_decode( substr( $v, 3 ), true ) : false;
	$js  = $gz ? ( false !== $bin ? @gzdecode( $bin ) : false ) : ( is_string( $v ) ? $v : wp_json_encode( $v ) );
	$k   = is_string( $js ) ? json_decode( $js ) : null;
	if ( ! is_object( $k ) || ! isset( $k->rows ) || ! is_array( $k->rows ) ) {
		flock( $fh, LOCK_UN );
		fclose( $fh );
		return array( 'ok' => false, 'error' => 'Data kerja sama tidak dapat dibaca; tidak ada yang diubah.' );
	}
	list( $n, $ids ) = $fn( $k );
	if ( ! $n ) {
		flock( $fh, LOCK_UN );
		fclose( $fh );
		return array( 'ok' => true, 'updated' => 0, 'ids' => $ids );
	}
	$out = wp_json_encode( $k, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES );
	$enc = $gz ? gzencode( $out ) : $out;
	if ( false === $out || false === $enc ) {
		flock( $fh, LOCK_UN );
		fclose( $fh );
		return array( 'ok' => false, 'error' => 'Gagal menyusun data; tidak ada yang diubah.' );
	}
	copy( $f, $f . '.bak-iamon-' . gmdate( 'Ymd-His' ) );
	$baks = glob( $f . '.bak-iamon-*' );
	if ( is_array( $baks ) && count( $baks ) > 5 ) {
		sort( $baks );
		foreach ( array_slice( $baks, 0, count( $baks ) - 5 ) as $b ) {
			@unlink( $b );
		}
	}
	$st->store->{'-kjs'} = $gz ? 'gz:' . base64_encode( $enc ) : $enc;
	$st->rev             = ( (int) ( isset( $st->rev ) ? $st->rev : 0 ) ) + 1;
	$all                 = wp_json_encode( $st, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES );
	if ( false === $all ) {
		flock( $fh, LOCK_UN );
		fclose( $fh );
		return array( 'ok' => false, 'error' => 'Gagal menyusun data; tidak ada yang diubah.' );
	}
	ftruncate( $fh, 0 );
	rewind( $fh );
	fwrite( $fh, $all );
	fflush( $fh );
	flock( $fh, LOCK_UN );
	fclose( $fh );
	return array( 'ok' => true, 'updated' => $n, 'ids' => $ids, 'rev' => $st->rev );
}

/* ======================================================================
/**
 * Monitoring IA Universitas — /khusus/ia-unmer/
 * Pemantauan kegiatan kerja sama (Implementation Arrangement) seluruh program studi
 * Universitas Merdeka Malang, dipetakan ke instrumen LAM / BAN-PT masing-masing prodi.
 * Antarmuka: ~/khusus-apps/ia-unmer/index.html ; data: ~/khusus-data/ia-unmer/data.json (di luar public_html).
 * Memakai fungsi bantu dari inc-iamon.php (Monitoring IA Arsitektur) — harus dimuat sesudahnya.
 *
 * Akses: login WordPress +
 *  - iaun_view : melihat (peran "IA UNMER — Pembaca")
 *  - iaun_edit : mencatat/mengubah kegiatan (peran "IA UNMER — Pengelola")
 *    user meta 'iaun_prodi' (daftar id prodi, dipisah koma) membatasi prodi yang boleh diubah; kosong = semua.
 *  Administrator WordPress mendapat keduanya.
 *
 * Dibuat oleh Pindo Tutuko.
 *
 * @package pindotutuko
 */

define( 'PT_IAUN_APP', dirname( untrailingslashit( ABSPATH ), 2 ) . '/khusus-apps/ia-unmer' );
define( 'PT_IAUN_DATA', dirname( untrailingslashit( ABSPATH ), 2 ) . '/khusus-data/ia-unmer' );

add_action(
	'init',
	function () {
		if ( get_option( 'pt_iaun_roles_v' ) === '1' ) {
			return;
		}
		if ( ! get_role( 'iaun_viewer' ) ) {
			add_role( 'iaun_viewer', 'IA UNMER — Pembaca', array( 'read' => true, 'iaun_view' => true ) );
		}
		if ( ! get_role( 'iaun_editor' ) ) {
			add_role( 'iaun_editor', 'IA UNMER — Pengelola', array( 'read' => true, 'iaun_view' => true, 'iaun_edit' => true ) );
		}
		$admin = get_role( 'administrator' );
		if ( $admin ) {
			$admin->add_cap( 'iaun_view' );
			$admin->add_cap( 'iaun_edit' );
		}
		update_option( 'pt_iaun_roles_v', '1' );
	},
	6
);

add_action( 'init', 'pt_iaun_route', 95 );
function pt_iaun_route() {
	$path = wp_parse_url( isset( $_SERVER['REQUEST_URI'] ) ? wp_unslash( $_SERVER['REQUEST_URI'] ) : '', PHP_URL_PATH );
	if ( ! is_string( $path ) || ! preg_match( '#^/khusus/ia-unmer(/.*)?$#', $path, $m ) ) {
		return;
	}
	if ( ! function_exists( 'pt_iamon_json' ) ) {
		status_header( 500 );
		echo 'Modul Monitoring IA belum dimuat.';
		exit;
	}
	$rest = isset( $m[1] ) ? $m[1] : '';
	nocache_headers();
	header( 'X-Robots-Tag: noindex, nofollow' );
	header( 'Cache-Control: no-store, private' );
	$is_api = (bool) preg_match( '#^/api/#', $rest );
	if ( ! is_user_logged_in() ) {
		if ( $is_api ) {
			pt_iamon_json( array( 'error' => 'Silakan login.' ), 401 );
		}
		wp_safe_redirect( wp_login_url( home_url( '/khusus/ia-unmer/' ) ) );
		exit;
	}
	if ( ! current_user_can( 'iaun_view' ) ) {
		if ( $is_api ) {
			pt_iamon_json( array( 'error' => 'Akun Anda tidak punya akses ke aplikasi ini.' ), 403 );
		}
		$msg = '<h1>Tidak ada akses</h1><p>Akun <b>' . esc_html( wp_get_current_user()->user_login ) . '</b> belum diberi akses ke Monitoring IA Universitas. Minta administrator menambahkan peran "IA UNMER — Pembaca" atau "IA UNMER — Pengelola".</p><p><a href="' . esc_url( home_url( '/khusus/' ) ) . '">Kembali ke Aplikasi Khusus</a></p>';
		if ( function_exists( 'pt_khusus_page' ) ) {
			pt_khusus_page( $msg, 403 );
		}
		status_header( 403 );
		echo $msg; // phpcs:ignore
		exit;
	}
	if ( '' === $rest ) {
		wp_safe_redirect( home_url( '/khusus/ia-unmer/' ), 301 );
		exit;
	}
	if ( $is_api ) {
		pt_iaun_api( substr( $rest, 5 ) );
	}
	$f = ltrim( $rest, '/' );
	if ( preg_match( '#^templat/(IA-Umum_(ID|EN))\.docx$#', $f, $tm ) ) {
		$tp = PT_IAMON_APP . '/templat/' . $tm[1] . '.docx';
		if ( ! is_file( $tp ) ) {
			status_header( 404 );
			exit;
		}
		status_header( 200 );
		header( 'Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document' );
		header( 'Content-Disposition: attachment; filename="' . $tm[1] . '.docx"' );
		header( 'Content-Length: ' . filesize( $tp ) );
		header( 'X-Content-Type-Options: nosniff' );
		readfile( $tp );
		exit;
	}
	if ( '' !== $f && 'index.html' !== $f ) {
		status_header( 404 );
		exit;
	}
	pt_iaun_index();
}

function pt_iaun_upps_map() {
	return array(
		'FEB'        => array( 'lamemba-0', 'lamemba-2', 'lamemba-3', 'lamemba-5', 'lamemba-7', 'lamemba-9' ),
		'FISIP'      => array( 'lamspak-ab1', 'lamspak-ap1', 'lamspak-app', 'lamspak-ik1', 'banpt51-big' ),
		'FT'         => array( 'lamdepilar-s1', 'lamteknik-ti', 'lamteknik-te', 'lamteknik-tm', 'lamteknik-ts' ),
		'FTI'        => array( 'laminfokom-0', 'laminfokom-1' ),
		'FH'         => array( 'banpt51-hk1', 'banpt51-hkp' ),
		'FPsi'       => array( 'banpt51-psi' ),
		'Pariwisata' => array( 'lamwisata-perhotelan', 'lamwisata-perjalanan', 'lamwisata-destinasi' ),
		'PPs'        => array( 'lamdepilar-s2', 'lamemba-1', 'lamemba-4', 'lamemba-6', 'lamemba-8', 'lamspak-ap2', 'lamspak-is3', 'banpt51-hk2' ),
	);
}
/* UPPS yang boleh dilihat akun ini (meta iaun_upps); kosong = semua. */
function pt_iaun_upps_akun( $uid = 0 ) {
	$uid = $uid ? $uid : get_current_user_id();
	if ( user_can( $uid, 'manage_options' ) ) {
		return array();
	}
	$m = pt_iaun_upps_map();
	$v = (string) get_user_meta( $uid, 'iaun_upps', true );
	return array_values( array_intersect( array_filter( array_map( 'trim', explode( ',', $v ) ) ), array_keys( $m ) ) );
}
/* Prodi yang terlihat (null = semua). */
function pt_iaun_lingkup() {
	$u = pt_iaun_upps_akun();
	if ( ! $u ) {
		return null;
	}
	$m   = pt_iaun_upps_map();
	$ids = array();
	foreach ( $u as $k ) {
		$ids = array_merge( $ids, $m[ $k ] );
	}
	return array_values( array_unique( $ids ) );
}
/* Prodi yang boleh diubah: iaun_prodi bila diisi, selain itu lingkup UPPS; kosong = semua. */
function pt_iaun_prodi_boleh() {
	if ( current_user_can( 'manage_options' ) ) {
		return array();
	}
	$v = (string) get_user_meta( get_current_user_id(), 'iaun_prodi', true );
	$p = array_values( array_filter( array_map( 'trim', explode( ',', $v ) ) ) );
	$l = pt_iaun_lingkup();
	if ( null !== $l ) {
		$p = $p ? array_values( array_intersect( $p, $l ) ) : $l;
	}
	return $p;
}

/* Isian akses pada profil pengguna (khusus administrator). */
function pt_iaun_profil( $user ) {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$cur = pt_iaun_upps_akun( $user->ID );
	$nm  = array( 'FEB' => 'Fakultas Ekonomi dan Bisnis', 'FISIP' => 'FISIP', 'FT' => 'Fakultas Teknik', 'FTI' => 'Fakultas Teknologi Informasi', 'FH' => 'Fakultas Hukum', 'FPsi' => 'Fakultas Psikologi', 'Pariwisata' => 'Program Diploma Kepariwisataan', 'PPs' => 'Pascasarjana' );
	echo '<h2>Monitoring IA Universitas</h2><table class="form-table"><tr><th>Lingkup UPPS</th><td>';
	foreach ( $nm as $k => $l ) {
		echo '<label style="margin-right:14px"><input type="checkbox" name="iaun_upps[]" value="' . esc_attr( $k ) . '"' . checked( in_array( $k, $cur, true ), true, false ) . '> ' . esc_html( $l ) . '</label>';
	}
	echo '<p class="description">Kosongkan semua = dapat melihat seluruh prodi (mis. Biro Kerja Sama). Dicentang = hanya prodi pada UPPS itu yang terlihat dan dapat diubah.</p></td></tr><tr><th>Batasi ubah ke prodi</th><td><input type="text" class="regular-text" name="iaun_prodi" value="' . esc_attr( (string) get_user_meta( $user->ID, 'iaun_prodi', true ) ) . '"><p class="description">Opsional: id prodi dipisah koma (mis. lamemba-0,lamemba-3).</p></td></tr></table>';
}
add_action( 'show_user_profile', 'pt_iaun_profil' );
add_action( 'edit_user_profile', 'pt_iaun_profil' );
function pt_iaun_profil_simpan( $uid ) {
	if ( ! current_user_can( 'manage_options' ) || ! isset( $_POST['_wpnonce'] ) ) {
		return;
	}
	$m = array_keys( pt_iaun_upps_map() );
	$u = isset( $_POST['iaun_upps'] ) && is_array( $_POST['iaun_upps'] ) ? array_values( array_intersect( array_map( 'sanitize_text_field', wp_unslash( $_POST['iaun_upps'] ) ), $m ) ) : array();
	update_user_meta( $uid, 'iaun_upps', implode( ',', $u ) );
	if ( isset( $_POST['iaun_prodi'] ) ) {
		update_user_meta( $uid, 'iaun_prodi', preg_replace( '/[^a-z0-9,-]/', '', strtolower( sanitize_text_field( wp_unslash( $_POST['iaun_prodi'] ) ) ) ) );
	}
}
add_action( 'personal_options_update', 'pt_iaun_profil_simpan' );
add_action( 'edit_user_profile_update', 'pt_iaun_profil_simpan' );

/* Akun yang hanya memegang akses IA UNMER langsung diarahkan ke aplikasinya. */
add_filter(
	'login_redirect',
	function ( $to, $req, $user ) {
		if ( $user instanceof WP_User && ! user_can( $user, 'edit_posts' ) && user_can( $user, 'iaun_view' ) ) {
			foreach ( array( 'iamon_view', 'jurnal_view', 'mintakat_view', 'pjpi_view', 'aiars_view' ) as $c ) {
				if ( user_can( $user, $c ) ) {
					return $to;
				}
			}
			return home_url( '/khusus/ia-unmer/' );
		}
		return $to;
	},
	23,
	3
);

function pt_iaun_index() {
	$p = PT_IAUN_APP . '/index.html';
	if ( ! is_file( $p ) ) {
		status_header( 404 );
		echo 'Berkas aplikasi belum dipasang.';
		if ( current_user_can( 'manage_options' ) ) {
			echo '<p>Administrator: pilih berkas index.html untuk dipasang.</p><input type="file" id="iaunUp" accept=".html"><script>window.PT_IAUN=' . wp_json_encode( array( 'api' => home_url( '/khusus/ia-unmer/api/' ), 'nonce' => wp_create_nonce( 'pt_iaun' ) ) ) . ';document.getElementById("iaunUp").onchange=function(e){var fd=new FormData();fd.append("f",e.target.files[0]);fetch(PT_IAUN.api+"pasang",{method:"POST",body:fd,credentials:"same-origin",headers:{"X-PT-Nonce":PT_IAUN.nonce}}).then(function(r){return r.json()}).then(function(j){if(j.ok&&j.files&&j.files.length)location.reload();else alert(j.error||"Gagal")})};</script>';
		}
		exit;
	}
	status_header( 200 );
	header( 'Content-Type: text/html; charset=utf-8' );
	header( 'X-Frame-Options: SAMEORIGIN' );
	header( 'X-Content-Type-Options: nosniff' );
	$cfg  = array(
		'api'    => home_url( '/khusus/ia-unmer/api/' ),
		'home'   => home_url( '/khusus/' ),
		'ars'    => current_user_can( 'iamon_view' ) && ( null === pt_iaun_lingkup() || array_intersect( array( 'lamdepilar-s1', 'lamdepilar-s2' ), pt_iaun_lingkup() ) ) ? home_url( '/khusus/monitoring-ia/' ) : '',
		'logout' => wp_logout_url( home_url( '/khusus/' ) ),
		'nonce'  => wp_create_nonce( 'pt_iaun' ),
		'user'   => wp_get_current_user()->display_name,
		'edit'   => current_user_can( 'iaun_edit' ),
		'prodi'  => pt_iaun_prodi_boleh(),
		'upps'   => pt_iaun_upps_akun(),
		'admin'  => current_user_can( 'manage_options' ),
	);
	$body = (string) file_get_contents( $p );
	$body = str_replace( '<!--PT_CFG-->', '<script>window.PT_IAUN=' . wp_json_encode( $cfg ) . ';</script>', $body );
	echo $body; // phpcs:ignore
	exit;
}

function pt_iaun_read() {
	$p = PT_IAUN_DATA . '/data.json';
	if ( ! is_file( $p ) ) {
		return array( 'rev' => 0, 'at' => '', 'by' => '', 'data' => array( 'v' => 1, 'settings' => new stdClass(), 'items' => array() ) );
	}
	$d = json_decode( (string) file_get_contents( $p ), true );
	return is_array( $d ) ? $d : array( 'rev' => 0, 'at' => '', 'by' => '', 'data' => array( 'v' => 1, 'settings' => new stdClass(), 'items' => array() ) );
}

function pt_iaun_api( $ep ) {
	$ep = trim( (string) $ep, '/' );
	if ( 'data' === $ep ) {
		$d = pt_iaun_read();
		$l = pt_iaun_lingkup();
		if ( null !== $l && isset( $d['data']['items'] ) && is_array( $d['data']['items'] ) ) {
			$d['data']['items'] = array_values( array_filter( $d['data']['items'], function ( $x ) use ( $l ) {
				return is_array( $x ) && isset( $x['prodi'] ) && in_array( (string) $x['prodi'], $l, true );
			} ) );
		}
		pt_iamon_json( $d );
	}
	if ( 'aipt' === $ep ) {
		$a = pt_iamon_aipt( true );
		pt_iamon_json( array( 'ok' => ! empty( $a['ok'] ) || isset( $a['rows'] ), 'rows' => isset( $a['rows'] ) ? $a['rows'] : array(), 'error' => isset( $a['error'] ) ? $a['error'] : '' ) );
	}
	if ( 'arsitektur' === $ep ) {
		$d = function_exists( 'pt_iamon_read' ) ? pt_iamon_read() : array();
		$it = isset( $d['data']['items'] ) && is_array( $d['data']['items'] ) ? $d['data']['items'] : array();
		$out = array();
		$l   = pt_iaun_lingkup();
		foreach ( $it as $x ) {
			if ( ! is_array( $x ) ) {
				continue;
			}
			if ( null !== $l && ! in_array( ( isset( $x['prodi'] ) && 'S2' === $x['prodi'] ) ? 'lamdepilar-s2' : 'lamdepilar-s1', $l, true ) ) {
				continue;
			}
			$k = array( 'id', 'ia', 'prodi', 'nama', 'mitra', 'unitm', 'negara', 'lingkup', 'mulai', 'selesai', 'status', 'nomor', 'kjs', 'lat', 'lon', 'pic' );
			$o = array();
			foreach ( $k as $f ) {
				if ( isset( $x[ $f ] ) && is_scalar( $x[ $f ] ) ) {
					$o[ $f ] = $x[ $f ];
				}
			}
			$o['bukti_n'] = isset( $x['bukti'] ) && is_array( $x['bukti'] ) ? count( array_filter( $x['bukti'] ) ) : 0;
			$out[]        = $o;
		}
		pt_iamon_json( array( 'ok' => true, 'items' => $out ) );
	}
	$nonce = isset( $_SERVER['HTTP_X_PT_NONCE'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_X_PT_NONCE'] ) ) : '';
	if ( 'save' === $ep && 'POST' === $_SERVER['REQUEST_METHOD'] ) {
		if ( ! current_user_can( 'iaun_edit' ) ) {
			pt_iamon_json( array( 'error' => 'Akun Anda hanya dapat melihat.' ), 403 );
		}
		if ( ! wp_verify_nonce( $nonce, 'pt_iaun' ) ) {
			pt_iamon_json( array( 'error' => 'Sesi kedaluwarsa; muat ulang halaman.' ), 403 );
		}
		$in = json_decode( (string) file_get_contents( 'php://input' ), true );
		if ( ! is_array( $in ) || ! isset( $in['data']['items'] ) || ! is_array( $in['data']['items'] ) ) {
			pt_iamon_json( array( 'error' => 'Format data tidak valid.' ), 400 );
		}
		$okst  = array( 'rencana', 'ia', 'laksana', 'lapor', 'selesai' );
		$clean = array();
		foreach ( $in['data']['items'] as $it ) {
			if ( ! is_array( $it ) || ! isset( $it['ia'], $it['prodi'] ) || ! preg_match( '/^(0[1-9]|1[0-8]|00)$/', (string) $it['ia'] ) || ! preg_match( '/^[a-z0-9-]{3,40}$/', (string) $it['prodi'] ) ) {
				continue;
			}
			if ( ! isset( $it['status'] ) || ! in_array( $it['status'], $okst, true ) ) {
				$it['status'] = 'rencana';
			}
			if ( ! isset( $it['id'] ) || ! is_string( $it['id'] ) || ! preg_match( '/^[A-Za-z0-9_-]{1,40}$/', $it['id'] ) ) {
				$it['id'] = 'u' . wp_generate_password( 10, false );
			}
			$clean[] = $it;
		}
		if ( ! is_dir( PT_IAUN_DATA ) ) {
			wp_mkdir_p( PT_IAUN_DATA );
		}
		$p  = PT_IAUN_DATA . '/data.json';
		$fh = fopen( PT_IAUN_DATA . '/.lock', 'c' );
		if ( ! $fh ) {
			pt_iamon_json( array( 'error' => 'Server tidak dapat mengunci data.' ), 500 );
		}
		flock( $fh, LOCK_EX );
		$cur = pt_iaun_read();
		$lk  = pt_iaun_lingkup();
		if ( null !== $lk ) {
			/* akun UPPS hanya mengirim kegiatan dalam lingkupnya: gabungkan dengan kegiatan di luar lingkup yang ada di server */
			$luar = array();
			foreach ( ( isset( $cur['data']['items'] ) ? $cur['data']['items'] : array() ) as $x ) {
				if ( is_array( $x ) && isset( $x['prodi'] ) && ! in_array( (string) $x['prodi'], $lk, true ) ) {
					$luar[] = $x;
				}
			}
			foreach ( $clean as $x ) {
				if ( ! in_array( (string) $x['prodi'], $lk, true ) ) {
					flock( $fh, LOCK_UN );
					fclose( $fh );
					pt_iamon_json( array( 'error' => 'Akun Anda hanya dapat mencatat kegiatan prodi pada UPPS Anda.' ), 403 );
				}
			}
			$clean = array_merge( $luar, $clean );
		}
		/* akun prodi hanya boleh mengubah kegiatan prodinya sendiri */
		$boleh = pt_iaun_prodi_boleh();
		if ( $boleh ) {
			$old = array();
			foreach ( ( isset( $cur['data']['items'] ) ? $cur['data']['items'] : array() ) as $x ) {
				if ( is_array( $x ) && isset( $x['id'] ) ) {
					$old[ $x['id'] ] = $x;
				}
			}
			$new = array();
			foreach ( $clean as $x ) {
				$new[ $x['id'] ] = $x;
			}
			foreach ( $old as $id => $x ) {
				$changed = ! isset( $new[ $id ] ) || wp_json_encode( $new[ $id ] ) !== wp_json_encode( $x );
				if ( $changed && ! in_array( (string) $x['prodi'], $boleh, true ) ) {
					flock( $fh, LOCK_UN );
					fclose( $fh );
					pt_iamon_json( array( 'error' => 'Akun Anda hanya dapat mengubah kegiatan prodi sendiri.' ), 403 );
				}
			}
			foreach ( $new as $id => $x ) {
				if ( ! isset( $old[ $id ] ) && ! in_array( (string) $x['prodi'], $boleh, true ) ) {
					flock( $fh, LOCK_UN );
					fclose( $fh );
					pt_iamon_json( array( 'error' => 'Akun Anda hanya dapat menambah kegiatan prodi sendiri.' ), 403 );
				}
			}
			$baru = isset( $in['data']['settings']['kaprodi'] ) && is_array( $in['data']['settings']['kaprodi'] ) ? $in['data']['settings']['kaprodi'] : array();
			$set  = isset( $cur['data']['settings'] ) && is_array( $cur['data']['settings'] ) ? $cur['data']['settings'] : array();
			/* akun prodi/UPPS hanya boleh memperbarui nama ketua prodi dalam lingkupnya */
			foreach ( $boleh as $pid ) {
				if ( isset( $baru[ $pid ] ) && is_string( $baru[ $pid ] ) ) {
					if ( ! isset( $set['kaprodi'] ) || ! is_array( $set['kaprodi'] ) ) {
						$set['kaprodi'] = array();
					}
					$set['kaprodi'][ $pid ] = mb_substr( sanitize_text_field( $baru[ $pid ] ), 0, 160 );
				}
			}
			$in['data']['settings'] = $set ? $set : new stdClass();
		}
		if ( (int) ( isset( $in['rev'] ) ? $in['rev'] : -1 ) !== (int) $cur['rev'] ) {
			flock( $fh, LOCK_UN );
			fclose( $fh );
			pt_iamon_json( array( 'error' => 'conflict', 'current' => $cur ), 409 );
		}
		$hist = PT_IAUN_DATA . '/riwayat';
		if ( ! is_dir( $hist ) ) {
			wp_mkdir_p( $hist );
		}
		if ( is_file( $p ) ) {
			copy( $p, $hist . '/data-' . gmdate( 'Ymd-His' ) . '-r' . (int) $cur['rev'] . '.json' );
			$hs = glob( $hist . '/data-*.json' );
			if ( is_array( $hs ) && count( $hs ) > 30 ) {
				sort( $hs );
				foreach ( array_slice( $hs, 0, count( $hs ) - 30 ) as $h ) {
					@unlink( $h );
				}
			}
		}
		$out = array(
			'rev'  => (int) $cur['rev'] + 1,
			'at'   => current_time( 'c' ),
			'by'   => wp_get_current_user()->user_login,
			'data' => array(
				'v'        => 1,
				'settings' => isset( $in['data']['settings'] ) && is_array( $in['data']['settings'] ) ? $in['data']['settings'] : new stdClass(),
				'items'    => $clean,
			),
		);
		$js  = wp_json_encode( $out );
		$wr  = ( false !== $js ) ? file_put_contents( $p . '.tmp', $js ) : false;
		if ( false === $wr || $wr !== strlen( $js ) || ! rename( $p . '.tmp', $p ) ) {
			@unlink( $p . '.tmp' );
			flock( $fh, LOCK_UN );
			fclose( $fh );
			pt_iamon_json( array( 'error' => 'Server gagal menulis data. Data lama tetap utuh.' ), 500 );
		}
		flock( $fh, LOCK_UN );
		fclose( $fh );
		pt_iamon_json( array( 'ok' => true, 'rev' => $out['rev'], 'at' => $out['at'], 'by' => $out['by'] ) );
	}
	if ( 'pasang' === $ep && 'POST' === $_SERVER['REQUEST_METHOD'] ) {
		if ( ! current_user_can( 'manage_options' ) || ! wp_verify_nonce( $nonce, 'pt_iaun' ) ) {
			pt_iamon_json( array( 'error' => 'Khusus administrator.' ), 403 );
		}
		$done = array();
		foreach ( $_FILES as $fl ) {
			if ( ! is_array( $fl ) || ! isset( $fl['name'], $fl['tmp_name'] ) || UPLOAD_ERR_OK !== (int) $fl['error'] ) {
				continue;
			}
			if ( 'index.html' !== basename( (string) $fl['name'] ) ) {
				continue;
			}
			if ( ! is_dir( PT_IAUN_APP ) ) {
				wp_mkdir_p( PT_IAUN_APP );
			}
			if ( move_uploaded_file( $fl['tmp_name'], PT_IAUN_APP . '/index.html' ) ) {
				$done[] = 'index.html';
			}
		}
		pt_iamon_json( array( 'ok' => true, 'files' => $done ) );
	}
	pt_iamon_json( array( 'error' => 'Tidak dikenal.' ), 404 );
}
