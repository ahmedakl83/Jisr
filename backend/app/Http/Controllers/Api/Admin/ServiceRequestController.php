<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ServiceRequest;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ServiceRequestController extends Controller
{
    public function __construct(private NotificationService $notificationService) {}

    public function index(Request $request): JsonResponse
    {
        $requests = ServiceRequest::with('user:id,name,email')
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->latest()
            ->paginate(20);

        return response()->json($requests);
    }

    public function update(Request $request, ServiceRequest $serviceRequest): JsonResponse
    {
        $data = $request->validate([
            'status' => 'required|in:قيد الانتظار,قيد المعالجة,مكتمل,مرفوض',
            'notes'  => 'nullable|string|max:500',
        ]);

        $serviceRequest->update($data);

        $this->notificationService->create(
            $serviceRequest->user,
            'service_request_updated',
            'تحديث طلب الخدمة',
            "تم تحديث حالة طلبك إلى: {$data['status']}"
        );

        return response()->json(['message' => 'تم تحديث حالة الطلب']);
    }
}
