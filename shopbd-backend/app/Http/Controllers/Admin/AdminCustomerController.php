<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class AdminCustomerController extends Controller
{
    public function index(Request $request)
    {
        $q = User::where('role', 'customer')->withCount('orders')->withSum('orders', 'total');
        if ($request->search) {
            $q->where(fn($x) => $x->where('name', 'like', "%{$request->search}%")
                ->orWhere('email', 'like', "%{$request->search}%"));
        }
        return response()->json($q->latest()->paginate(20));
    }

    public function toggleStatus($id)
    {
        $user = User::findOrFail($id);
        $user->update(['status' => $user->status === 'active' ? 'blocked' : 'active']);
        return response()->json(['data' => $user]);
    }
}