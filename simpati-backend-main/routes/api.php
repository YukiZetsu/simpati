<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\LoaController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\RegistrationController;
use App\Http\Controllers\StudyProgramController;
use App\Http\Middleware\IsAdmin;
use App\Http\Middleware\IsStudent;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

// Public routes (no auth required)
Route::post('/register', [AuthController::class, 'customerRegisterApi']);
Route::post('/login', [AuthController::class, 'customerLoginApi']);
Route::post('/admin/register', [AuthController::class, 'adminRegisterApi']);
Route::post('/admin/login', [AuthController::class, 'adminLoginApi']);

// Student routes
Route::middleware(['auth:sanctum', IsStudent::class])->group(function () {
    Route::post('/fill-biodata', [AuthController::class, 'fillBiodataApi']);
    Route::get('/student/profile', function () {
        return response()->json([
            'user' => Auth::user(),
            'profile' => Auth::user()->studentProfile,
        ]);
    });
    Route::get('/student/programs', function () {
        $programs = \App\Models\StudyProgram::where('status', 'open')
            ->withCount(['registrations' => fn($q) => $q->where('status', '!=', 'rejected')])
            ->get()
            ->map(function ($program) {
                $program->remaining_quota = $program->student_quota - $program->registrations_count;
                return $program;
            });
        $registeredProgramIds = \App\Models\Registration::where('student_id', Auth::id())
            ->whereIn('status', ['pending', 'accepted'])
            ->pluck('program_id');
        return response()->json(compact('programs', 'registeredProgramIds'));
    });
    Route::get('/student/programs/{id}', function ($id) {
        $program = \App\Models\StudyProgram::withCount(['registrations' => fn($q) => $q->where('status', '!=', 'rejected')])->findOrFail($id);
        $program->remaining_quota = $program->student_quota - $program->registrations_count;
        $isRegistered = \App\Models\Registration::where('student_id', Auth::id())
            ->where('program_id', $id)
            ->whereIn('status', ['pending', 'accepted'])
            ->exists();
        return response()->json(compact('program', 'isRegistered'));
    });
    Route::post('/student/register-program', [RegistrationController::class, 'storeApi']);
    Route::delete('/student/register-program/{registration}', [RegistrationController::class, 'destroyApi']);
    Route::get('/student/payment', [PaymentController::class, 'indexApi']);
    Route::post('/student/payment', [PaymentController::class, 'storeApi']);
    Route::get('/student/loa', [LoaController::class, 'studentIndexApi']);
    Route::put('/student/email-password/email', [AuthController::class, 'updateEmailApi']);
    Route::put('/student/email-password/password', [AuthController::class, 'updatePasswordApi']);
    Route::post('/student/logout', [AuthController::class, 'studentLogoutApi']);
});

// Admin routes
Route::middleware(['auth:sanctum', IsAdmin::class])->group(function () {
    Route::get('/admin/profile', function () {
        return response()->json(['user' => Auth::user()]);
    });
    Route::get('/admin/study-program', [StudyProgramController::class, 'indexApi']);
    Route::post('/admin/study-program', [StudyProgramController::class, 'storeApi']);
    Route::put('/admin/study-program/{studyProgram}', [StudyProgramController::class, 'updateApi']);
    Route::delete('/admin/study-program/{studyProgram}', [StudyProgramController::class, 'destroyApi']);
    Route::get('/admin/payment', [PaymentController::class, 'adminIndexApi']);
    Route::put('/admin/payment/{payment}', [PaymentController::class, 'verifyApi']);
    Route::get('/admin/loa', [LoaController::class, 'adminIndexApi']);
    Route::post('/admin/loa', [LoaController::class, 'storeApi']);
    Route::delete('/admin/loa/{loa}', [LoaController::class, 'destroyApi']);
    Route::put('/admin/email-password/email', [AuthController::class, 'updateEmailApi']);
    Route::put('/admin/email-password/password', [AuthController::class, 'updatePasswordApi']);
    Route::post('/admin/logout', [AuthController::class, 'adminLogoutApi']);
});