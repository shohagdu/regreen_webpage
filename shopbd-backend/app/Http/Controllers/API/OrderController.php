<?php
namespace App\Http\Controllers\API;
use App\Http\Controllers\Controller;
use App\Models\{Order, OrderItem, Product, Coupon};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $orders = $request->user()->orders()->with('items.product')->latest()->get();
        return response()->json(['data' => $orders]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'items'                          => 'required|array|min:1',
            'items.*.product_id'             => 'required|exists:products,id',
            'items.*.qty'                    => 'required|integer|min:1',
            'shipping_address'               => 'required|array',
            'shipping_address.first_name'    => 'required|string',
            'shipping_address.phone'         => 'required|string',
            'shipping_address.address'       => 'required|string',
            'shipping_address.division'      => 'required|string',
            'shipping_address.area'          => 'required|string',
            'payment_method'                 => 'required|in:bkash,nagad,ssl,cod',
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $total    = 0;
            $shipping = $validated['total'] >= 500 ? 0 : 60;
            $items    = [];

            foreach ($validated['items'] as $item) {
                $product = Product::findOrFail($item['product_id']);
                if ($product->stock < $item['qty']) {
                    return response()->json(['message' => "Insufficient stock for {$product->name}"], 422);
                }
                $subtotal = $product->sale_price * $item['qty'];
                $total   += $subtotal;
                $items[]  = ['product' => $product, 'qty' => $item['qty'], 'price' => $product->sale_price, 'subtotal' => $subtotal];
            }

            $order = Order::create([
                'user_id'          => $request->user()->id,
                'order_number'     => 'ORD-' . strtoupper(uniqid()),
                'status'           => 'pending',
                'payment_method'   => $validated['payment_method'],
                'payment_status'   => $validated['payment_method'] === 'cod' ? 'pending' : 'awaiting',
                'shipping_address' => json_encode($validated['shipping_address']),
                'subtotal'         => $total,
                'shipping'         => $shipping,
                'total'            => $total + $shipping,
            ]);

            foreach ($items as $item) {
                $order->items()->create([
                    'product_id' => $item['product']->id,
                    'qty'        => $item['qty'],
                    'price'      => $item['price'],
                    'subtotal'   => $item['subtotal'],
                ]);
                $item['product']->decrement('stock', $item['qty']);
                $item['product']->increment('orders_count', $item['qty']);
            }

            return response()->json(['data' => $order->load('items.product')], 201);
        });
    }

    public function show(Request $request, $id)
    {
        $order = $request->user()->orders()->with('items.product')->findOrFail($id);
        return response()->json(['data' => $order]);
    }

    public function track($id)
    {
        $order = Order::where('order_number', $id)->orWhere('id', $id)
            ->select(['id','order_number','status','created_at','updated_at'])->firstOrFail();
        return response()->json(['data' => $order]);
    }
}

/* ── CartController ─────────────────────────────────────────── */
class CartController extends Controller
{
    public function index(Request $request)
    {
        $cart = $request->user()->cartItems()->with('product')->get();
        return response()->json(['data' => $cart]);
    }

    public function add(Request $request)
    {
        $request->validate(['product_id' => 'required|exists:products,id', 'qty' => 'required|integer|min:1']);
        $item = $request->user()->cartItems()->updateOrCreate(
            ['product_id' => $request->product_id, 'variant_id' => $request->variant_id],
            ['qty' => DB::raw("qty + {$request->qty}")]
        );
        return response()->json(['data' => $item->load('product')], 201);
    }

    public function update(Request $request, $id)
    {
        $request->validate(['qty' => 'required|integer|min:1']);
        $item = $request->user()->cartItems()->findOrFail($id);
        $item->update(['qty' => $request->qty]);
        return response()->json(['data' => $item]);
    }

    public function remove(Request $request, $id)
    {
        $request->user()->cartItems()->findOrFail($id)->delete();
        return response()->json(['message' => 'Removed']);
    }

    public function clear(Request $request)
    {
        $request->user()->cartItems()->delete();
        return response()->json(['message' => 'Cart cleared']);
    }

    public function applyCoupon(Request $request)
    {
        $request->validate(['code' => 'required|string']);
        $coupon = Coupon::where('code', strtoupper($request->code))
            ->where('status', 'active')
            ->where(fn($q) => $q->whereNull('expires_at')->orWhere('expires_at', '>', now()))
            ->where(fn($q) => $q->whereNull('max_uses')->orWhereRaw('uses < max_uses'))
            ->firstOrFail();

        $cartTotal = $request->user()->cartItems()->with('product')
            ->get()->sum(fn($i) => $i->product->sale_price * $i->qty);

        if ($cartTotal < $coupon->min_order) {
            return response()->json(['message' => "Minimum order ৳{$coupon->min_order} required"], 422);
        }

        $discount = $coupon->type === 'percent'
            ? round($cartTotal * $coupon->value / 100)
            : $coupon->value;

        return response()->json(['data' => ['discount' => $discount, 'coupon' => $coupon->code]]);
    }
}
