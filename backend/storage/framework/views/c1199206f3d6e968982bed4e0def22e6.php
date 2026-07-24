<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
    <meta charset="UTF-8">
    <title>رمز التحقق - جسر</title>
</head>
<body style="font-family: Arial, sans-serif; direction: rtl; text-align: right; background: #f4f4f4; padding: 20px;">
    <div style="max-width: 500px; margin: 0 auto; background: #fff; border-radius: 10px; padding: 30px;">
        <h2 style="color: #1e293b;">منصة جسر</h2>
        <p>مرحباً <?php echo e($name); ?>،</p>
        <p>رمز التحقق الخاص بك هو:</p>
        <div style="font-size: 32px; font-weight: bold; color: #f97316; text-align: center; padding: 20px; background: #fff7ed; border-radius: 8px; letter-spacing: 8px;">
            <?php echo e($code); ?>

        </div>
        <p style="color: #666; font-size: 14px;">صالح لمدة 10 دقائق. لا تشاركه مع أحد.</p>
    </div>
</body>
</html>
<?php /**PATH C:\xampp\htdocs\Jisr\backend\resources\views/emails/otp.blade.php ENDPATH**/ ?>