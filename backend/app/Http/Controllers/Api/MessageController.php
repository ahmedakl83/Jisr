<?php

namespace App\Http\Controllers\Api;

use App\Events\MessageSent;
use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    public function index(Request $request, int $userId): JsonResponse
    {
        $authUser = $request->user();

        $query = Message::where(function ($q) use ($authUser, $userId) {
            $q->where('sender_id', $authUser->id)->where('receiver_id', $userId);
        })->orWhere(function ($q) use ($authUser, $userId) {
            $q->where('sender_id', $userId)->where('receiver_id', $authUser->id);
        });

        if ($request->filled('listing_id')) {
            $query->where('listing_id', $request->integer('listing_id'));
        }

        $messages = $query->orderBy('created_at')->paginate(50);

        // تعليم الرسائل الواردة كمقروءة
        Message::where('sender_id', $userId)
            ->where('receiver_id', $authUser->id)
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return response()->json($messages);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'receiver_id' => 'required|integer|exists:users,id|different:' . $request->user()->id,
            'content'     => 'required|string|max:2000',
            'listing_id'  => 'nullable|integer|exists:listings,id',
        ]);

        $message = Message::create([
            'sender_id'   => $request->user()->id,
            'receiver_id' => $data['receiver_id'],
            'content'     => $data['content'],
            'is_read'     => false,
            'listing_id'  => $data['listing_id'] ?? null,
        ]);

        broadcast(new MessageSent($message->load('sender:id,name,avatar_url')))->toOthers();

        return response()->json([
            'message' => 'تم إرسال الرسالة',
            'data'    => $message,
        ], 201);
    }

    // قائمة المحادثات
    public function conversations(Request $request): JsonResponse
    {
        $userId = $request->user()->id;

        $conversations = Message::selectRaw('
            CASE WHEN sender_id = ? THEN receiver_id ELSE sender_id END as other_user_id,
            MAX(created_at) as last_message_at,
            MAX(id) as last_message_id
        ', [$userId])
        ->where('sender_id', $userId)
        ->orWhere('receiver_id', $userId)
        ->groupByRaw('CASE WHEN sender_id = ? THEN receiver_id ELSE sender_id END', [$userId])
        ->orderByDesc('last_message_at')
        ->get();

        return response()->json(['conversations' => $conversations]);
    }
}
