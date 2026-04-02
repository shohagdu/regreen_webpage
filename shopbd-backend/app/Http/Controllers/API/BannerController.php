<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Banner;

class BannerController extends Controller
{
    public function index()
    {
        $banners = Banner::where('status', 'active')
            ->orderBy('sort_order')
            ->get();
        return response()->json(['data' => $banners]);
    }
}