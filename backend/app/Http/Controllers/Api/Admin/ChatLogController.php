<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ChatLogController extends Controller
{
    /**
     * Returns a list of conversations grouped by listing_id.
     * Each entry includes: listing_id, listing_title, participants, last_message_at, messages_count.
     * Supports filtering by listing_id or user name (search).
     */
    public function index(Request $request): JsonResponse
    {
        $query = DB::table('messages')
            ->join('listings', 'messages.listing_id', '=', 'listings.id')
            ->whereNotNull('messages.listing_id')
            ->select(
                'messages.listing_id',
                'listings.title as listing_title',
                DB::raw('MAX(messages.created_at) as last_message_at'),
                DB::raw('COUNT(messages.id) as messages_count')
            )
            ->groupBy('messages.listing_id', 'listings.title');

        // Filter by listing_id
        if ($request->filled('listing_id')) {
            $query->where('messages.listing_id', $request->listing_id);
        }

        // Filter by user name (search among participants)
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->whereExists(function ($sub) use ($search) {
                    $sub->select(DB::raw(1))
                        ->from('users')
                        ->whereColumn('users.id', 'messages.sender_id')
                        ->where('users.name', 'like', "%{$search}%");
                })->orWhereExists(function ($sub) use ($search) {
                    $sub->select(DB::raw(1))
                        ->from('users')
                        ->whereColumn('users.id', 'messages.receiver_id')
                        ->where('users.name', 'like', "%{$search}%");
                });
            });
        }

        $conversations = $query->orderByDesc('last_message_at')->get();

        // For each conversation, fetch unique participants
        $data = $conversations->map(function ($conv) {
            $participants = DB::table('messages')
                ->where('listing_id', $conv->listing_id)
                ->join('users as senders', 'messages.sender_id', '=', 'senders.id')
                ->select('senders.id', 'senders.name')
                ->union(
                    DB::table('messages')
                        ->where('listing_id', $conv->listing_id)
                        ->join('users as receivers', 'messages.receiver_id', '=', 'receivers.id')
                        ->select('receivers.id', 'receivers.name')
                )
                ->get()
                ->unique('id')
                ->values()
                ->map(fn($u) => ['id' => $u->id, 'name' => $u->name]);

            return [
                'listing_id'      => $conv->listing_id,
                'listing_title'   => $conv->listing_title,
                'participants'    => $participants,
                'last_message_at' => $conv->last_message_at,
                'messages_count'  => (int) $conv->messages_count,
            ];
        });

        return response()->json(['data' => $data]);
    }

    /**
     * Returns all messages between userId1 and userId2 for the given listingId.
     * Messages are ordered ascending by created_at (read-only).
     *
     * Route: GET /admin/chat-logs/{listingId}/{userId1}/{userId2}
     */
    public function show(int $listingId, int $userId1, int $userId2): JsonResponse
    {
        $messages = DB::table('messages')
            ->join('users as senders', 'messages.sender_id', '=', 'senders.id')
            ->where('messages.listing_id', $listingId)
            ->where(function ($q) use ($userId1, $userId2) {
                $q->where(function ($inner) use ($userId1, $userId2) {
                    $inner->where('messages.sender_id', $userId1)
                          ->where('messages.receiver_id', $userId2);
                })->orWhere(function ($inner) use ($userId1, $userId2) {
                    $inner->where('messages.sender_id', $userId2)
                          ->where('messages.receiver_id', $userId1);
                });
            })
            ->select(
                'messages.id',
                'messages.sender_id',
                'messages.receiver_id',
                'messages.listing_id',
                'messages.content',
                'messages.is_read',
                'messages.created_at',
                'senders.name as sender_name'
            )
            ->orderBy('messages.created_at', 'asc')
            ->get();

        return response()->json(['data' => $messages]);
    }
}
