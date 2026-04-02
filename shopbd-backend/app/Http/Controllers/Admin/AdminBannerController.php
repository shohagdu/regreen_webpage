<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AdminBannerController extends Controller
{
    public function index()
    {
        return response()->json(['data' => Banner::orderBy('sort_order')->get()]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title'    => 'required|string',
            'position' => 'required|in:hero,category,popup,sidebar',
            'link'     => 'nullable|string',
            'image'    => 'required|image|mimes:jpeg,png,webp|max:3072',
            'status'   => 'in:active,inactive',
        ]);
        $path = $request->file('image')->store('banners', 'public');
        $banner = Banner::create([
            'title'      => $request->title,
            'position'   => $request->position,
            'link'       => $request->link,
            'image'      => Storage::url($path),
            'status'     => $request->status ?? 'active',
            'sort_order' => Banner::max('sort_order') + 1,
        ]);
        return response()->json(['data' => $banner], 201);
    }

    public function destroy($id)
    {
        Banner::findOrFail($id)->delete();
        return response()->json(['message' => 'Deleted']);
    }
}