<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ServiceRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ServiceRequestController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $requests = ServiceRequest::where('user_id', $request->user()->id)
            ->latest()
            ->paginate(20);

        return response()->json($requests);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'type'        => 'required|string|max:100',
            'description' => 'required|string|max:2000',
        ]);

        $serviceRequest = ServiceRequest::create([
            'user_id'     => $request->user()->id,
            'type'        => $data['type'],
            'description' => $data['description'],
            'status'      => 'قيد الانتظار',
        ]);

        return response()->json([
            'message' => 'تم تقديم طلبك بنجاح',
            'request' => $serviceRequest,
        ], 201);
    }
}
