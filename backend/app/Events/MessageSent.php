<?php

namespace App\Events;

use App\Models\Message;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class MessageSent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Message $message) {}

    public function broadcastOn(): Channel
    {
        // قناة خاصة بين المرسل والمستقبل
        $ids = [$this->message->sender_id, $this->message->receiver_id];
        sort($ids);
        $roomId = implode('_', $ids);

        return new PrivateChannel('chat.' . $roomId);
    }

    public function broadcastAs(): string
    {
        return 'message.sent';
    }
}
