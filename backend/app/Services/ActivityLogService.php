<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\User;

class ActivityLogService
{
    public static function log(User $user, string $action, string $ip = '', array $metadata = []): void
    {
        ActivityLog::create([
            'user_id'    => $user->id,
            'action'     => $action,
            'ip_address' => $ip,
            'metadata'   => $metadata,
        ]);
    }
}
