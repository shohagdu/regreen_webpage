<?php
namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class PaymentController extends Controller
{
    /* ── bKash ──────────────────────────────────────────────── */
    public function bkashInit(Request $request)
    {
        $request->validate(['order_id' => 'required|exists:orders,id']);
        $order = Order::findOrFail($request->order_id);

        // 1. Get bKash token
        $tokenRes = Http::withHeaders([
            'Content-Type'  => 'application/json',
            'username'      => config('payment.bkash.username'),
            'password'      => config('payment.bkash.password'),
        ])->post(config('payment.bkash.token_url'), [
            'app_key'    => config('payment.bkash.app_key'),
            'app_secret' => config('payment.bkash.app_secret'),
        ]);
        $idToken = $tokenRes['id_token'] ?? null;

        // 2. Create payment
        $res = Http::withHeaders([
            'Content-Type'  => 'application/json',
            'authorization' => $idToken,
            'x-app-key'     => config('payment.bkash.app_key'),
        ])->post(config('payment.bkash.create_url'), [
            'mode'                  => '0011',
            'payerReference'        => (string) $order->user_id,
            'callbackURL'           => route('payment.bkash.callback'),
            'amount'                => $order->total,
            'currency'              => 'BDT',
            'intent'                => 'sale',
            'merchantInvoiceNumber' => $order->order_number,
        ]);

        if ($res['statusCode'] === '0000') {
            $order->update(['payment_token' => $idToken]);
            return response()->json(['data' => ['payment_url' => $res['bkashURL']]]);
        }
        return response()->json(['message' => 'bKash init failed'], 500);
    }

    public function bkashCallback(Request $request)
    {
        if ($request->status === 'success') {
            // Execute payment with bKash API
            $order = Order::where('order_number', $request->merchantInvoiceNumber)->first();
            if ($order) {
                $order->update(['payment_status' => 'paid', 'status' => 'processing',
                    'transaction_id' => $request->trxID]);
            }
            return redirect(config('app.frontend_url') . '/order-success/' . $order?->id);
        }
        return redirect(config('app.frontend_url') . '/cart?payment=failed');
    }

    /* ── Nagad ──────────────────────────────────────────────── */
    public function nagadInit(Request $request)
    {
        $request->validate(['order_id' => 'required|exists:orders,id']);
        $order = Order::findOrFail($request->order_id);

        $res = Http::withHeaders(['X-KM-Api-Version' => 'v-0.2.0', 'Content-Type' => 'application/json'])
            ->post(config('payment.nagad.base_url') . '/remote-payment-gateway-1.0/api/dfs/check-out/initialize/' . config('payment.nagad.merchant_id') . '/' . $order->order_number, [
                'dateTime'          => now()->format('YmdHis'),
                'sensitiveData'     => base64_encode(json_encode([
                    'merchantId'    => config('payment.nagad.merchant_id'),
                    'orderId'       => $order->order_number,
                    'challenge'     => uniqid(),
                ])),
                'signature'         => '', // RSA signature here
            ]);

        return response()->json(['data' => ['payment_url' => $res['callBackUrl'] ?? '#']]);
    }

    /* ── SSL Commerz ────────────────────────────────────────── */
    public function sslInit(Request $request)
    {
        $request->validate(['order_id' => 'required|exists:orders,id']);
        $order = Order::with('user')->findOrFail($request->order_id);

        $data = [
            'store_id'          => config('payment.ssl.store_id'),
            'store_passwd'      => config('payment.ssl.store_passwd'),
            'total_amount'      => $order->total,
            'currency'          => 'BDT',
            'tran_id'           => $order->order_number,
            'success_url'       => route('payment.ssl.success'),
            'fail_url'          => route('payment.ssl.fail'),
            'cancel_url'        => config('app.frontend_url') . '/cart',
            'cus_name'          => $order->user->name,
            'cus_email'         => $order->user->email,
            'cus_phone'         => $order->user->phone,
            'cus_add1'          => 'Dhaka, Bangladesh',
            'cus_city'          => 'Dhaka',
            'cus_country'       => 'Bangladesh',
            'product_name'      => 'ShopBD Order ' . $order->order_number,
            'product_category'  => 'General',
            'product_profile'   => 'general',
            'shipping_method'   => 'NO',
            'num_of_item'       => $order->items->count(),
        ];

        $res = Http::asForm()->post(config('payment.ssl.init_url'), $data);
        if ($res['status'] === 'SUCCESS') {
            return response()->json(['data' => ['payment_url' => $res['GatewayPageURL']]]);
        }
        return response()->json(['message' => 'SSL Commerz init failed'], 500);
    }

    public function sslSuccess(Request $request)
    {
        $order = Order::where('order_number', $request->tran_id)->first();
        if ($order && $request->status === 'VALID') {
            $order->update(['payment_status' => 'paid', 'status' => 'processing',
                'transaction_id' => $request->val_id]);
        }
        return redirect(config('app.frontend_url') . '/order-success/' . $order?->id);
    }

    public function sslFail()
    {
        return redirect(config('app.frontend_url') . '/cart?payment=failed');
    }
}
