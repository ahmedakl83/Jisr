<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Role;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class RoleController extends Controller
{
    public function index(): JsonResponse
    {
        $roles = Cache::remember('roles.all', 3600, fn() => Role::withCount('users')->get());

        return response()->json(['roles' => $roles]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'        => 'required|string|max:50|unique:roles,name',
            'description' => 'nullable|string|max:255',
        ]);

        $role = Role::create($data);
        Cache::forget('roles.all');

        return response()->json(['message' => 'تم إنشاء الدور بنجاح', 'role' => $role], 201);
    }

    public function update(Request $request, Role $role): JsonResponse
    {
        if ($role->name === 'مدير النظام') {
            return response()->json(['message' => 'لا يمكن تعديل دور مدير النظام'], 403);
        }

        $data = $request->validate([
            'name'        => 'sometimes|string|max:50|unique:roles,name,' . $role->id,
            'description' => 'nullable|string|max:255',
        ]);

        $role->update($data);
        Cache::forget('roles.all');

        return response()->json(['message' => 'تم تحديث الدور بنجاح', 'role' => $role]);
    }

    public function destroy(Role $role): JsonResponse
    {
        if ($role->name === 'مدير النظام') {
            return response()->json(['message' => 'لا يمكن حذف دور مدير النظام'], 403);
        }

        $usersCount = $role->users()->count();
        if ($usersCount > 0) {
            return response()->json([
                'message'        => 'لا يمكن حذف الدور لوجود مستخدمين مرتبطين به',
                'affected_users' => $usersCount,
            ], 422);
        }

        $role->delete();
        Cache::forget('roles.all');

        return response()->json(['message' => 'تم حذف الدور بنجاح']);
    }
}
