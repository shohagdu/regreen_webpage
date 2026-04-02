<?php
return [
    'bkash' => [
        'app_key'    => env('BKASH_APP_KEY'),
        'app_secret' => env('BKASH_APP_SECRET'),
        'username'   => env('BKASH_USERNAME'),
        'password'   => env('BKASH_PASSWORD'),
        'token_url'  => env('BKASH_TOKEN_URL'),
        'create_url' => env('BKASH_CREATE_URL'),
        'execute_url'=> env('BKASH_EXECUTE_URL'),
    ],
    'nagad' => [
        'merchant_id'    => env('NAGAD_MERCHANT_ID'),
        'merchant_number'=> env('NAGAD_MERCHANT_NUMBER'),
        'public_key'     => env('NAGAD_PUBLIC_KEY'),
        'private_key'    => env('NAGAD_PRIVATE_KEY'),
        'base_url'       => env('NAGAD_BASE_URL'),
    ],
    'ssl' => [
        'store_id'     => env('SSL_STORE_ID'),
        'store_passwd' => env('SSL_STORE_PASSWD'),
        'init_url'     => env('SSL_INIT_URL'),
        'validation_url'=> env('SSL_VALIDATION_URL'),
    ],
];
