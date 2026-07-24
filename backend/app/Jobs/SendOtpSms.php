<?php

namespace App\Jobs;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class SendOtpSms implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public function __construct(
        private User $user,
        private string $code
    ) {}

    public function handle(): void
    {
        // TODO: تكامل مع مزود SMS (Twilio, Vonage, إلخ)
        Log::info("SMS OTP for {$this->user->phone}: {$this->code}");
    }
}
