<?php

namespace App\Jobs;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Mail;

class SendOtpEmail implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public function __construct(
        private User $user,
        private string $code
    ) {}

    public function handle(): void
    {
        Mail::send('emails.otp', [
            'name' => $this->user->name,
            'code' => $this->code,
        ], function ($message) {
            $message->to($this->user->email)
                ->subject('رمز التحقق - منصة جسر');
        });
    }
}
