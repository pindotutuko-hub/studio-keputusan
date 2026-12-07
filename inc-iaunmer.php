<?php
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

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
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

function pt_iaun_prodi_boleh() {
	if ( current_user_can( 'manage_options' ) ) {
		return array();
	}
	$v = (string) get_user_meta( get_current_user_id(), 'iaun_prodi', true );
	return array_values( array_filter( array_map( 'trim', explode( ',', $v ) ) ) );
}

function pt_iaun_index() {
	$p = PT_IAUN_APP . '/index.html';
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
		'api'    => home_url( '/khusus/ia-unmer/api/' ),
		'home'   => home_url( '/khusus/' ),
		'ars'    => current_user_can( 'iamon_view' ) ? home_url( '/khusus/monitoring-ia/' ) : '',
		'logout' => wp_logout_url( home_url( '/khusus/' ) ),
		'nonce'  => wp_create_nonce( 'pt_iaun' ),
		'user'   => wp_get_current_user()->display_name,
		'edit'   => current_user_can( 'iaun_edit' ),
		'prodi'  => pt_iaun_prodi_boleh(),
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
		pt_iamon_json( pt_iaun_read() );
	}
	if ( 'aipt' === $ep ) {
		$a = pt_iamon_aipt( true );
		pt_iamon_json( array( 'ok' => ! empty( $a['ok'] ) || isset( $a['rows'] ), 'rows' => isset( $a['rows'] ) ? $a['rows'] : array(), 'error' => isset( $a['error'] ) ? $a['error'] : '' ) );
	}
	if ( 'arsitektur' === $ep ) {
		$d = function_exists( 'pt_iamon_read' ) ? pt_iamon_read() : array();
		$it = isset( $d['data']['items'] ) && is_array( $d['data']['items'] ) ? $d['data']['items'] : array();
		$out = array();
		foreach ( $it as $x ) {
			if ( ! is_array( $x ) ) {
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
			$in['data']['settings'] = isset( $cur['data']['settings'] ) ? $cur['data']['settings'] : new stdClass();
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
