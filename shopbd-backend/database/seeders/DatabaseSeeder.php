<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use App\Models\{User, Category, Product, Banner, Coupon, Setting};

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── Admin User ───────────────────────────────────────
        User::create([
            'name'     => 'Admin User',
            'email'    => 'admin@shopbd.com',
            'phone'    => '+8801700000001',
            'password' => Hash::make('password'),
            'role'     => 'admin',
            'status'   => 'active',
        ]);

        // Demo customer
        User::create([
            'name'     => 'Mohammad Rahman',
            'email'    => 'customer@shopbd.com',
            'phone'    => '+8801800000001',
            'password' => Hash::make('password'),
            'role'     => 'customer',
            'status'   => 'active',
        ]);

        // ── Categories ───────────────────────────────────────
        $cats = [
            ['name' => "Men's Fashion",    'slug' => 'mens-fashion',   'icon' => '👔'],
            ['name' => "Women's Fashion",  'slug' => 'womens-fashion', 'icon' => '👗'],
            ['name' => 'Electronics',      'slug' => 'electronics',    'icon' => '📱'],
            ['name' => 'Home & Living',    'slug' => 'home-living',    'icon' => '🏠'],
            ['name' => 'Health & Beauty',  'slug' => 'health-beauty',  'icon' => '🧴'],
            ['name' => 'Groceries',        'slug' => 'groceries',      'icon' => '🛒'],
            ['name' => 'Sports & Outdoors','slug' => 'sports-outdoors','icon' => '⚽'],
            ['name' => 'Mother & Baby',    'slug' => 'mother-baby',    'icon' => '🍼'],
            ['name' => 'Watches & Bags',   'slug' => 'watches-bags',   'icon' => '⌚'],
            ['name' => 'Computers',        'slug' => 'computers',      'icon' => '💻'],
            ['name' => 'TV & Appliances',  'slug' => 'tv-appliances',  'icon' => '📺'],
            ['name' => 'Automotives',      'slug' => 'automotives',    'icon' => '🚗'],
        ];
        foreach ($cats as $c) Category::create(array_merge($c, ['status' => 'active']));

        // ── Products ─────────────────────────────────────────
        $elec = Category::where('slug','electronics')->first();
        $fash = Category::where('slug','mens-fashion')->first();
        $gro  = Category::where('slug','groceries')->first();

        $products = [
            ['name'=>'Xiaomi Redmi Note 13 Pro 5G 8GB 256GB','brand'=>'Xiaomi','price'=>28000,'sale_price'=>22999,'stock'=>12,'category_id'=>$elec->id,'is_featured'=>true,'is_flash_sale'=>true],
            ['name'=>'Samsung Galaxy A55 5G 128GB','brand'=>'Samsung','price'=>38000,'sale_price'=>32999,'stock'=>8,'category_id'=>$elec->id,'is_featured'=>true],
            ['name'=>'JBL Tune 510BT Wireless Headphones','brand'=>'JBL','price'=>3999,'sale_price'=>2799,'stock'=>45,'category_id'=>$elec->id,'is_flash_sale'=>true],
            ['name'=>'Amazfit Bip 5 Smart Watch','brand'=>'Amazfit','price'=>9000,'sale_price'=>7200,'stock'=>18,'category_id'=>$elec->id,'is_featured'=>true],
            ['name'=>'HP 15s Intel i5 8GB 512GB SSD Laptop','brand'=>'HP','price'=>65000,'sale_price'=>52000,'stock'=>5,'category_id'=>$elec->id,'is_featured'=>true],
            ['name'=>'Nike Air Max 270 Running Shoes','brand'=>'Nike','price'=>5099,'sale_price'=>3299,'stock'=>30,'category_id'=>$fash->id,'is_flash_sale'=>true],
            ['name'=>'Cotton Polo T-Shirt Regular Fit','brand'=>'H&M','price'=>799,'sale_price'=>549,'stock'=>85,'category_id'=>$fash->id],
            ['name'=>'Vaseline Intensive Care Lotion 400ml','brand'=>'Vaseline','price'=>350,'sale_price'=>299,'stock'=>120,'category_id'=>Category::where('slug','health-beauty')->value('id')],
            ['name'=>'Pran Mango Bar 14gm 10pcs Pack','brand'=>'Pran','price'=>100,'sale_price'=>84,'stock'=>200,'category_id'=>$gro->id],
            ['name'=>'Tefal Non-Stick Frying Pan 28cm','brand'=>'Tefal','price'=>2800,'sale_price'=>2100,'stock'=>25,'category_id'=>Category::where('slug','home-living')->value('id')],
        ];

        foreach ($products as $p) {
            Product::create(array_merge($p, [
                'slug'        => Str::slug($p['name']) . '-' . Str::random(5),
                'status'      => 'active',
                'description' => "High quality {$p['name']} from {$p['brand']}. Authentic product with brand warranty.",
                'rating'      => round(3.5 + rand(0, 15) / 10, 1),
                'reviews_count'=> rand(10, 400),
                'image'       => "https://placehold.co/400x400/f0f4ff/0F3460?text=" . urlencode($p['brand']),
            ]));
        }

        // ── Banners ──────────────────────────────────────────
        Banner::insert([
            ['title'=>'Summer Sale','image'=>'https://placehold.co/1200x400/0F3460/ADC8FF?text=Summer+Sale','link'=>'/category/electronics','position'=>'hero','status'=>'active','sort_order'=>1,'created_at'=>now(),'updated_at'=>now()],
            ['title'=>'Fashion Week','image'=>'https://placehold.co/1200x400/E94560/FFFFFF?text=Fashion+Week','link'=>'/category/womens-fashion','position'=>'hero','status'=>'active','sort_order'=>2,'created_at'=>now(),'updated_at'=>now()],
            ['title'=>'Electronics','image'=>'https://placehold.co/1200x400/16213E/ADC8FF?text=Mega+Electronics','link'=>'/category/electronics','position'=>'hero','status'=>'active','sort_order'=>3,'created_at'=>now(),'updated_at'=>now()],
        ]);

        // ── Coupons ──────────────────────────────────────────
        Coupon::insert([
            ['code'=>'SAVE20','type'=>'fixed','value'=>200,'min_order'=>1000,'max_uses'=>100,'uses'=>0,'status'=>'active','created_at'=>now(),'updated_at'=>now()],
            ['code'=>'FLAT15','type'=>'percent','value'=>15,'min_order'=>500,'max_uses'=>500,'uses'=>0,'status'=>'active','created_at'=>now(),'updated_at'=>now()],
            ['code'=>'NEWUSER','type'=>'fixed','value'=>100,'min_order'=>300,'max_uses'=>200,'uses'=>0,'status'=>'active','created_at'=>now(),'updated_at'=>now()],
        ]);

        // ── Settings ─────────────────────────────────────────
        $defaults = [
            ['key'=>'site_name',                'value'=>'ShopBD'],
            ['key'=>'site_email',               'value'=>'support@shopbd.com'],
            ['key'=>'phone',                    'value'=>'+880 9613 444455'],
            ['key'=>'address',                  'value'=>'Tejgaon, Dhaka-1208'],
            ['key'=>'currency',                 'value'=>'BDT'],
            ['key'=>'free_shipping_threshold',  'value'=>'500'],
            ['key'=>'dhaka_shipping',            'value'=>'60'],
            ['key'=>'outside_shipping',          'value'=>'120'],
            ['key'=>'bkash_enabled',             'value'=>'1'],
            ['key'=>'nagad_enabled',             'value'=>'1'],
            ['key'=>'ssl_enabled',               'value'=>'1'],
            ['key'=>'cod_enabled',               'value'=>'1'],
        ];
        foreach ($defaults as $s) Setting::create(array_merge($s, ['group'=>'general','created_at'=>now(),'updated_at'=>now()]));

        $this->command->info('✅ ShopBD seeded: admin@shopbd.com / password');
    }
}
