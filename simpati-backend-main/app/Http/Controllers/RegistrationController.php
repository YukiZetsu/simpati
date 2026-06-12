<?php

namespace App\Http\Controllers;

use App\Models\Registration;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class RegistrationController extends Controller
{
    function store(Request $request)
    {
        $program = \App\Models\StudyProgram::withCount('registrations')
            ->findOrFail($request->program_id);

        if ($program->registrations_count >= $program->student_quota) {
            return back()->withErrors([
                'program_id' => 'Kuota program ini sudah penuh.',
            ]);
        }

        $alreadyRegistered = Registration::where('student_id', Auth::id())
            ->where('program_id', $request->program_id)
            ->whereIn('status', ['pending', 'accepted'])
            ->exists();

        if ($alreadyRegistered) {
            return back()->withErrors([
                'program_id' => 'Anda sudah mendaftar ke program ini.',
            ]);
        }

        Registration::create([
            'student_id' => Auth::id(),
            'program_id' => $request->program_id,
            'status' => 'pending',
        ]);

        return back()->with('success', 'Pendaftaran berhasil!');
    }

    function destroy(Registration $registration)
    {
        if ($registration->student_id !== Auth::id()) {
            return back()->withErrors(['error' => 'Tidak diizinkan.']);
        }

        if ($registration->status === 'accepted') {
            return back()->withErrors(['error' => 'Pendaftaran yang sudah diterima tidak bisa dibatalkan.']);
        }

        $registration->delete();

        return back()->with('success', 'Pendaftaran berhasil dibatalkan.');
    }

    function storeApi(Request $request)
{
    $program = \App\Models\StudyProgram::withCount('registrations')->findOrFail($request->program_id);

    if ($program->registrations_count >= $program->student_quota) {
        return response()->json(['message' => 'Kuota program ini sudah penuh.'], 422);
    }

    $alreadyRegistered = Registration::where('student_id', Auth::id())
        ->where('program_id', $request->program_id)
        ->whereIn('status', ['pending', 'accepted'])
        ->exists();

    if ($alreadyRegistered) {
        return response()->json(['message' => 'Anda sudah mendaftar ke program ini.'], 422);
    }

    $registration = Registration::create([
        'student_id' => Auth::id(),
        'program_id' => $request->program_id,
        'status' => 'pending',
    ]);

    return response()->json($registration, 201);
}

function destroyApi(Registration $registration)
{
    if ($registration->student_id !== Auth::id()) {
        return response()->json(['message' => 'Tidak diizinkan.'], 403);
    }

    if ($registration->status === 'accepted') {
        return response()->json(['message' => 'Pendaftaran yang sudah diterima tidak bisa dibatalkan.'], 422);
    }

    $registration->delete();
    return response()->json(['message' => 'Pendaftaran berhasil dibatalkan.']);
}
}
