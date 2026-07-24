<?php

namespace Tests\Unit;

use PHPUnit\Framework\TestCase;

class PasswordValidationTest extends TestCase
{
    private function validatePassword(string $password): bool
    {
        return strlen($password) >= 8
            && preg_match('/[A-Z]/', $password)
            && preg_match('/[a-z]/', $password)
            && preg_match('/[0-9]/', $password)
            && preg_match('/[^A-Za-z0-9]/', $password);
    }

    /** @test */
    public function test_strong_password_accepted(): void
    {
        $this->assertTrue($this->validatePassword('Admin@Jisr2024'));
        $this->assertTrue($this->validatePassword('Test#Pass1'));
        $this->assertTrue($this->validatePassword('Secure$123'));
    }

    /** @test */
    public function test_short_password_rejected(): void
    {
        $this->assertFalse($this->validatePassword('Ab1!'));
        $this->assertFalse($this->validatePassword('Ab1!567'));
    }

    /** @test */
    public function test_password_without_uppercase_rejected(): void
    {
        $this->assertFalse($this->validatePassword('test@1234'));
    }

    /** @test */
    public function test_password_without_number_rejected(): void
    {
        $this->assertFalse($this->validatePassword('Test@Pass!'));
    }

    /** @test */
    public function test_password_without_special_char_rejected(): void
    {
        $this->assertFalse($this->validatePassword('TestPass1234'));
    }
}
