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
		file_put_contents( $p . '.tmp', wp_json_encode( $out ) );
		rename( $p . '.tmp', $p );
		flock( $fh, LOCK_UN );
		fclose( $fh );
		pt_iamon_json( array( 'ok' => true, 'rev' => $out['rev'], 'at' => $out['at'], 'by' => $out['by'] ) );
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
