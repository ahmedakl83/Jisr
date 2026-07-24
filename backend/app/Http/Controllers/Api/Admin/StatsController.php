<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Listing;
use App\Models\User;
use App\Models\Verification;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class StatsController extends Controller
{
    public function index(): JsonResponse
    {
        $stats = Cache::remember('admin.stats', 3600, function () {
            $now       = now();
            $lastMonth = $now->copy()->subMonth();

            $totalUsers    = User::count();
            $activeUsers   = User::where('status', 'نشط')->count();
            $lastMonthUsers = User::where('created_at', '<', $lastMonth)->count();
            $growthRate    = $lastMonthUsers > 0
                ? round((($totalUsers - $lastMonthUsers) / $lastMonthUsers) * 100, 1)
                : 0;

            return [
                'total_users'              => $totalUsers,
                'active_users'             => $activeUsers,
                'pending_verifications'    => Verification::where('status', 'معلق')->count(),
                'active_listings'          => Listing::where('status', 'نشط')->count(),
                'monthly_growth_rate'      => $growthRate,
                'listings_by_category'     => Listing::where('status', 'نشط')
                    ->select('category', DB::raw('count(*) as count'))
                    ->groupBy('category')
                    ->pluck('count', 'category'),
            ];
        });

        return response()->json(['stats' => $stats]);
    }

    public function growth(): JsonResponse
    {
        $growth = Cache::remember('admin.stats.growth', 3600, function () {
            $months = collect(range(5, 0))->map(function ($i) {
                $date = now()->subMonths($i);
                return [
                    'month'    => $date->format('Y-m'),
                    'label'    => $date->locale('ar')->isoFormat('MMM YYYY'),
                    'users'    => User::whereYear('created_at', $date->year)
                        ->whereMonth('created_at', $date->month)
                        ->count(),
                    'listings' => Listing::whereYear('created_at', $date->year)
                        ->whereMonth('created_at', $date->month)
                        ->count(),
                ];
            });

            return $months;
        });

        return response()->json(['growth' => $growth]);
    }
}
