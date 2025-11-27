<?php
/*
Plugin Name: Pro Wizard Complete
Description: Wizard builder with Vue admin and dynamic frontend templates. ZIP provided by ChatGPT.
Version: 1.1.0
Author: ChatGPT
*/

if (!defined('ABSPATH')) exit;

/*
|--------------------------------------------------------------------------
| Versioning
|--------------------------------------------------------------------------
| با یک بار تغییر PWC_VERSION کش فایل‌ها هم آپدیت می‌شود.
|--------------------------------------------------------------------------
*/
define('PWC_VERSION', '1.1.0');

define('PWC_DIR', plugin_dir_path(__FILE__));
define('PWC_URL', plugin_dir_url(__FILE__));


// ------------------------------------------------------
// Admin menu
// ------------------------------------------------------
add_action('admin_menu', function(){
    add_menu_page(
        'Pro Wizard', 
        'Pro Wizard', 
        'manage_options', 
        'pwc_builder', 
        'pwc_admin_page', 
        'dashicons-admin-generic', 
        6
    );
});


// ------------------------------------------------------
// Enqueue admin scripts/styles
// ------------------------------------------------------
add_action('admin_enqueue_scripts', function($hook){
    if ($hook !== 'toplevel_page_pwc_builder') return;

    // Vue
    wp_enqueue_script(
        'pwc-vue',
        'https://unpkg.com/vue@3/dist/vue.global.prod.js',
        array('wp-api-fetch'),
        PWC_VERSION,
        true
    );

    // WordPress API
    wp_enqueue_script('wp-api');

    // Admin JS
    wp_enqueue_script(
        'pwc-admin',
        plugins_url('assets/admin.js', __FILE__),
        array('pwc-vue', 'wp-api'),
        PWC_VERSION,
        true
    );

    // Admin CSS
    wp_enqueue_style(
        'pwc-admin-css',
        plugins_url('assets/admin.css', __FILE__),
        array(),
        PWC_VERSION
    );

    // Localized data
    $steps = get_option('pwc_steps', array());
    wp_localize_script('pwc-admin', 'PWC_ADMIN_DATA', $steps);
});


// ------------------------------------------------------
// Admin page HTML container
// ------------------------------------------------------
function pwc_admin_page(){
    ?>
    <div class="wrap">
        <h1>Pro Wizard Builder</h1>
        <div id="pwc-admin-root"></div>
    </div>
    <?php
}


// ------------------------------------------------------
// REST API routes for save/load
// ------------------------------------------------------
add_action('rest_api_init', function(){

    register_rest_route('pwc/v1', '/get', array(
        'methods'  => 'GET',
        'callback' => function(){ 
            return get_option('pwc_steps', array()); 
        }
    ));

    register_rest_route('pwc/v1', '/save', array(
        'methods'  => 'POST',
        'callback' => function($req){

            if (!current_user_can('manage_options')) {
                return new WP_Error('forbidden', 'No permission', array('status'=>403));
            }

            $params = $req->get_json_params();

            if (!isset($params['steps'])) {
                return new WP_Error('bad_request', 'Missing steps', array('status'=>400));
            }

            update_option('pwc_steps', $params['steps']);

            return array('success' => true);
        }
    ));
});


// ------------------------------------------------------
// Frontend shortcode & assets
// ------------------------------------------------------
add_shortcode('pro_wizard_complete', 'pwc_shortcode');

function pwc_shortcode($atts){
    $atts = shortcode_atts(array('id'=>0), $atts);
    $steps = get_option('pwc_steps', array());

    // Vue
    wp_enqueue_script(
        'pwc-vue-frontend',
        'https://unpkg.com/vue@3/dist/vue.global.prod.js',
        array(),
        PWC_VERSION,
        true
    );

    // Frontend JS
    wp_enqueue_script(
        'pwc-frontend',
        plugins_url('assets/frontend.js', __FILE__),
        array('pwc-vue-frontend'),
        PWC_VERSION,
        true
    );

    // Frontend CSS
    wp_enqueue_style(
        'pwc-frontend-css',
        plugins_url('assets/frontend.css', __FILE__),
        array(),
        PWC_VERSION
    );

    // Localize frontend data
    wp_localize_script('pwc-frontend', 'PWC_FRONT_DATA', array('steps'=>$steps));

    return '<div id="pwc-frontend-root"></div>';
}
?>
