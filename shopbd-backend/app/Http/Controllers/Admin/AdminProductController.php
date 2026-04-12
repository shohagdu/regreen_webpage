<?php
namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class AdminProductController extends Controller
{
    public function index(Request $request)
    {
        $q = Product::with(['category', 'images']);
        if ($request->search) $q->where('name', 'like', "%{$request->search}%");
        if ($request->category) $q->whereHas('category', fn($x) => $x->where('slug', $request->category));
        if ($request->status)   $q->where('status', $request->status);
        return response()->json($q->latest()->paginate(20));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'        => 'required|string|max:255',
            'category_id' => 'nullable|exists:categories,id',
            'price'       => 'required|numeric|min:0',
            'sale_price'  => 'required|numeric|min:0',
            'stock'       => 'required|integer|min:0',
            'description' => 'nullable|string',
            'brand'       => 'nullable|string|max:100',
            'sku'         => 'nullable|string|unique:products,sku',
            'status'      => 'in:active,inactive,draft',
            'is_featured' => 'boolean',
            'is_flash_sale'=> 'boolean',
        ]);

        $validated['slug'] = Str::slug($validated['name']) . '-' . Str::random(5);

        $product = Product::create($validated);
        return response()->json(['data' => $product], 201);
    }

    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);
        $validated = $request->validate([
            'name'         => 'sometimes|string|max:255',
            'sku'          => ['sometimes', 'nullable', 'string', Rule::unique('products', 'sku')->ignore($id)],
            'price'        => 'sometimes|numeric|min:0',
            'sale_price'   => 'sometimes|numeric|min:0',
            'stock'        => 'sometimes|integer|min:0',
            'description'  => 'sometimes|nullable|string',
            'brand'        => 'sometimes|nullable|string|max:100',
            'status'       => 'sometimes|in:active,inactive,draft',
            'is_featured'  => 'sometimes|boolean',
            'is_flash_sale'=> 'sometimes|boolean',
            'category_id'  => 'sometimes|nullable|exists:categories,id',
        ]);
        $product->update($validated);
        return response()->json(['data' => $product]);
    }

    public function destroy($id)
    {
        $product = Product::findOrFail($id);
        // soft-delete keeps order history intact
        $product->delete();
        return response()->json(['message' => 'Product deleted']);
    }

    public function uploadImage(Request $request, $id)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,webp|max:2048',
            'type'  => 'nullable|in:front,back,side,camera',
        ]);

        $product   = Product::findOrFail($id);
        $type      = $request->input('type', 'front');
        $file      = $request->file('image');
        $ext       = $file->getClientOriginalExtension() ?: 'webp';

        // Folder  : products/{slug}   e.g. products/xiaomi-redmi-note-13-pro
        // Filename: {type}.{ext}      e.g. front.webp  |  back.jpg
        $folder    = 'products/' . $product->slug;
        $filename  = $type . '.' . $ext;

        // Delete old file of same type from disk
        $oldImage = $product->images()->where('type', $type)->first();
        if ($oldImage) {
            $oldPath = str_replace('/storage/', '', $oldImage->url);
            \Storage::disk('public')->delete($oldPath);
            $oldImage->delete();
        }

        // Store new file with clean name
        $path = $file->storeAs($folder, $filename, 'public');
        $url  = '/storage/' . $path;

        $isPrimary = ($type === 'front');

        if ($isPrimary) {
            $product->update(['image' => $url]);
        }

        $product->images()->create([
            'url'        => $url,
            'alt'        => $product->name . ' - ' . ucfirst($type) . ' View',
            'is_primary' => $isPrimary,
            'type'       => $type,
        ]);

        return response()->json(['data' => ['url' => $url, 'type' => $type]], 201);
    }
}
